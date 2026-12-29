import {gql, type TypedDocumentNode} from '@apollo/client'
import type {
    GetPageContentQuery,
    GetPageContentQueryVariables,
} from './useGetPageContentQuery.generated'

export const getPageContent: TypedDocumentNode<
    GetPageContentQuery,
    GetPageContentQueryVariables
> = gql`
    query getPageContent($id: ID!) {
        page(id: $id) {
            id
            title
            content(format: RENDERED)
            featuredImage {
                node {
                    sourceUrl
                    altText
                }
            }
            pageFields {
                heroEyebrow
                heroLead
            }
        }
    }
`
