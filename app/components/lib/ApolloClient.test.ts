/** @jest-environment node */
import {queryCms} from '@/app/components/lib/ApolloClient'
import {gql, type TypedDocumentNode} from '@apollo/client'

type TestPageQuery = {
    page: {__typename: 'Page'; id: string; title: string} | null
}

const getTestPage: TypedDocumentNode<TestPageQuery, {id: string}> = gql`
    query GetTestPage($id: ID!) {
        page(id: $id) {
            id
            title
        }
    }
`

const testPageData: TestPageQuery = {
    page: {__typename: 'Page', id: 'home', title: 'Home'},
}

jest.mock('@apollo/client-integration-nextjs', () => {
    const {ApolloClient, InMemoryCache} = jest.requireActual('@apollo/client')

    return {
        ApolloClient,
        InMemoryCache,
        registerApolloClient: (makeClient: () => unknown) => ({
            getClient: makeClient,
        }),
    }
})

describe('queryCms', () => {
    const fetchSpy = jest.spyOn(globalThis, 'fetch')

    beforeEach(() => {
        fetchSpy.mockReset()
    })

    afterAll(() => {
        fetchSpy.mockRestore()
    })

    it('returns the data when the CMS answers', async () => {
        fetchSpy.mockResolvedValue(Response.json({data: testPageData}))

        await expect(queryCms(getTestPage, {id: 'home'})).resolves.toEqual(
            testPageData,
        )
    })

    it('sends the query and its variables to the CMS address', async () => {
        fetchSpy.mockResolvedValue(Response.json({data: testPageData}))

        await queryCms(getTestPage, {id: 'home'})

        const [requestAddress, requestOptions] = fetchSpy.mock.calls[0]
        expect(requestAddress).toBe(
            'https://api.e4digitalsolutions.com/graphql',
        )
        expect(JSON.parse(String(requestOptions?.body))).toMatchObject({
            operationName: 'GetTestPage',
            variables: {id: 'home'},
        })
    })

    it('throws when the CMS answers with a server error', async () => {
        fetchSpy.mockResolvedValue(
            new Response('Internal Server Error', {status: 500}),
        )

        await expect(queryCms(getTestPage, {id: 'home'})).rejects.toThrow('500')
    })

    it('throws the CMS message when the query has errors', async () => {
        fetchSpy.mockResolvedValue(
            Response.json({
                data: {page: null},
                errors: [{message: 'The page could not be resolved.'}],
            }),
        )

        await expect(queryCms(getTestPage, {id: 'home'})).rejects.toThrow(
            'The page could not be resolved.',
        )
    })

    it('throws the network error when the CMS is unreachable', async () => {
        fetchSpy.mockRejectedValue(new TypeError('fetch failed'))

        await expect(queryCms(getTestPage, {id: 'home'})).rejects.toThrow(
            'fetch failed',
        )
    })

    it('throws when the CMS returns no data', async () => {
        fetchSpy.mockResolvedValue(Response.json({data: null}))

        await expect(queryCms(getTestPage, {id: 'home'})).rejects.toThrow(
            'The CMS query returned no data.',
        )
    })
})
