# Home page content model

The CMS content model for the home page (task 3.2 of E4 MVP V1), with the fields of the other pages (E4 Website Pages, task 2.5). It moves the home page text out of `app/utils/constants.tsx` into WordPress, so editors can change it without a release. The post types and field groups are ACF JSON in [`cms/acf-json/`](acf-json), which the [`e4-content-model`](e4-content-model/e4-content-model.php) plugin gives to ACF. Changes follow `.claude/rules/database/database-rules.md`.

## 1. Purpose

| Constant before task 3.5 | Moved to |
|---|---|
| `HOME_BANNER`, `SERVICES_SECTION_TITLE`, `APPROACH_SECTION_TITLE` | The **Home** page, field group **Home Page Fields** |
| `SERVICE_ENTRIES` | Posts of the **`service`** post type |
| `APPROACH_STEPS` | Posts of the **`approach_step`** post type (ACF free has no repeater) |

The menu and button links and the chessboard animation stay in code. The whole page loads in one WPGraphQL operation.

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

**Page Fields**: `pageFields`, location "Post Type is page" and "Page Type is not Front Page", GraphQL type `Page`. All fields are optional, because a page such as About shows only its title.

| Label | GraphQL name | ACF type | Required | Format |
|---|---|---|---|---|
| Hero Eyebrow | `heroEyebrow` | text | no | plain text |
| Hero Title | `heroTitle` | text | no | plain text, the page's h1 |
| Hero Lead | `heroLead` | textarea | no | plain text, no new-line formatting |
| Add to Main Menu | `addToMainMenu` | true/false | no | shows the page in the main menu |
| Menu Order | `menuOrder` | number | no | whole number from 1; the editor shows it when Add to Main Menu is on |

**Service Fields**: `serviceFields`, location "Post Type is service", GraphQL type `Service`.

| Label | GraphQL name | ACF type | Required | Format |
|---|---|---|---|---|
| Number Label | `numberLabel` | text | yes | for example `01 — INTEGRATE` |
| Description | `description` | textarea | yes | plain text |
| Details | `details` | WYSIWYG | yes | HTML for the services page, shown with `parseCmsHtml` |
| Chess Piece | `chessPiece` | select | yes | `bishop`, `king`, `knight`, `pawn`, `queen`, `rook` (the `CHESS_PIECE` enum) |
| Service Order | `serviceOrder` | number | yes | whole number from 1; the site doesn't read it (user, 2026-12-21) |
| Service Status | `serviceStatus` | radio | yes | `published`, `draft`, `hidden` (default `draft`) |

**Approach Step Fields**: `approachStepFields`, location "Post Type is approach_step", GraphQL type `ApproachStep`.

| Label | GraphQL name | ACF type | Required | Format |
|---|---|---|---|---|
| Step Number | `stepNumber` | number | yes | whole number from 1; the shown number and the sort order |
| Description | `description` | textarea | yes | plain text |
| Details | `details` | WYSIWYG | yes | HTML for the approach page, shown with `parseCmsHtml` |
| Box Title | `boxTitle` | text | yes | plain text, for example `What you get` |
| Box List | `boxList` | WYSIWYG | yes | HTML with a bulleted list (ACF free has no repeater), shown with `parseCmsHtml` |
| Approach Step Status | `approachStepStatus` | radio | yes | `published`, `draft`, `hidden` (default `draft`) |

Decisions:

- **`stepNumber` is also the order.** The shown number is the step's position, so a second order field could drift from it. The services have no such number: they show in the order WordPress returns them, which the editor sets with the Post Types Order plugin (user, 2026-12-22).
- **Textarea, not WYSIWYG, for the descriptions.** The copy is plain text. A textarea returns the raw string, which React escapes, so no HTML goes through `parseCmsHtml`.
- **Status as radio buttons** (user, 2026-12-01). The editor sees all three choices at once. The saved values didn't change, because a single select and a radio both store a plain string.
- **Only the steps are sorted in code**, by `stepNumber`. WPGraphQL can't sort by an ACF field without custom code, and the rules avoid `meta_query`. The services keep the WordPress order (user, 2026-12-21).

GraphQL details the front end must handle (task 3.5):

- A **number** field comes back as `Float`: `stepNumber: String(approachStepFields?.stepNumber ?? '')`.
- A **select** field (`chessPiece`) comes back as a list (`["rook"]`): read `[0]`, then cast with a fallback. A missing or unknown piece hides the icon (user, 2026-12-01).
- A **radio** field (`serviceStatus`, `approachStepStatus`) comes back as a `String`: compare it with the enum, `serviceStatus === HOME_PAGE_SERVICE_STATUS.published`.
- Only items whose status is `published` are shown.

## 4. Front end

- `app/utils/constants.tsx`: the enums `HOME_PAGE_APPROACH_STEP_STATUS`, `HOME_PAGE_SERVICE_STATUS` and `CHESS_PIECE` mirror the CMS values. `HOME_PAGE_ID` is the `id` that the check query in section 6 returns.
- `app/SharedTypes.ts`: `TypeHomeBanner`, `TypeServiceEntry` and `TypeApproachStep`. `HomeContent` builds them from the query result and passes them down as props.
- `app/components/home_content/graphql/useGetHomePageContentQuery.ts`: the one query of the page. It sets no `first:`, so WPGraphQL returns at most 10 services and 10 approach steps (user, 2026-12-21).

## 5. Migrations

- **First version:** it only added two post types and three field groups. Deleting one now needs the user's explicit approval and a database backup.
- **Status fields from select to radio (2026-12-01):** `serviceStatus` and `approachStepStatus` changed from `[String]` to `String` in GraphQL. The keys, names, choices and saved values stayed the same. The change is live, and the front end reads only the `String` shape (2026-12-26).

## 6. History and check

- **2026-11-28 to 2026-12-01:** the user imported the first version as ACF JSON (ACF → Tools → Import), created the Home page (database ID 25) and set it as the static front page. The JSON set `graphql_types` to an empty list. WPGraphQL for ACF 3.3.0 reads location rules only for groups with no `graphql_types` key at all (`src/Registry.php`, `get_location_rules`), so the three groups were attached to no type until the user selected the types in each group's GraphQL settings.
- **2026-12-01 to the move to ACF JSON:** the `e4-content-model` plugin registered the same keys and names in PHP, with explicit GraphQL types. The import files were removed. Moving from the imported items to the plugin was a one-time step in `README.md`, section "CMS content model".
- **2026-12-25:** the user decided that the model is ACF JSON in `cms/acf-json/`.
- **2026-12-28:** the two post types and three field groups moved from PHP to `cms/acf-json/`, with the same keys, names and GraphQL names (E4 Website Pages, task 2.2). A test WordPress gave the same GraphQL schema before and after.
- **2026-12-28:** Page Fields, `details` on both post types, and `boxTitle` and `boxList` on the approach steps were added (E4 Website Pages, task 2.5). The change only adds fields. The saved services and steps have no value in the new required fields until task 2.7 fills them, and the home page doesn't read them.
- **2026-12-29:** the user decided that a change to `cms/acf-json/` reaches the CMS only with a release (`.claude/rules/database/database-rules.md` section 6.2).

The check query is [`check-content-model.graphql`](check-content-model.graphql). The deploy workflow runs it after every CMS deploy. To run it by hand, in Git Bash in the project root:

```bash
curl -sS -G https://api.e4digitalsolutions.com/graphql --data-urlencode "query@cms/check-content-model.graphql"
```

The answer has `data` and no `errors`. `Cannot query field ...` means a field group isn't attached to its GraphQL type. The `id` of the page is the `HOME_PAGE_ID` value, `cG9zdDoyNQ==`.

## 7. Sources

The settings were checked against the plugin source installed on the CMS: WPGraphQL for ACF 3.3.0 (`src/Admin/Settings.php`, `src/AcfGraphQLFieldType.php`, `src/Registry.php`, `src/LocationRules/LocationRules.php`, `src/FieldType/Select.php`, `src/FieldType/Radio.php`), WPGraphQL (`src/Model/Post.php`) and ACF 6.8.12 (`includes/local-fields.php`, `includes/post-types/class-acf-post-type.php`).
