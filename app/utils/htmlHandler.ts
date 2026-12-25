import {
    ALLOWED_IFRAME_HOSTS,
    BLOCKED_HTML_TAGS,
    CMS_ORIGIN,
    IGNORED_URL_CHARACTERS,
    URL_HTML_ATTRIBUTES,
} from '@/app/utils/constants'
import {toInternalHref} from '@/app/utils/linkHandler'
import parse, {type DOMNode, Element} from 'html-react-parser'
import {createElement, Fragment} from 'react'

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
const isAllowedIframe = (iframeSource: string | undefined): boolean => {
    if (!iframeSource) return false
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

// Removes active content from one CMS element and points CMS links at the site
const cleanCmsElement = (element: Element) => {
    const tagName = element.name.toLowerCase()

    if (BLOCKED_HTML_TAGS.has(tagName)) return createElement(Fragment)
    if (tagName === 'iframe' && !isAllowedIframe(element.attribs.src)) {
        return createElement(Fragment)
    }

    for (const attributeName of Object.keys(element.attribs)) {
        const lowerCaseName = attributeName.toLowerCase()
        if (lowerCaseName.startsWith('on') || lowerCaseName === 'srcdoc') {
            delete element.attribs[attributeName]
        } else if (
            URL_HTML_ATTRIBUTES.has(lowerCaseName) &&
            isUnsafeUrl(element.attribs[attributeName], tagName)
        ) {
            delete element.attribs[attributeName]
        }
    }

    if (tagName === 'a' && element.attribs.href) {
        element.attribs.href = toInternalHref(element.attribs.href, CMS_ORIGIN)
    }
    if (tagName === 'a' && element.attribs.target === '_blank') {
        element.attribs.rel = 'noopener noreferrer'
    }

    return undefined
}

// Converts trusted CMS editors' HTML to React elements without active content
export const parseCmsHtml = (html: string | null | undefined) =>
    parse(html || '', {
        replace: (domNode: DOMNode) =>
            domNode instanceof Element ? cleanCmsElement(domNode) : undefined,
    })
