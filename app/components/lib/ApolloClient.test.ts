import {queryCms} from '@/app/components/lib/ApolloClient'
import type {TypedDocumentNode} from '@apollo/client'

const mockQuery = jest.fn()

jest.mock('@apollo/client', () => ({HttpLink: jest.fn()}))

jest.mock('@apollo/client-integration-nextjs', () => ({
    ApolloClient: jest.fn(),
    InMemoryCache: jest.fn(),
    registerApolloClient: () => ({getClient: () => ({query: mockQuery})}),
}))

const testQuery = {} as TypedDocumentNode<{title: string}, {id: string}>

describe('queryCms', () => {
    beforeEach(() => {
        mockQuery.mockReset()
    })

    it('returns the data when the query succeeds', async () => {
        mockQuery.mockResolvedValue({data: {title: 'Home'}})

        await expect(queryCms(testQuery, {id: 'home'})).resolves.toEqual({
            title: 'Home',
        })
        expect(mockQuery).toHaveBeenCalledWith({
            query: testQuery,
            variables: {id: 'home'},
        })
    })

    it('throws the request error when the request fails', async () => {
        const requestError = new Error('The CMS is down.')
        mockQuery.mockResolvedValue({data: undefined, error: requestError})

        await expect(queryCms(testQuery, {id: 'home'})).rejects.toBe(
            requestError,
        )
    })

    it('throws when the query returns no data', async () => {
        mockQuery.mockResolvedValue({data: undefined})

        await expect(queryCms(testQuery, {id: 'home'})).rejects.toThrow(
            'The CMS query returned no data.',
        )
    })
})
