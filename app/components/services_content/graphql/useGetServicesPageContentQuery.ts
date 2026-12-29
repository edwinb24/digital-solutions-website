import {gql, type TypedDocumentNode} from '@apollo/client'
import type {
    GetServicesPageContentQuery,
    GetServicesPageContentQueryVariables,
} from './useGetServicesPageContentQuery.generated'

export const getServicesPageContent: TypedDocumentNode<
    GetServicesPageContentQuery,
    GetServicesPageContentQueryVariables
> = gql`
    query getServicesPageContent($id: ID!) {
        page(id: $id) {
            id
            title
            pageFields {
                heroEyebrow
                heroTitle
                heroLead
            }
        }
        services {
            nodes {
                id
                slug
                title
                serviceFields {
                    numberLabel
                    description
                    details
                    chessPiece
                    serviceStatus
                }
            }
        }
    }
`
