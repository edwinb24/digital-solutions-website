---
paths:
  - "app/**/graphql/**"
  - "app/api/**"
  - "app/**/actions/**"
  - "codegen.ts"
---

# Backend Rules: GraphQL API and Codegen

These extend `.claude/rules/general-rules.md` and `backend-rules.md`.

## 1. Query files

- **Location:** `app/components/<feature_name>/graphql/useGet<Thing>Query.ts`. Even though it holds a document and not a hook, the file keeps the `use...Query` name so that Codegen produces `useGet<Thing>Query.generated.ts` next to it.
- **One operation per file.** Mutations use `use<Verb><Thing>Mutation.ts`.
- **Naming:**

  | Item | Pattern | Example |
  |---|---|---|
  | Operation name | PascalCase, starting with `Get` | `GetServicesPageContent`, `GetAllServices`, `GetNavigationMenuList`, `GetSingleService` |
  | Exported document | Operation name with a lowercase first letter | `getServicesPageContent` |
  | Generated types | `<Operation>Query`, `<Operation>QueryVariables` | `GetAllServicesQuery`, `GetAllServicesQueryVariables` |

- **Template:**

  ```ts
  import {gql, type TypedDocumentNode} from '@apollo/client'
  import type {
      GetAllServicesQuery,
      GetAllServicesQueryVariables,
  } from './useGetAllServicesQuery.generated'

  export const getAllServices: TypedDocumentNode<
      GetAllServicesQuery,
      GetAllServicesQueryVariables
  > = gql`
      query GetAllServices {
          services {
              nodes {
                  id
                  title
                  uri
                  serviceFields {
                      shortDescription
                      serviceStatus
                      featuredImage {
                          node {
                              sourceUrl
                              altText
                          }
                      }
                  }
              }
          }
      }
  `
  ```

- **Typing:** documents are always typed as `TypedDocumentNode<Query, Variables>` with the generated types, so `queryCms(...)` returns typed `data`.
- **Indentation:** GraphQL inside the template literal is indented 4 spaces per level.

## 2. WPGraphQL best practices

- **Variables, never interpolation.** Pass values through typed variables (`$id: ID!`, `$slug: ID!`). Never interpolate values into the `gql` template.
- **Request only what the UI uses.** Every node includes `id`, which Apollo needs for cache normalization. `__typename` is added automatically.
- **Set `first:` only when a requirement names a limit** (user decision, 2026-12-21, as in Blackcat). Without `first:`, WPGraphQL returns at most 10 items, so tell the user when a list may grow past 10. Past 100 items, use cursor pagination (`pageInfo {hasNextPage endCursor}` with `after:`).
- **Look up single nodes** by global ID (constants `*_PAGE_ID`) or by slug or URI with `idType` (`service(id: $slug, idType: SLUG)`). Dynamic routes use the slug.
- **ACF fields** are read through their GraphQL field-group name (`serviceFields { ... }`). Use the exact field names from the schema. Never guess.
- **Images:** request `sourceUrl` and `altText`, plus `mediaDetails {width height}` when the layout needs the real dimensions.
- **CMS HTML fields** (`content`, `description`) arrive as rendered HTML strings. The UI renders them with `parseCmsHtml(...)`.
- **One request per page.** Combine what a page needs into a single operation (for example the page post plus the list it shows) so you avoid waterfalls.
- **Mutations** need WordPress authentication. Run them only on the server (server action or route handler), with credentials from server-only environment variables.

## 3. Codegen

Codegen is set up (task 3.4: `@graphql-codegen/cli` 8, `typescript` 7, `typescript-operations` 7, `near-operation-file-preset` 6). Check option names against the installed versions before changing the config.

- `codegen.ts` lives at the project root:

  ```ts
  const config: CodegenConfig = {
      overwrite: true,
      schema: [{'<WPGraphQL endpoint, same value as SERVER_URL>': {headers: {Authorization: buildCmsAuthorizationHeader()}}}],
      documents: ['app/**/*.{ts,tsx}'],
      ignoreNoDocuments: true,
      generates: {
          './types/__generated__/graphql.ts': {
              plugins: ['typescript'],
          },
          './': {
              preset: 'near-operation-file',
              plugins: ['typescript-operations'],
              config: {
                  defaultScalarType: 'unknown',
                  importSchemaTypesFrom: './types/__generated__/graphql.ts',
                  nonOptionalTypename: true,
                  skipTypeNameForRoot: true,
              },
          },
      },
  }
  ```

- **Schema access.** Public introspection is off on the CMS (`database/database-rules.md` section 4). Codegen introspects with HTTP Basic auth: a WordPress Subscriber user and its Application Password, read from `.env.local` as `CODEGEN_CMS_USER_NAME` and `CODEGEN_CMS_APPLICATION_PASSWORD`. Only `codegen.ts` reads them, at codegen time (the exception in `security-rules.md` section 1). It writes the endpoint URL out, because Codegen's config loader can't load the JSX in `constants.tsx` (the exception in `backend-rules.md` section 2).
- **`importSchemaTypesFrom`, not `presetConfig.baseTypesPath`.** With `typescript-operations` 7, `baseTypesPath` makes every `.generated.ts` file declare its own copies of the schema's enums and input types.
- **Script:** `package.json` gets `"codegen": "graphql-codegen --config codegen.ts"`.
- **Regenerate after every query change.** Run `yarn codegen` and then `yarn tsc --noEmit`. Generated files are committed and never edited by hand.
- **Nullable fields.** Generated result fields are always present (except fields under `@include` or `@skip`) and typed `T | null`, so consumers must handle `null` with `?.` and `|| ''` fallbacks.

## 4. Responses to the UI

- The UI layer receives either the typed query result or flattened `Type*` props. Never pass untyped `any` or partial objects.
- **Contract changes.** When a query's shape changes, list the affected components in your report so the frontend-developer can update them.
