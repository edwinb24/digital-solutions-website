import {gql, type TypedDocumentNode} from '@apollo/client'
import type {
    GetHomePageContentQuery,
    GetHomePageContentQueryVariables,
} from './useGetHomePageContentQuery.generated'

export const getHomePageContent: TypedDocumentNode<
    GetHomePageContentQuery,
    GetHomePageContentQueryVariables
> = gql`
    query getHomePageContent($id: ID!) {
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
        services {
            nodes {
                id
                slug
                title
                serviceFields {
                    numberLabel
                    description
                    chessPiece
                    serviceStatus
                }
            }
        }
        approachSteps {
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
