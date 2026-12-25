import {
    PROTOCOL_RELATIVE_PREFIX,
    URL_BACKSLASH_CHARACTERS,
    URL_LINE_BREAK_CHARACTERS,
} from '@/app/utils/constants'

// Returns the path of a link, or the link itself when it is not a full URL
const getLinkPath = (link: string): string => {
    try {
        return new URL(link).pathname
    } catch {
        return link
    }
}

// Returns the slug of a CMS link, the last segment of its path
export const getSlugFromLink = (link: string | null | undefined): string => {
    const pathSegments = getLinkPath(link || '')
        .split('/')
        .filter(Boolean)
    return pathSegments[pathSegments.length - 1] || ''
}

// Returns a site-internal href for a CMS link, or "/" when there is no slug
export const getHrefFromLink = (
    link: string | null | undefined,
    prefix: string = '',
): string => {
    const slug = getSlugFromLink(link)
    return slug ? `${prefix}/${slug}` : '/'
}

// Turns a link to the CMS domain into a path on this site
export const toInternalHref = (link: string, cmsOrigin: string): string => {
    if (!link.startsWith(cmsOrigin)) return link

    const internalPath = link.substring(cmsOrigin.length)
    if (!internalPath) return '/'

    const browserPath = internalPath
        .replace(URL_LINE_BREAK_CHARACTERS, '')
        .replace(URL_BACKSLASH_CHARACTERS, '/')
    return internalPath.startsWith('/') &&
        !browserPath.startsWith(PROTOCOL_RELATIVE_PREFIX)
        ? internalPath
        : link
}
