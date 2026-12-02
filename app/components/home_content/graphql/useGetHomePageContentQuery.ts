import {gql, type TypedDocumentNode} from '@apollo/client'
import type {
    GetHomePageContentQuery,
    GetHomePageContentQueryVariables,
} from './useGetHomePageContentQuery.generated'

export const getHomePageContent: TypedDocumentNode<
    GetHomePageContentQuery,
    GetHomePageContentQueryVariables
> = gql`
    query GetHomePageContent($id: ID!, $first: Int!) {
        page(id: $id) {
            id
            homePageFields {
                eyebrow
                headline
                paragraph
                servicesSectionTitle
                approachSectionTitle
            }
        }
        services(first: $first) {
            nodes {
                id
                title
                serviceFields {
                    numberLabel
                    description
                    chessPiece
                    serviceOrder
                    serviceStatus
                }
            }
        }
        approachSteps(first: $first) {
            nodes {
                id
                title
                approachStepFields {
                    stepNumber
                    description
                    approachStepStatus
                }
            }
        }
    }
`
