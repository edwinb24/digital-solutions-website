import {gql, type TypedDocumentNode} from '@apollo/client'
import type {
    GetInsightArticlesQuery,
    GetInsightArticlesQueryVariables,
} from './useGetInsightArticlesQuery.generated'

export const getInsightArticles: TypedDocumentNode<
    GetInsightArticlesQuery,
    GetInsightArticlesQueryVariables
> = gql`
    query getInsightArticles($id: ID!) {
        page(id: $id) {
            id
            title
            pageFields {
                heroEyebrow
                heroTitle
                heroLead
            }
        }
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
