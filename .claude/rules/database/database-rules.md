---
paths:
  - "app/**/graphql/**"
  - "app/SharedTypes.ts"
  - "cms/**"
  - "codegen.ts"
  - ".github/workflows/deploy-cms.yml"
---

# Database Rules: CMS Content Model

These extend `.claude/rules/general-rules.md`, whose naming and enum rules apply to every name that reaches the front end.

## 1. Where the data lives

- **Storage.** Content is stored in the MySQL database of a **headless WordPress** install. It is modeled with custom post types and **ACF** field groups and exposed only through **WPGraphQL**.
- **No direct database access from this repository.** No SQL, no database drivers and no ORMs. Everything goes through the WPGraphQL endpoint (see `backend/api-rules.md`).
- **An agent changes the model only in the plugin.** The database-specialist writes a content-model specification. The backend-developer codes it in the content-model plugin (section 6), and the user approves it by merging the PR. A release deploys it. The backend-developer then updates queries and runs Codegen.
- **A person may also change it in WordPress admin** (ACF → Post Types, ACF → Field Groups; user decision, 2026-12-24). An agent never does.
- **One place per post type and field group.** Change each one where it was made, and never define the same one in both places. ACF's admin screens don't list what the plugin registers in code, so a change to one of those always goes through the plugin. When a task needs a change to one that was made in WordPress admin, the agent gives the user the exact change to make there, or proposes to move it into the plugin first.
- **After a change in WordPress admin,** the person tells the main agent. The backend-developer runs `yarn codegen` and updates the queries, the types and the enums. A model made in WordPress is not in git: a release doesn't deploy it, and the check query and the automatic restore of the previous plugin don't cover it. To move it into the plugin, keep its keys and names (section 6) and back up the database. The user removes it from WordPress admin only after the release that deploys the plugin version, as in `README.md`, "One-time setup", phase 3.

## 2. Content modeling

- **Custom post types** for each kind of content the site lists or routes to (services, case studies, testimonials). Registered (in the plugin or in WordPress admin, section 1) with `show_in_graphql: true`, a camelCase `graphql_single_name` (`service`) and `graphql_plural_name` (`services`).
- **Pages and posts** hold one-off page content (intro title and body). The front end reads them by global ID constants (`*_PAGE_ID`).
- **ACF field groups:**
  - One group per post type, named `<Thing> Fields` and exposed to GraphQL as `<thing>Fields` (`serviceFields`), with "Show in GraphQL" turned on.
  - Field GraphQL names are camelCase, descriptive and identical to the prop names the front end uses (`shortDescription`, `linkToBooking`, `featuredImage`). This lets the front end flatten nodes with a spread.
- **Status fields:** every listable type has a radio field `<thing>Status` with lowercase values (`published`, `draft`, `hidden`), built by `buildStatusField()`. WPGraphQL returns a radio field as a `String` (a select field comes back as a list). Each one is mirrored by a string enum in `app/utils/constants.tsx` (`HOME_PAGE_SERVICE_STATUS`). New values must be added in both places.
- **Repeaters** are for ordered child lists (for example sessions or features), with camelCase sub-field names prefixed by the parent context (`sessionStartTime`, `sessionNotes`).
- **Image fields** return the media node. Alt text is required in the CMS for every image used by the site.
- **Menus and global settings** (navigation flags such as `addToMainMenu`, social links) are modeled as fields or a dedicated post type so editors can change them without a deploy.
- **Dates** are stored as ISO 8601 strings in UTC. The front end formats them with a handler in `app/utils/`.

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

## 6. The content-model plugin

The post types and ACF field groups that agents manage are code: the WordPress plugin `cms/e4-content-model/e4-content-model.php`. `.github/workflows/deploy-cms.yml` copies it to the CMS on a push to `prod` that changes it (`README.md`, section "CMS content model").

- **One folder of plain files.** The plugin folder holds files only, no subfolders or links. The server folder's setgid bit gives new files the group `www-data`, and rsync would drop that bit on new subfolders. The workflow stops when the folder has a subfolder. Keep the plugin in one file while it stays readable.
- **Post types** use `register_post_type` on `init`, built by `buildPostTypeArguments()`, with `show_in_graphql`, `graphql_single_name` and `graphql_plural_name` (section 2). The plugin rebuilds the permalink rules only when it is activated. After a release that adds a post type or changes a `slug`, the user saves WordPress admin → Settings → Permalinks once. Say so in the PR.
- **Field groups** use `acf_add_local_field_group` on `acf/include_fields`, built by `buildFieldGroup()` and `buildField()` (or `buildStatusField()`).
- **Explicit GraphQL types.** Every field group sets a non-empty `graphql_types` list with the GraphQL type names (`['Page']`, `['Service']`). Never write `'graphql_types' => []`: WPGraphQL for ACF 3.3 then reads neither the list nor the location rules, and the group is attached to no type. The location rules only place the box in the editor.
- **Keys and names are permanent.** Saved values are linked to the field `name` (the meta key) and the field `key`. Keep both when you change a field. Renaming either is a breaking migration (`migration-rules.md` section 3). New keys follow the pattern `group_e4_<thing>_fields` and `field_e4_<thing>_<field_name>`.
- **Check query.** `cms/check-content-model.graphql` asks for every field group on its type. Add each new post type and field to it in the same change. The deploy workflow runs it after every CMS deploy and restores the previous plugin when it fails.
- **PHP style.** The general rules apply where they fit PHP: 4 spaces, single quotes, short array syntax with trailing commas, 80 columns, long descriptive names, and a one-line purpose comment above every named function. Functions are camelCase in the `E4ContentModel` namespace and are hooked as `__NAMESPACE__ . '\<functionName>'`. The plugin header block at the top of the file is the only other comment.
- **Check before a PR.** Run `php -l` on the file (the WAMP PHP on the developer's PC works: `C:\wamp64\bin\php\php8.1.0\php.exe`), then `php cms/check-plugin-hooks.php`, which stops on a hook whose function does not exist (`php -l` doesn't see that). The deploy workflow runs both. The CMS runs PHP 8.3, so the plugin needs PHP 8.1 or later only.
- **Required plugins.** The header's `Requires Plugins` line names ACF (free), WPGraphQL and WPGraphQL for ACF by their folder names. If the CMS ever moves to ACF Pro, change `advanced-custom-fields` to `advanced-custom-fields-pro`.
