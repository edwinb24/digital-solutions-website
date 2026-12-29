/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type GetInsightArticlesQueryVariables = Exact<{
  id: string | number;
}>;


export type GetInsightArticlesQuery = { page: { __typename: 'Page', id: string, title: string | null, pageFields: { __typename: 'PageFields', heroEyebrow: string | null, heroTitle: string | null, heroLead: string | null } | null } | null, posts: { __typename: 'RootQueryToPostConnection', nodes: Array<{ __typename: 'Post', id: string, title: string | null, excerpt: string | null, date: string | null, link: string | null }> } | null };
