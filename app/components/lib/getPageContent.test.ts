import {queryCms} from '@/components/lib/ApolloClient'
import {fetchPageContent} from './getPageContent'

jest.mock('@/components/lib/ApolloClient', () => ({queryCms: jest.fn()}))

const queryCmsMock = jest.mocked(queryCms)

const pageFixture = {
    __typename: 'Page',
    id: 'about',
    title: 'About E4 Digital Solutions',
    content: '<p>We are a small software studio.</p>',
    featuredImage: {
        node: {
            sourceUrl: 'https://api.e4digitalsolutions.com/about.webp',
            altText: 'A chess board',
        },
    },
    pageFields: {heroEyebrow: 'About', heroLead: 'Who we are.'},
}

describe('fetchPageContent', () => {
    beforeEach(() => {
        queryCmsMock.mockReset()
    })

    it('returns the flat page content when the CMS has the page', async () => {
        queryCmsMock.mockResolvedValue({page: pageFixture})

        const pageContent = await fetchPageContent('about')

        expect(queryCmsMock).toHaveBeenCalledWith(expect.anything(), {
            id: 'about',
        })
        expect(pageContent).toEqual({
            title: 'About E4 Digital Solutions',
            content: '<p>We are a small software studio.</p>',
            featuredImageUrl: 'https://api.e4digitalsolutions.com/about.webp',
            altText: 'A chess board',
            heroEyebrow: 'About',
            heroLead: 'Who we are.',
        })
    })

    it('returns empty hero text when the page has no page fields', async () => {
        queryCmsMock.mockResolvedValue({
            page: {...pageFixture, pageFields: null},
        })

        const pageContent = await fetchPageContent('about')

        expect(pageContent).toMatchObject({heroEyebrow: '', heroLead: ''})
    })

    it('returns empty image fields when the page has no image', async () => {
        queryCmsMock.mockResolvedValue({
            page: {...pageFixture, featuredImage: null},
        })

        const pageContent = await fetchPageContent('about')

        expect(pageContent).toMatchObject({featuredImageUrl: '', altText: ''})
    })

    it.each([
        ['the page is missing', null],
        ['the title is missing', {...pageFixture, title: null}],
        ['the content is missing', {...pageFixture, content: null}],
    ])('returns null when %s', async (_, page) => {
        queryCmsMock.mockResolvedValue({page})

        await expect(fetchPageContent('about')).resolves.toBeNull()
    })
})
