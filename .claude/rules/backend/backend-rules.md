---
paths:
  - "src/app/**/page.tsx"
  - "src/app/**/layout.tsx"
  - "src/app/components/lib/**"
  - "src/app/**/graphql/**"
  - "src/app/**/actions/**"
  - "src/app/api/**"
  - "src/app/utils/privateConstants.ts"
  - "codegen.ts"
  - "next.config.ts"
---

# Backend Rules: Data Layer

These extend `.claude/rules/general-rules.md`. Read that file first.

## 1. What "backend" means here

This repository is the front end. The backend is a **headless WordPress CMS** that exposes its content through **WPGraphQL**, with ACF (Advanced Custom Fields) holding custom fields. It is not in this repository. In this repository, the backend layer is the server-side data layer of the Next.js app:

- The Apollo client in `src/app/components/lib/`.
- GraphQL documents in `src/app/components/<feature>/graphql/` and Codegen (`codegen.ts`). See `api-rules.md`.
- Data loading in `page.tsx` and `layout.tsx`.
- Server actions in `src/app/components/<feature>/actions/` and route handlers in `src/app/api/`.
- Environment variables and secrets (`src/app/utils/privateConstants.ts`). See `security-rules.md`.
- `next.config.ts`.

Changes to the CMS itself (post types, ACF fields, plugins, the database) follow `database/database-rules.md`: an agent changes the content model only as ACF JSON in `cms/acf-json/`, written through the route of the plugin in `cms/e4-content-model/`. A person applies every other CMS change. Never assume a CMS field exists. Check the schema (generated types or introspection) or ask.

## 2. Apollo client setup

- `src/app/components/lib/ApolloClient.ts` exports `getClient` from `registerApolloClient(...)` (from `@apollo/client-integration-nextjs`), and `queryCms`. `getClient` creates a new `ApolloClient` with `new InMemoryCache()` and `new HttpLink({uri: SERVER_URL})`.
- **Pages and layouts load CMS data with `queryCms(query, variables)`.** It returns the typed `data`, and throws on a request error and on missing data, so the error page shows (as in Blackcat).
- All CMS data loads on the server. The site has no client-side Apollo provider; adding one, for data that changes after a user interaction, needs the user's approval.
- **Shared loaders and queries** are in `src/app/components/lib/` (`getPageContent.ts` with `fetchPageContent`, and `graphql/`). `fetchPageContent(id)` loads the title, content and featured image of a WordPress page, and returns `null` when the page has no title or content.
- The endpoint URL is the `SERVER_URL` constant in `src/app/utils/constants.tsx`. It reads `GRAPHQL_URL` and falls back to the live CMS. Never repeat it anywhere else, except in `codegen.ts`, which can't import `constants.tsx` (`api-rules.md` section 3).

## 3. Loading data in pages and layouts

The standard page shell:

```tsx
import {queryCms} from '@/components/lib/ApolloClient'
import {getServicesPageContent} from '@/components/services_content/graphql/useGetServicesPageContentQuery'
import ServicesContent from '@/components/services_content/ServicesContent'
import {SERVICES_PAGE_ID} from '@/utils/constants'
import type {Metadata} from 'next'
import {notFound} from 'next/navigation'

// Loads the services page content from the CMS
const fetchServicesPage = () =>
    queryCms(getServicesPageContent, {id: SERVICES_PAGE_ID})

// Takes the page title from the CMS
export const generateMetadata = async (): Promise<Metadata> => {
    const data = await fetchServicesPage()
    return {title: data.post?.title || 'Services'}
}

// Loads the services page content and renders the page body
export default async function ServicesPage() {
    const data = await fetchServicesPage()
    if (!data.post?.title) notFound()

    return <ServicesContent servicesPageData={data} />
}
```

- **Name pages** `<RouteName>Page`: `ServicesPage`, `ContactUsPage`, `ServiceDetailPage`.
- **Loaders** are arrow-function `const`s named `fetch<Thing>`, above `generateMetadata` in the page file. A loader used by several pages goes in `src/app/components/lib/` (like `fetchPageContent`).
- **Fetch once per operation.** Use one `queryCms(...)` per operation, and fetch everything the page needs in one operation where you can.
- **Variables come from constants** (`*_PAGE_ID`) or route params. Await `params` and normalize them first: `const {serviceName} = await params`, then `const normalizedServiceName = serviceName.replaceAll('-', ' ')`.
- **Guard in order:**
  1. `queryCms` already throws for request errors and missing data.
  2. Missing or hidden main entry: call `notFound()`.
  3. Required data that must always exist (the home page fields): `throw new Error('...')` with a clear message.
  4. Optional values and lists: `|| ''` and `|| []` fallbacks, and enum fallbacks for status values.
- **Flattening:**
  - When a page renders a single entity, flatten it in the page with a spread destructuring and `|| ''` / enum fallbacks.
  - When the page passes a list, pass the typed query result and let the Content component flatten each item.
- **Shared data in the layout.** Menus, footer links and social links load in `src/app/layout.tsx` and go to the header and footer as props.

## 4. Prebuilt pages that refresh (ISR)

Before changing data loading or caching, read the Next.js docs bundled with the installed version: `node_modules/next/dist/docs/01-app/02-guides/incremental-static-regeneration.md` and `node_modules/next/dist/docs/01-app/01-getting-started/09-revalidating.md`.

- **Pages are prebuilt, then refreshed every 60 seconds** (Incremental Static Regeneration, as in Blackcat). `yarn build:standalone` renders every page once. `src/app/layout.tsx` sets `export const revalidate = 60`, which applies to every page below it:
  1. A saved page is fresh for 60 seconds, and every visit gets it from the cache.
  2. The first visit after that still gets the saved page, and the server refreshes it from the CMS in the background.
  3. Later visits get the refreshed page.
- **So a CMS edit shows on the site within about a minute, plus one visit.** Content changes don't need a release.
- **A failed refresh keeps the last good page,** and Next.js tries again on the next visit after the 60 seconds. A WordPress outage therefore leaves visitors on the last good page.
- **Builds need the CMS.** The build fetches every prebuilt page from WordPress, so it fails when WordPress is down.
- **Refreshed pages never touch committed files.** Next.js writes them to `.next/standalone/.next/server/route-cache/`, which is git-ignored. A new container starts without them.
- **The 60-second refresh is the only cache.** Other `revalidate` values, `'use cache'`, `cacheComponents`, `dynamic` exports, `revalidatePath`, `revalidateTag` and webhooks need the user's approval.
- **`revalidate` stays a plain number in `layout.tsx`.** Next.js reads route segment config at build time, so it can't come from `constants.tsx`.

## 5. Revalidation (CMS to site)

CMS edits reach the site through the 60-second refresh in section 4 alone. The repo has no revalidation route handler and no revalidation secret (user decision, 2026-12-21).

## 6. Route handlers and server actions

- **Route handlers:**
  - Location: `src/app/api/<kebab-name>/route.ts`, exporting named `GET` or `POST` functions, each with its one-line comment.
  - Validate every input (body, query, headers) before using it.
  - Respond with `Response.json(...)` and correct status codes: 400 for bad input, 401 for a bad secret, 500 for an unexpected failure.
  - Wrap the work in `try/catch`, log with `console.error(e)`, and never return stack traces or internal messages.
- **Server actions:**
  - Location: `src/app/components/<feature>/actions/<verb><Thing>.ts`, with `'use server'` on the first line.
  - Use them for a request that needs a secret. The forms have none (`frontend/frontend-rules.md` section 6).
  - Return a typed result such as `{success: boolean, errorMessage: string}`. Do not throw to the client.
- **Third-party REST calls:**
  - Use `fetch` with explicit `method` and `headers` (`'Content-Type': 'application/json'`, `Accept: 'application/json'`).
  - Check `response.ok` and the service's own success flag.
  - Wrap the call in `try/catch`.

## 7. next.config.ts

- The backend-developer owns this file. Remote CMS images need either `images.remotePatterns` set for the CMS media host or an explicit decision about optimization. Ask the user before choosing.
- Keep the config minimal and typed (`import type {NextConfig} from 'next'`).
