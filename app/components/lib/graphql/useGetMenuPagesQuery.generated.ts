/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type GetMenuPagesQueryVariables = Exact<{ [key: string]: never; }>;


export type GetMenuPagesQuery = { pages: { __typename: 'RootQueryToPageConnection', nodes: Array<{ __typename: 'Page', id: string, title: string | null, link: string | null, pageFields: { __typename: 'PageFields', heroEyebrow: string | null, addToMainMenu: boolean | null, menuOrder: number | null } | null }> } | null };
