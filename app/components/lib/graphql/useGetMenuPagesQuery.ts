import {gql, type TypedDocumentNode} from '@apollo/client'
import type {
    GetMenuPagesQuery,
    GetMenuPagesQueryVariables,
} from './useGetMenuPagesQuery.generated'

export const getMenuPages: TypedDocumentNode<
    GetMenuPagesQuery,
    GetMenuPagesQueryVariables
> = gql`
    query getMenuPages {
        pages {
            nodes {
                id
                title
                link
                pageFields {
                    heroEyebrow
                    addToMainMenu
                    menuOrder
                }
            }
        }
    }
`
