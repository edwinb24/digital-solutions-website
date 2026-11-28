# Home page content model

The CMS content model for the home page (task 3.2 of E4 MVP V1). It moves the home page text out of `app/utils/constants.tsx` into WordPress, so editors can change it without a release. The import files are in [`acf-json/`](acf-json/).

## 1. Purpose

| Constant today | Moves to |
|---|---|
| `HOME_BANNER`, `SERVICES_SECTION_TITLE`, `APPROACH_SECTION_TITLE` | The **Home** page, field group **Home Page Fields** |
| `SERVICE_ENTRIES` | Posts of the **`service`** post type |
| `APPROACH_STEPS` | Posts of the **`approach_step`** post type (ACF free has no repeater) |

The menu and button links and the chessboard pieces stay in code. The whole page loads in one WPGraphQL operation.

## 2. Post types

| Label | Slug | GraphQL single | GraphQL plural | Supports | Archive |
|---|---|---|---|---|---|
| Services | `service` | `service` | `services` | title | none |
| Approach Steps | `approach_step` | `approachStep` | `approachSteps` | title | none |

- `approach_step`, not `approachStep`: ACF accepts only `[a-z0-9_-]` in post type keys (at most 20 characters). The front end only sees the GraphQL names.
- Both are `public` and `publicly_queryable`: WPGraphQL shows published posts to anonymous visitors only for such post types. Both are excluded from search and menus, with no archive, and have `show_in_rest` on.
- `title` is the WordPress post title, not an ACF field.

## 3. Fields

ACF field names (the meta keys) are the same as the GraphQL names.

**Home Page Fields**: `homePageFields`, location "Page Type is Front Page", GraphQL type `Page`.

| Label | GraphQL name | ACF type | Required | Format |
|---|---|---|---|---|
| Banner Eyebrow | `eyebrow` | text | yes | plain text |
| Banner Headline | `headline` | text | yes | plain text, the page's h1 |
| Banner Paragraph | `paragraph` | textarea | yes | plain text, no new-line formatting |
| Services Section Title | `servicesSectionTitle` | text | yes | plain text |
| Approach Section Title | `approachSectionTitle` | text | yes | plain text |

**Service Fields**: `serviceFields`, location "Post Type is service", GraphQL type `Service`.

| Label | GraphQL name | ACF type | Required | Format |
|---|---|---|---|---|
| Number Label | `numberLabel` | text | yes | for example `01 — INTEGRATE` |
| Description | `description` | textarea | yes | plain text |
| Chess Piece | `chessPiece` | select | yes | `bishop`, `king`, `knight`, `pawn`, `queen`, `rook` (the `CHESS_PIECE` enum) |
| Service Order | `serviceOrder` | number | yes | whole number from 1, sorted ascending |
| Service Status | `serviceStatus` | select | yes | `published`, `draft`, `hidden` (default `draft`) |

**Approach Step Fields**: `approachStepFields`, location "Post Type is approach_step", GraphQL type `ApproachStep`.

| Label | GraphQL name | ACF type | Required | Format |
|---|---|---|---|---|
| Step Number | `stepNumber` | number | yes | whole number from 1; the shown number and the sort order |
| Description | `description` | textarea | yes | plain text |
| Approach Step Status | `approachStepStatus` | select | yes | `published`, `draft`, `hidden` (default `draft`) |

Decisions:

- **`stepNumber` is also the order.** The shown number is the step's position, so a second order field could drift from it. Services need `serviceOrder` because `numberLabel` is free text.
- **Textarea, not WYSIWYG.** The copy is plain text. A textarea returns the raw string, which React escapes, so no HTML goes through `parseCmsHtml`.
- **The page sorts in code.** WPGraphQL can't sort by an ACF field without custom code, and the rules avoid `meta_query`. The lists hold at most 20 items.

GraphQL details the front end must handle (task 3.5):

- A **number** field comes back as `Float`: `stepNumber: String(approachStepFields?.stepNumber ?? '')`.
- A **select** field comes back as a list (`["rook"]`): read `[0]`, then cast with a fallback, for example `(serviceFields?.serviceStatus?.[0] as SERVICE_STATUS) || SERVICE_STATUS.hidden`.
- Only items whose status is `published` are shown.

## 4. Front-end additions (task 3.5)

`app/utils/constants.tsx`:

```tsx
export enum APPROACH_STEP_STATUS {
    'draft' = 'draft',
    'hidden' = 'hidden',
    'published' = 'published',
}

export enum SERVICE_STATUS {
    'draft' = 'draft',
    'hidden' = 'hidden',
    'published' = 'published',
}

export const HOME_PAGE_ID = '<home_page_global_id>'

export const HOME_PAGE_LIST_LIMIT = 20
```

`<home_page_global_id>` is the `id` the check query in step 4.1 returns (it starts with `cG9zdDo`). `CHESS_PIECE` stays as it is.

`app/SharedTypes.ts`: `TypeHomeBanner`, `TypeServiceEntry` and `TypeApproachStep` keep their shape; `id` becomes the WordPress global ID. `HomeBanner`, `ServicesSection` and `ApproachSection` take their content as props from `HomeContent` instead of reading the constants, and their tests switch to fixtures (task 3.7).

## 5. Example query

`app/components/home_content/graphql/useGetHomePageContentQuery.ts`, with the variables `{id: HOME_PAGE_ID, first: HOME_PAGE_LIST_LIMIT}`:

```ts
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
```

## 6. Migration impact

- **Expand only.** It adds two post types and three field groups and removes nothing. The live site doesn't read the CMS yet, so nothing can break.
- **Order:** import (section 7), then the front end (3.4 and 3.5), then the content (3.3), then delete the content constants once nothing imports them.
- **Rollback:** before content exists, delete the post types and field groups in ACF. After that, deleting needs the user's explicit approval, or restore the backup from step 1.1.
- **No staging CMS.** The change is expand-only and the backup from step 1.1 is the safety net.

## 7. Import steps

**Phase 1: Before importing**

- **1.1** The user, on the E4 server as `edwin`, takes a database backup (or a DigitalOcean snapshot).

   **Run in the E4 server's shell (as `edwin`).**

   ```bash
   sudo -u www-data wp --path=/var/www/api.e4digitalsolutions db export /tmp/<backup_file_name>.sql
   ```

   Make sure to replace `<backup_file_name>` with a dated name, such as `pre-home-content-model-2026-11-28`. Move the file out of `/tmp` afterwards.
- **1.2** The user, in WordPress admin → Plugins, checks that ACF (6.1 or later), WPGraphQL and WPGraphQL for ACF are active.

**Phase 2: Import**

- **2.1** The user, in WordPress admin → ACF → Tools → Import, imports `cms/acf-json/e4-acf-post-types.json`. "Services" and "Approach Steps" appear in the admin menu.
- **2.2** The user reloads the admin page, so WordPress registers the new post types.
- **2.3** The user imports `cms/acf-json/e4-acf-field-groups.json` the same way. ACF → Field Groups lists the three groups, each with "Show in GraphQL" on.

**Phase 3: The Home page**

- **3.1** The user, in WordPress admin → Pages, creates and publishes a page titled "Home" with the slug `home` (if it doesn't exist).
- **3.2** The user, in WordPress admin → Settings → Reading, sets "Your homepage displays" to "A static page" with Homepage = Home. This is a site setting change.
- **3.3** The user opens the Home page in the editor and checks that the "Home Page Fields" box appears.

If someone later changes the front page setting, the box disappears from the editor. The values stay saved.

**Phase 4: Check**

- **4.1** The user or Claude, in Git Bash on the PC, runs the query below. The answer has `data` and no `errors`. Before task 3.3 the values are `null` and the lists are empty. The `id` in the answer is the `HOME_PAGE_ID` value.

   ```bash
   curl -sS -X POST https://api.e4digitalsolutions.com/graphql -H 'Content-Type: application/json' --data '{"query":"query CheckHomeContentModel { pages(first: 1, where: {name: \"home\"}) { nodes { id databaseId isFrontPage homePageFields { eyebrow headline paragraph servicesSectionTitle approachSectionTitle } } } services(first: 5) { nodes { id title serviceFields { numberLabel description chessPiece serviceOrder serviceStatus } } } approachSteps(first: 5) { nodes { id title approachStepFields { stepNumber description approachStepStatus } } } }"}'
   ```

   `Cannot query field ...` means a group isn't attached to its type. If that happens, set the group's `graphql_types` to `["Page"]`, `["Service"]` or `["ApproachStep"]` and import again: a non-empty list takes priority over the location rules.

## 8. Sources

The JSON keys were checked against the plugin source: WPGraphQL for ACF (`src/Admin/Settings.php`, `src/AcfGraphQLFieldType.php`, `src/Admin/PostTypeRegistration.php`, `src/Registry.php`, `src/LocationRules/LocationRules.php`, `src/FieldType/Select.php`), WPGraphQL (`src/Model/Post.php`) and ACF (`includes/post-types/class-acf-post-type.php`, `includes/admin/tools/class-acf-admin-tool-import.php`).
