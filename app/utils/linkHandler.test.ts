import {
    getHrefFromLink,
    getSlugFromLink,
    toInternalHref,
} from '@/app/utils/linkHandler'

describe('getSlugFromLink', () => {
    it('returns the last path segment when the link ends with a slash', () => {
        const link = 'https://api.e4digitalsolutions.com/about/'

        const slug = getSlugFromLink(link)

        expect(slug).toBe('about')
    })

    it('returns the last path segment when the link has no end slash', () => {
        const link = 'https://api.e4digitalsolutions.com/about'

        const slug = getSlugFromLink(link)

        expect(slug).toBe('about')
    })

    it('reads the path when the link is relative', () => {
        const slug = getSlugFromLink('/insight/five-security-checks/')

        expect(slug).toBe('five-security-checks')
    })

    it('returns an empty slug when the link is empty or missing', () => {
        expect(getSlugFromLink('')).toBe('')
        expect(getSlugFromLink(null)).toBe('')
        expect(getSlugFromLink(undefined)).toBe('')
    })
})

describe('getHrefFromLink', () => {
    it('builds a site path under the prefix when the link has a slug', () => {
        const link =
            'https://api.e4digitalsolutions.com/what-makes-a-project-vibe-coded/'

        const href = getHrefFromLink(link, '/insight')

        expect(href).toBe('/insight/what-makes-a-project-vibe-coded')
    })

    it('builds a root-level path when no prefix is given', () => {
        const href = getHrefFromLink(
            'https://api.e4digitalsolutions.com/about/',
        )

        expect(href).toBe('/about')
    })

    it('returns the home path when the link has no slug', () => {
        expect(getHrefFromLink(null, '/insight')).toBe('/')
        expect(getHrefFromLink('https://api.e4digitalsolutions.com/')).toBe(
            '/',
        )
    })
})

describe('toInternalHref', () => {
    const cmsOrigin = 'https://api.e4digitalsolutions.com'

    it('keeps the path, query and hash when the link points at the CMS', () => {
        const link = `${cmsOrigin}/services/?section=fix#code-doctors`

        const href = toInternalHref(link, cmsOrigin)

        expect(href).toBe('/services/?section=fix#code-doctors')
    })

    it('returns the home path when the link is the CMS origin alone', () => {
        expect(toInternalHref(cmsOrigin, cmsOrigin)).toBe('/')
    })

    it('leaves a link unchanged when it points at another site', () => {
        const link = 'https://nextjs.org/docs'

        expect(toInternalHref(link, cmsOrigin)).toBe(link)
    })

    it('leaves a link unchanged when its domain only starts as the CMS', () => {
        const link = `${cmsOrigin}.example.com/login`

        expect(toInternalHref(link, cmsOrigin)).toBe(link)
    })

    it('leaves a link unchanged when its path would leave the site', () => {
        const siteLeavingLinks = [
            `${cmsOrigin}//example.com/`,
            `${cmsOrigin}/\\example.com/`,
            `${cmsOrigin}/\t/example.com/`,
        ]

        const hrefs = siteLeavingLinks.map(link =>
            toInternalHref(link, cmsOrigin),
        )

        expect(hrefs).toEqual(siteLeavingLinks)
    })
})
