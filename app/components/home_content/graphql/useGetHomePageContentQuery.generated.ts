/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type GetHomePageContentQueryVariables = Exact<{
  id: string | number;
  first: number;
}>;


export type GetHomePageContentQuery = { page: { __typename: 'Page', id: string, homePageFields: { __typename: 'HomePageFields', eyebrow: string | null, headline: string | null, paragraph: string | null, servicesSectionTitle: string | null, approachSectionTitle: string | null } | null } | null, services: { __typename: 'RootQueryToServiceConnection', nodes: Array<{ __typename: 'Service', id: string, title: string | null, serviceFields: { __typename: 'ServiceFields', numberLabel: string | null, description: string | null, chessPiece: Array<string | null> | null, serviceOrder: number | null, serviceStatus: Array<string | null> | null } | null }> } | null, approachSteps: { __typename: 'RootQueryToApproachStepConnection', nodes: Array<{ __typename: 'ApproachStep', id: string, title: string | null, approachStepFields: { __typename: 'ApproachStepFields', stepNumber: number | null, description: string | null, approachStepStatus: Array<string | null> | null } | null }> } | null };
