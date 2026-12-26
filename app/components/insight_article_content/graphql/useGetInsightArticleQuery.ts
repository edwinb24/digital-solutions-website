import {gql, type TypedDocumentNode} from '@apollo/client'
import type {
    GetInsightArticleQuery,
    GetInsightArticleQueryVariables,
} from './useGetInsightArticleQuery.generated'

export const getInsightArticle: TypedDocumentNode<
    GetInsightArticleQuery,
    GetInsightArticleQueryVariables
> = gql`
    query getInsightArticle($slug: ID!) {
        post(id: $slug, idType: SLUG) {
            id
            title
            excerpt(format: RENDERED)
            content(format: RENDERED)
            date
        }
        posts(first: 3) {
            nodes {
                id
                title
                link
            }
        }
    }
`
