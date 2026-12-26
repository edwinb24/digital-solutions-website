# Home page content model

The CMS content model for the home page (task 3.2 of E4 MVP V1). It moves the home page text out of `src/app/utils/constants.tsx` into WordPress, so editors can change it without a release. The post types and field groups move from PHP in the [`e4-content-model`](e4-content-model/e4-content-model.php) plugin to ACF JSON in `cms/acf-json/` (E4 Website Pages, task 2.2), with the same keys, names and GraphQL names. Changes follow `.claude/rules/database/database-rules.md`.

## 1. Purpose

| Constant before task 3.5 | Moved to |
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

ACF field names (the meta keys) are the same as the GraphQL names. Each group sets its GraphQL type explicitly (`graphql_types`). The location rule only decides where the box shows in the editor, so `homePageFields` exists on every `Page`, and the front end reads it from the Home page only.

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
| Service Order | `serviceOrder` | number | yes | whole number from 1; the site doesn't read it (user, 2026-12-21) |
| Service Status | `serviceStatus` | radio | yes | `published`, `draft`, `hidden` (default `draft`) |

**Approach Step Fields**: `approachStepFields`, location "Post Type is approach_step", GraphQL type `ApproachStep`.

| Label | GraphQL name | ACF type | Required | Format |
|---|---|---|---|---|
| Step Number | `stepNumber` | number | yes | whole number from 1; the shown number and the sort order |
| Description | `description` | textarea | yes | plain text |
| Approach Step Status | `approachStepStatus` | radio | yes | `published`, `draft`, `hidden` (default `draft`) |

Decisions:

- **`stepNumber` is also the order.** The shown number is the step's position, so a second order field could drift from it. The services have no such number: they show in the order WordPress returns them, which the editor sets with the Post Types Order plugin (user, 2026-12-22).
- **Textarea, not WYSIWYG.** The copy is plain text. A textarea returns the raw string, which React escapes, so no HTML goes through `parseCmsHtml`.
- **Status as radio buttons** (user, 2026-12-01). The editor sees all three choices at once. The saved values didn't change, because a single select and a radio both store a plain string.
- **Only the steps are sorted in code**, by `stepNumber`. WPGraphQL can't sort by an ACF field without custom code, and the rules avoid `meta_query`. The services keep the WordPress order (user, 2026-12-21).

GraphQL details the front end must handle (task 3.5):

- A **number** field comes back as `Float`: `stepNumber: String(approachStepFields?.stepNumber ?? '')`.
- A **select** field (`chessPiece`) comes back as a list (`["rook"]`): read `[0]`, then cast with a fallback. A missing or unknown piece hides the icon (user, 2026-12-01).
- A **radio** field (`serviceStatus`, `approachStepStatus`) comes back as a `String`: check it with `serviceStatus?.includes(HOME_PAGE_SERVICE_STATUS.published)`. Until the release that turned the status fields into radio fields, the live schema still returns a list, and `includes` reads both shapes (`migration-rules.md` section 3).
- Only items whose status is `published` are shown.

## 4. Front-end additions (task 3.5)

`src/app/utils/constants.tsx`:

```tsx
export enum HOME_PAGE_APPROACH_STEP_STATUS {
    'draft' = 'draft',
    'hidden' = 'hidden',
    'published' = 'published',
}

export enum HOME_PAGE_SERVICE_STATUS {
    'draft' = 'draft',
    'hidden' = 'hidden',
    'published' = 'published',
}

export const HOME_PAGE_ID = 'cG9zdDoyNQ=='
```

`HOME_PAGE_ID` is the `id` the check query in section 7 returns. `CHESS_PIECE` stays as it is.

`src/app/SharedTypes.ts`: `TypeHomeBanner`, `TypeServiceEntry` and `TypeApproachStep` keep their shape, except that `chessPiece` can be `null`; `id` is the WordPress global ID. `HomeBanner`, `ServicesSection` and `ApproachSection` take their content as props from `HomeContent` instead of reading the constants, and their tests switch to fixtures (task 3.7).

## 5. Query

`src/app/components/home_content/graphql/useGetHomePageContentQuery.ts`, with the variables `{id: HOME_PAGE_ID}`. It sets no `first:`, so WPGraphQL returns at most 10 services and 10 approach steps (user, 2026-12-21):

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
    query GetHomePageContent($id: ID!) {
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
```

## 6. Migration impact

- **First version: expand only.** It added two post types and three field groups and removed nothing. The live site didn't read the CMS yet, so nothing could break.
- **Order:** the model (section 7), then the front end (3.4 and 3.5), then the content (3.3), then delete the content constants once nothing imports them.
- **Rollback:** before content existed, removing the definitions was enough. Now deleting needs the user's explicit approval, or a database backup to restore.
- **No staging CMS.** The first version was expand-only, and the deploy workflow restores the previous plugin when the check query fails.

**Migration: status fields from select to radio (2026-12-01)**

`serviceStatus` and `approachStepStatus` change from ACF select to ACF radio. Their GraphQL type changes from `[String]` to `String`, so this is a field type change (`migration-rules.md` section 1). The keys, names, choices and default stay the same.

1. **Front end first (task 3.5):** the home page reads both shapes, a list and a plain string, with `includes`. It is released before or together with the plugin change, so a build made against either schema works.
2. **Plugin release:** `deploy-cms.yml` copies the radio version. No data changes: the old select had `multiple` set to 0, so ACF saved each value as a plain string, which is what a radio reads.
3. **Contract:** after the release, `yarn codegen` types both fields as `String`. The front end may then drop the list branch in a later task.

- **Rollback:** restore the previous plugin (re-run the earlier **Deploy the CMS content model** run, or revert and release). The select and `[String]` come back. The saved values need no change.
- **Verify:** run `cms/check-content-model.graphql`. `serviceStatus` and `approachStepStatus` must return a string such as `"published"`, not a list. `yarn codegen` must type them as `String`.

## 7. History and check

- **2026-11-28 to 2026-12-01:** the user imported the first version as ACF JSON (ACF → Tools → Import), created the Home page (database ID 25) and set it as the static front page. The JSON set `graphql_types` to an empty list. WPGraphQL for ACF 3.3.0 reads location rules only for groups with no `graphql_types` key at all (`src/Registry.php`, `get_location_rules`), so the three groups were attached to no type until the user selected the types in each group's GraphQL settings.
- **2026-12-01 to the move to ACF JSON:** the `e4-content-model` plugin registers the same keys and names in PHP, with explicit GraphQL types. The import files were removed. Moving from the imported items to the plugin was a one-time step in `README.md`, section "CMS content model".
- **2026-12-25:** the user decided that the model is ACF JSON in `cms/acf-json/`, written through the plugin's route (`.claude/rules/database/database-rules.md` section 1).

The check query is [`check-content-model.graphql`](check-content-model.graphql). The deploy workflow runs it after every CMS deploy. To run it by hand, in Git Bash in the project root:

```bash
curl -sS -G https://api.e4digitalsolutions.com/graphql --data-urlencode "query@cms/check-content-model.graphql"
```

The answer has `data` and no `errors`. `Cannot query field ...` means a field group isn't attached to its GraphQL type. The `id` of the page is the `HOME_PAGE_ID` value, `cG9zdDoyNQ==`.

## 8. Sources

The settings were checked against the plugin source installed on the CMS: WPGraphQL for ACF 3.3.0 (`src/Admin/Settings.php`, `src/AcfGraphQLFieldType.php`, `src/Registry.php`, `src/LocationRules/LocationRules.php`, `src/FieldType/Select.php`, `src/FieldType/Radio.php`), WPGraphQL (`src/Model/Post.php`) and ACF 6.8.12 (`includes/local-fields.php`, `includes/post-types/class-acf-post-type.php`).
