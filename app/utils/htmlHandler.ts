import {
    ALLOWED_IFRAME_HOSTS,
    BLOCKED_HTML_TAGS,
    CMS_ORIGIN,
    IGNORED_URL_CHARACTERS,
    LINK_HTML_ATTRIBUTES,
    NEW_TAB_REL_TOKENS,
    NEW_TAB_TARGET,
    OPENER_REL_TOKEN,
    URL_HTML_ATTRIBUTES,
} from '@/app/utils/constants'
import {toInternalHref} from '@/app/utils/linkHandler'
import parse, {type DOMNode, Element} from 'html-react-parser'
import {createElement, Fragment, type ReactElement} from 'react'

// Tells whether a URL attribute would run script or load non-image data
export const isUnsafeUrl = (value: string, tagName: string): boolean => {
    const normalizedUrl = value
        .replace(IGNORED_URL_CHARACTERS, '')
        .toLowerCase()
    if (
        normalizedUrl.startsWith('javascript:') ||
        normalizedUrl.startsWith('vbscript:')
    ) {
        return true
    }
    if (normalizedUrl.startsWith('data:')) {
        return !(tagName === 'img' && normalizedUrl.startsWith('data:image/'))
    }
    return false
}

// Tells whether an iframe source is an HTTPS address of an allowed video host
const isAllowedIframe = (iframeSource: string): boolean => {
    try {
        const iframeUrl = new URL(iframeSource)
        return (
            iframeUrl.protocol === 'https:' &&
            ALLOWED_IFRAME_HOSTS.has(iframeUrl.hostname)
        )
    } catch {
        return false
    }
}

// Returns every value of an attribute, whatever the letter case of its name
const getAttributeValues = (
    element: Element,
    attributeName: string,
): Array<string> =>
    Object.keys(element.attribs)
        .filter(
            elementAttributeName =>
                elementAttributeName.toLowerCase() === attributeName,
        )
        .map(elementAttributeName => element.attribs[elementAttributeName])

// Adds the rel tokens that keep a new tab from controlling this page
const getNewTabRel = (relValue: string): string => {
    const editorTokens = relValue
        .split(/\s+/)
        .filter(
            relToken => relToken && relToken.toLowerCase() !== OPENER_REL_TOKEN,
        )
    return [...new Set([...editorTokens, ...NEW_TAB_REL_TOKENS])].join(' ')
}

// Points a CMS link at the site and protects links that open a new tab
const getCleanLinkAttributes = (
    linkAttributes: Record<string, string>,
): Record<string, string> => {
    const cleanAttributes = {...linkAttributes}
    if (linkAttributes.href) {
        cleanAttributes.href = toInternalHref(linkAttributes.href, CMS_ORIGIN)
    }
    if ((linkAttributes.target || '').toLowerCase() === NEW_TAB_TARGET) {
        cleanAttributes.rel = getNewTabRel(linkAttributes.rel || '')
    }
    return cleanAttributes
}

// Removes active content from one CMS element and points CMS links at the site
const cleanCmsElement = (element: Element): ReactElement | undefined => {
    const tagName = element.name.toLowerCase()
    const linkAttributes: Record<string, string> = {}

    if (BLOCKED_HTML_TAGS.has(tagName)) return createElement(Fragment)
    const iframeSources = getAttributeValues(element, 'src')
    if (
        tagName === 'iframe' &&
        (iframeSources.length === 0 || !iframeSources.every(isAllowedIframe))
    ) {
        return createElement(Fragment)
    }

    for (const attributeName of Object.keys(element.attribs)) {
        const attributeValue = element.attribs[attributeName]
        const lowerCaseName = attributeName.toLowerCase()
        if (
            lowerCaseName.startsWith('on') ||
            lowerCaseName === 'srcdoc' ||
            (URL_HTML_ATTRIBUTES.has(lowerCaseName) &&
                isUnsafeUrl(attributeValue, tagName))
        ) {
            delete element.attribs[attributeName]
        } else if (tagName === 'a' && LINK_HTML_ATTRIBUTES.has(lowerCaseName)) {
            delete element.attribs[attributeName]
            linkAttributes[lowerCaseName] = attributeValue
        }
    }

    if (tagName === 'a') {
        Object.assign(element.attribs, getCleanLinkAttributes(linkAttributes))
    }

    return undefined
}

// Converts trusted CMS editors' HTML to React elements without active content
export const parseCmsHtml = (
    html: string | null | undefined,
): ReturnType<typeof parse> =>
    parse(html || '', {
        replace: (domNode: DOMNode) =>
            domNode instanceof Element ? cleanCmsElement(domNode) : undefined,
    })
