import {gql, type TypedDocumentNode} from '@apollo/client'
import type {
    GetInsightArticlesQuery,
    GetInsightArticlesQueryVariables,
} from './useGetInsightArticlesQuery.generated'

export const getInsightArticles: TypedDocumentNode<
    GetInsightArticlesQuery,
    GetInsightArticlesQueryVariables
> = gql`
    query getInsightArticles {
        posts(first: 10) {
            nodes {
                id
                title
                excerpt(format: RENDERED)
                date
                link
            }
        }
    }
`
