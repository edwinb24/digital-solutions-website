import {queryCms} from '@/components/lib/ApolloClient'
import {fetchMenuLinks} from './getMenuLinks'

jest.mock('@/components/lib/ApolloClient', () => ({queryCms: jest.fn()}))

const queryCmsMock = jest.mocked(queryCms)

// Builds one page as the CMS menu query returns it
const buildPage = (
    slug: string,
    heroEyebrow: string | null,
    addToMainMenu: boolean,
    menuOrder: number | null,
) => ({
    __typename: 'Page',
    id: slug,
    title: `Title of ${slug}`,
    link: `https://api.e4digitalsolutions.com/${slug}/`,
    pageFields: {
        __typename: 'PageFields',
        heroEyebrow,
        addToMainMenu,
        menuOrder,
    },
})

describe('fetchMenuLinks', () => {
    beforeEach(() => {
        queryCmsMock.mockReset()
    })

    it('returns the pages of the main menu in their menu order', async () => {
        queryCmsMock.mockResolvedValue({
            pages: {
                nodes: [
                    buildPage('about', 'About', true, 10),
                    buildPage('code-review', 'Code review', false, null),
                    buildPage('services', 'Services', true, 1),
                    {...buildPage('home', null, true, 3), pageFields: null},
                    buildPage('approach', 'Approach', true, 2),
                ],
            },
        })

        const menuLinks = await fetchMenuLinks()

        expect(menuLinks).toEqual([
            {id: 'services', link: '/services', title: 'Services'},
            {id: 'approach', link: '/approach', title: 'Approach'},
            {id: 'about', link: '/about', title: 'About'},
        ])
    })

    it('uses the page title when a page has no hero eyebrow', async () => {
        queryCmsMock.mockResolvedValue({
            pages: {nodes: [buildPage('services', null, true, 1)]},
        })

        await expect(fetchMenuLinks()).resolves.toEqual([
            {id: 'services', link: '/services', title: 'Title of services'},
        ])
    })

    it('returns no links when the CMS returns no pages', async () => {
        queryCmsMock.mockResolvedValue({pages: null})

        await expect(fetchMenuLinks()).resolves.toEqual([])
    })
})
