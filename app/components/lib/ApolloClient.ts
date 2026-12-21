import {SERVER_URL} from '@/app/utils/constants'
import {
    type ApolloClient as BaseApolloClient,
    HttpLink,
    type OperationVariables,
    type TypedDocumentNode,
} from '@apollo/client'
import {
    ApolloClient,
    InMemoryCache,
    registerApolloClient,
} from '@apollo/client-integration-nextjs'

export const {getClient, query, PreloadQuery} = registerApolloClient(() => {
    return new ApolloClient({
        cache: new InMemoryCache(),
        link: new HttpLink({uri: SERVER_URL}),
    })
})

// Runs one CMS query and returns its data, or throws when there is none
export const queryCms = async <
    TData,
    TVariables extends OperationVariables = OperationVariables,
>(
    cmsQuery: TypedDocumentNode<TData, TVariables>,
    variables?: TVariables,
): Promise<TData> => {
    const {data, error} = await getClient().query({
        query: cmsQuery,
        variables,
    } as BaseApolloClient.QueryOptions<TData, TVariables>)

    if (error) throw error
    if (!data) throw new Error('The CMS query returned no data.')

    return data as TData
}
