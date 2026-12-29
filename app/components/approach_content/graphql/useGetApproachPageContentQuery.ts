import {gql, type TypedDocumentNode} from '@apollo/client'
import type {
    GetApproachPageContentQuery,
    GetApproachPageContentQueryVariables,
} from './useGetApproachPageContentQuery.generated'

export const getApproachPageContent: TypedDocumentNode<
    GetApproachPageContentQuery,
    GetApproachPageContentQueryVariables
> = gql`
    query getApproachPageContent($id: ID!) {
        page(id: $id) {
            id
            title
            content(format: RENDERED)
            pageFields {
                heroEyebrow
                heroTitle
                heroLead
            }
        }
        approachSteps {
            nodes {
                id
                title
                approachStepFields {
                    stepNumber
                    description
                    details
                    boxTitle
                    boxList
                    approachStepStatus
                }
            }
        }
    }
`
