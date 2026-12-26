---
paths:
  - "src/app/**/graphql/**"
  - "src/app/SharedTypes.ts"
  - "cms/**"
  - "codegen.ts"
  - ".github/workflows/deploy-cms.yml"
---

# Database Rules: CMS Content Model

These extend `.claude/rules/general-rules.md`, whose naming and enum rules apply to every name that reaches the front end.

## 1. Where the data lives

- **Storage.** Content is stored in the MySQL database of a **headless WordPress** install. It is modeled with custom post types and **ACF** field groups and exposed only through **WPGraphQL**.
- **No direct database access from this repository.** No SQL, no database drivers and no ORMs. Everything goes through the WPGraphQL endpoint (see `backend/api-rules.md`).
- **The model is ACF JSON.** Every post type and ACF field group is one ACF JSON file in `cms/acf-json/` (section 6). This is the only form of the model (user decision, 2026-12-25). It replaces the PHP registration in the content-model plugin (task D30, 2026-12-01) and the model made in WordPress admin (task D59, 2026-12-24).
- **An agent changes the model through the route.** The database-specialist writes a content-model specification. The backend-developer writes the JSON in `cms/acf-json/` and sends it to the CMS through the admin-only REST route of the content-model plugin (section 6). The backend-developer then runs the checks in section 6.2, updates the queries, and opens a PR with the JSON and the front-end change.
- **Approval comes before the write.** A write through the route is live at once, so the user approves each change before it is sent. A planned task that names the change counts as that approval.
- **Git equals the CMS.** After every write, the route's export and `cms/acf-json/` are identical. When they differ, for example after an edit in WordPress admin, the backend-developer exports the item through the route into `cms/acf-json/` in a PR.
- **Until the move is live.** The two post types (`service`, `approach_step`) and three field groups (Home Page, Service and Approach Step Fields) are still PHP in the plugin, and the route doesn't exist yet. Leave them as they are: the move to ACF JSON (E4 Website Pages, tasks 2.2 to 2.4) converts them, adds the route, and deletes this paragraph. A new post type or field waits for the route.

## 2. Content modeling

- **Custom post types** for each kind of content the site lists or routes to (services, case studies, testimonials), each with `show_in_graphql` on, a camelCase `graphql_single_name` (`service`) and `graphql_plural_name` (`services`).
- **Pages and posts** hold one-off page content (intro title and body). The front end reads them by global ID constants (`*_PAGE_ID`).
- **ACF field groups:**
  - One group per post type, named `<Thing> Fields` and exposed to GraphQL as `<thing>Fields` (`serviceFields`), with "Show in GraphQL" turned on.
  - Field GraphQL names are camelCase, descriptive and identical to the prop names the front end uses (`shortDescription`, `linkToBooking`, `featuredImage`). This lets the front end flatten nodes with a spread.
- **Status fields:** every listable type has a radio field `<thing>Status` with lowercase values (`published`, `draft`, `hidden`). WPGraphQL returns a radio field as a `String` (a select field comes back as a list). Each one is mirrored by a string enum in `src/app/utils/constants.tsx` (`HOME_PAGE_SERVICE_STATUS`). New values must be added in both places.
- **Repeaters** are for ordered child lists (for example sessions or features), with camelCase sub-field names prefixed by the parent context (`sessionStartTime`, `sessionNotes`).
- **Image fields** return the media node. Alt text is required in the CMS for every image used by the site.
- **Menus and global settings** (navigation flags such as `addToMainMenu`, social links) are modeled as fields or a dedicated post type so editors can change them without a deploy.
- **Dates** are stored as ISO 8601 strings in UTC. The front end formats them with a handler in `src/app/utils/`.

## 3. Performance

- **Filter with taxonomies.** Use them instead of filtering on meta fields (`meta_query` is slow at scale).
- **List size:** queries set `first:` only when a requirement names a limit (`backend/api-rules.md` section 2). Use cursor pagination beyond 100 items.
- **Caching:** recommend persistent object caching (for example Redis) and WPGraphQL caching or invalidation at the CMS level. The front end refreshes every page every 60 seconds (`backend/backend-rules.md` section 4).

## 4. Security and operations

- WPGraphQL exposes only the types and fields the site needs. Public introspection is on, because `yarn codegen` reads the schema without a login (`backend/security-rules.md` section 4). Depth and complexity limits are set.
- The database user has least privilege, database admin tools are not publicly reachable, and automated backups exist before any change.

## 5. Specification format

Every content-model proposal includes:

1. Purpose: what the front end needs and why.
2. Post types: slug, GraphQL single and plural names.
3. Fields table: label, GraphQL name, ACF type, required, allowed values or format.
4. Matching front-end additions: enum values for `constants.tsx`, `Type*` shapes for `SharedTypes.ts`.
5. An example WPGraphQL query in the `api-rules.md` format.
6. Migration impact (see `migration-rules.md`).

## 6. ACF JSON, the route and the plugin

### 6.1 ACF JSON files

- **One file per item** in `cms/acf-json/`, named `<key>.json`, with the content the route returns for it, so a diff against the export is exact.
- **Explicit GraphQL types.** Every field group sets `show_in_graphql` to `1`, a camelCase `graphql_field_name` (`serviceFields`), `map_graphql_types_from_location_rules` to `0`, and a non-empty `graphql_types` list with the GraphQL type names (`["Page"]`, `["Service"]`). An empty list attaches the group to no type in WPGraphQL for ACF 3.3. The location rules only place the box in the editor.
- **Keys and names are permanent.** Saved values are linked to the field `name` (the meta key), the field `key` and the post type slug. Keep them when you change an item. Renaming one is a breaking migration (`migration-rules.md` section 3). New keys follow the patterns `group_e4_<thing>_fields`, `field_e4_<thing>_<field_name>` and `post_type_e4_<thing>`.
- **Post types:** after a write that adds a post type or changes a `slug`, the user saves WordPress admin → Settings → Permalinks once. Say so in the report and the PR.
- **Check query.** `cms/check-content-model.graphql` asks for every post type and field group on its type. Add each new item to it in the same change.

### 6.2 The route

- **Where:** the content-model plugin adds it under the REST namespace `e4/v1`. Only an Administrator can call it. Agents call it with the agent's Administrator account, whose details are in the workspace's server notes, never in this repository. The requests are in `README.md`, section "CMS content model".
- **Safety net:** the route keeps the previous version of each item it changes, refuses deletes, accepts only keys of the E4 patterns in section 6.1, and refuses a field group without a non-empty `graphql_types` list. A delete or a rename follows `migration-rules.md`. After the user approves a delete and the database backup is taken, the user deletes the item in WordPress admin, and the backend-developer removes its JSON file from `cms/acf-json/` in a PR.
- **After every write**, in this order:
  1. Run `cms/check-content-model.graphql`. It answers with `data` and no `errors`.
  2. Export the changed items through the route and diff them against `cms/acf-json/`. The diff is empty.
  3. Run `yarn codegen`.

  When a check fails, write the previous version back through the route, run the checks again, and report.
- **One failed call stops the work.** WordPress bans the address after a few failed logins, and the agent's account is an Administrator only while the user allows it. When a call returns 401 or 403, stop and ask the user to check the account and its role.

### 6.3 The plugin code

The plugin `cms/e4-content-model/e4-content-model.php` holds the route. How the CMS loads the ACF JSON in `cms/acf-json/` is decided in E4 Website Pages task 2.2. `.github/workflows/deploy-cms.yml` copies the plugin to the CMS on a push to `prod` that changes the plugin (`README.md`, section "CMS content model").

- **One folder of plain files.** The plugin folder holds files only, no subfolders or links. The server folder's setgid bit gives new files the group `www-data`, and rsync would drop that bit on new subfolders. The workflow stops when the folder has a subfolder. Keep the plugin in one file while it stays readable.
- **PHP style.** The general rules apply where they fit PHP: 4 spaces, single quotes, short array syntax with trailing commas, 80 columns, long descriptive names, and a one-line purpose comment above every named function. Functions are camelCase in the `E4ContentModel` namespace and are hooked as `__NAMESPACE__ . '\<functionName>'`. The plugin header block at the top of the file is the only other comment.
- **Check before a PR.** Run `php -l` on the file (the WAMP PHP on the developer's PC works: `C:\wamp64\bin\php\php8.1.0\php.exe`), then `php cms/check-plugin-hooks.php`, which stops on a hook whose function does not exist (`php -l` doesn't see that). The deploy workflow runs both. The CMS runs PHP 8.3, so the plugin needs PHP 8.1 or later only.
- **Required plugins.** The header's `Requires Plugins` line names ACF (free), WPGraphQL and WPGraphQL for ACF by their folder names. If the CMS ever moves to ACF Pro, change `advanced-custom-fields` to `advanced-custom-fields-pro`.
