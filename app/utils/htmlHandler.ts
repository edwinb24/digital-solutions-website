import type {TypeCmsListEntry} from '@/SharedTypes'
import parse, {type DOMNode, Element} from 'html-react-parser'
import {
    Children,
    createElement,
    Fragment,
    isValidElement,
    type ReactElement,
    type ReactNode,
} from 'react'
import {
    ALLOWED_IFRAME_HOSTS,
    BLOCKED_HTML_TAGS,
    IGNORED_URL_CHARACTERS,
    URL_HTML_ATTRIBUTES,
} from './constants'

// Tells whether a URL can run code instead of opening a page or an image
export const isUnsafeUrl = (value: string, tagName: string): boolean => {
    const normalized = value.replace(IGNORED_URL_CHARACTERS, '').toLowerCase()
    if (
        normalized.startsWith('javascript:') ||
        normalized.startsWith('vbscript:')
    ) {
        return true
    }
    if (normalized.startsWith('data:')) {
        return !(tagName === 'img' && normalized.startsWith('data:image/'))
    }
    return false
}

// Tells whether an iframe shows a video player that the site allows
const isAllowedIframe = (src: string | undefined): boolean => {
    if (!src) return false
    try {
        const url = new URL(src)
        return (
            url.protocol === 'https:' && ALLOWED_IFRAME_HOSTS.has(url.hostname)
        )
    } catch {
        return false
    }
}

// Removes active content and unsafe URLs from one CMS element
const sanitizeElement = (element: Element): ReactElement | undefined => {
    const tagName = element.name.toLowerCase()

    if (BLOCKED_HTML_TAGS.has(tagName)) return createElement(Fragment)
    if (tagName === 'iframe' && !isAllowedIframe(element.attribs.src)) {
        return createElement(Fragment)
    }

    for (const name of Object.keys(element.attribs)) {
        const lowerName = name.toLowerCase()
        if (lowerName.startsWith('on') || lowerName === 'srcdoc') {
            delete element.attribs[name]
        } else if (
            URL_HTML_ATTRIBUTES.has(lowerName) &&
            isUnsafeUrl(element.attribs[name], tagName)
        ) {
            delete element.attribs[name]
        }
    }

    if (tagName === 'a' && element.attribs.target === '_blank') {
        element.attribs.rel = 'noopener noreferrer'
    }

    return undefined
}

// Converts CMS HTML to React elements, removing active content and unsafe URLs
export const parseCmsHtml = (html: string | null | undefined): ReactNode =>
    parse(html || '', {
        replace: (domNode: DOMNode) =>
            domNode instanceof Element ? sanitizeElement(domNode) : undefined,
    })

// Tells whether a parsed node is an element with the given tag
const isElementWithTag = (
    node: ReactNode,
    tagName: string,
): node is ReactElement<{children?: ReactNode}> =>
    isValidElement(node) && node.type === tagName

// Joins the text of parsed nodes, also of the elements inside them
const joinNodeText = (nodes: ReactNode): string =>
    Children.toArray(nodes)
        .map(node =>
            isValidElement<{children?: ReactNode}>(node)
                ? joinNodeText(node.props.children)
                : String(node),
        )
        .join('')

// Splits a list item into its bold title and the text after it
const splitListItem = (
    listItem: ReactElement<{children?: ReactNode}>,
): TypeCmsListEntry => {
    const [firstNode, ...otherNodes] = Children.toArray(listItem.props.children)
    if (!isElementWithTag(firstNode, 'strong')) {
        return {details: listItem.props.children, title: ''}
    }

    const title = joinNodeText(firstNode.props.children)
    return {details: otherNodes, title: title.trim().replace(/\.$/, '')}
}

// Takes the first list and its title out of CMS HTML, apart from other text
export const splitCmsList = (
    html: string | null | undefined,
): {
    listEntries: Array<TypeCmsListEntry>
    listTitle: string
    otherContent: Array<ReactNode>
} => {
    const nodes = Children.toArray(parseCmsHtml(html)).filter(
        node => typeof node !== 'string' || node.trim(),
    )
    const listIndex = nodes.findIndex(node => isElementWithTag(node, 'ul'))
    const list = nodes[listIndex]
    if (!isElementWithTag(list, 'ul')) {
        return {listEntries: [], listTitle: '', otherContent: nodes}
    }

    const titleNode = nodes[listIndex - 1]
    const hasTitle = isElementWithTag(titleNode, 'h2')
    const listItems = Children.toArray(list.props.children).filter(node =>
        isElementWithTag(node, 'li'),
    )

    return {
        listEntries: listItems.map(splitListItem),
        listTitle: hasTitle ? joinNodeText(titleNode.props.children) : '',
        otherContent: nodes.filter(
            node => node !== list && !(hasTitle && node === titleNode),
        ),
    }
}
