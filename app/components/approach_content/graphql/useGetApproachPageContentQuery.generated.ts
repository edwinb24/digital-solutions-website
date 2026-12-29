/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type GetApproachPageContentQueryVariables = Exact<{
  id: string | number;
}>;


export type GetApproachPageContentQuery = { page: { __typename: 'Page', id: string, title: string | null, content: string | null, pageFields: { __typename: 'PageFields', heroEyebrow: string | null, heroTitle: string | null, heroLead: string | null } | null } | null, approachSteps: { __typename: 'RootQueryToApproachStepConnection', nodes: Array<{ __typename: 'ApproachStep', id: string, title: string | null, approachStepFields: { __typename: 'ApproachStepFields', stepNumber: number | null, description: string | null, details: string | null, boxTitle: string | null, boxList: string | null, approachStepStatus: string | null } | null }> } | null };
