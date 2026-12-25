// Returns the slug of a CMS link, the second-last segment of its URL
export const getSlugFromLink = (link: string | null | undefined): string => {
    const segments = (link || '').split('/')
    return segments.length > 1 ? segments[segments.length - 2] : ''
}

// Returns a site-internal href for a CMS link, or "/" when there is no slug
export const getHrefFromLink = (
    link: string | null | undefined,
    prefix = '',
): string => {
    const slug = getSlugFromLink(link)
    return slug ? `${prefix}/${slug}` : '/'
}

// Turns a link to the CMS domain into a path on this site
export const toInternalHref = (link: string, cmsOrigin: string): string => {
    if (!link.startsWith(cmsOrigin)) return link

    const internalPath = link.substring(cmsOrigin.length)
    if (!internalPath) return '/'

    return internalPath.startsWith('/') && !internalPath.startsWith('//')
        ? internalPath
        : link
}
