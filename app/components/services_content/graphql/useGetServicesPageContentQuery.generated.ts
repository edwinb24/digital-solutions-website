/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type GetServicesPageContentQueryVariables = Exact<{
  id: string | number;
}>;


export type GetServicesPageContentQuery = { page: { __typename: 'Page', id: string, title: string | null, pageFields: { __typename: 'PageFields', heroEyebrow: string | null, heroTitle: string | null, heroLead: string | null } | null } | null, services: { __typename: 'RootQueryToServiceConnection', nodes: Array<{ __typename: 'Service', id: string, slug: string | null, title: string | null, serviceFields: { __typename: 'ServiceFields', numberLabel: string | null, description: string | null, details: string | null, chessPiece: Array<string | null> | null, serviceStatus: string | null } | null }> } | null };
