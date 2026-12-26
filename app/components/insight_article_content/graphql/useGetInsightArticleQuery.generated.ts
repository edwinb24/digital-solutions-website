/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type GetInsightArticleQueryVariables = Exact<{
  slug: string | number;
}>;


export type GetInsightArticleQuery = { post: { __typename: 'Post', id: string, title: string | null, excerpt: string | null, content: string | null, date: string | null } | null, posts: { __typename: 'RootQueryToPostConnection', nodes: Array<{ __typename: 'Post', id: string, title: string | null, link: string | null }> } | null };
