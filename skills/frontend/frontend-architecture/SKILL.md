---
name: frontend-architecture
description: Where code goes in vera-fe: folders, layer boundaries, routes, state and session. Use when creating a page, feature, route or provider, deciding where a file belongs, or when the lint says "Import cruza fronteira proibida".
---

# Frontend architecture — vera-fe

React 19, Vite, TanStack Router (file-based) and Query, Tailwind 4. `eslint.config.mjs` already enforces the layer boundaries (`boundaries/dependencies`: `shared` imports only `shared`; `app` imports `shared`, `app` and features; `routes` imports everything; a feature imports `shared`, `app` and itself), keeps the API client and `fetch` inside `features/*/api`, `features/*/*/api`, `app/providers` and `shared/lib/api`, and bans default exports, enums, `else`, functions over 40 lines, complexity over 10 and nesting over 3. What it cannot judge:

- **Where a file goes.** `src/app/` holds providers and layouts; `src/routes/` the router tree; `src/features/<area>/` one business area with `api/`, `components/`, `pages/`, `lib/` (pure logic and `use-*.ts` hooks with no data access), `schemas/` and `types.ts`; `src/shared/` `ui/` (design system), `lib/` and `config/`. A big area nests sub-areas of the same shape (`features/portfolio/assets/`), still one feature for the boundaries. There is no `hooks/` folder.
- **Two features that need the same thing** move the generic part to `shared/` or meet in a route or in `app/`; the lint only says the import is forbidden, not where the code should go.
- **`shared/` knows no domain**: a component that knows what a holding or an expense is belongs to a feature, even when nothing imports it from a feature yet.
- **`app/` imports features only to wire them** (`_auth.tsx` mounts `RequireSession` from `features/auth`); business logic there escapes the feature's specs and boundaries.
- **A route file stays thin**: `createFileRoute(...)({ component })` with a page from `features/<area>/pages`; glue that composes several features (the `settings.$tab.tsx` tabs) is the one thing that may live in the route.
- **Authenticated screens go under `src/routes/_auth/_app/`**, because the session guard is `RequireSession` in `routes/_auth.tsx`: a file outside `_auth` is public. A new screen also gets its entry in `APP_NAV_AREAS` (`src/app/layouts/app-nav.ts`).
- **Platform-admin screens go under `routes/_platform/` as `admin.*` files**: `src/shared/config/route-targets.ts` drops those names from the `tenant` build and keeps only them in the `admin` build, so an admin screen named otherwise ships to every tenant.
- **Search params go through `validateSearch` with zod, each field `.optional().catch(undefined)`**, so a hand-edited URL degrades instead of throwing; read them with `Route.useSearch()`, never from `window.location`.
- **Never annotate `createRouter(...)`**: the router type is registered in `src/main.tsx` (`interface Register`), and an explicit type there erases path typing app-wide; that is why `routes/**/*.tsx` and `main.tsx` are exempt from `typedef`.
- **A file or folder starting with `-` is invisible to the router**: route specs live in `src/routes/-specs/`, private route pieces in `-name.tsx`.
- **State has one owner**: server data in TanStack Query (never copied into `useState`), shareable view state (tab, filter, return flag) in search params, form state in react-hook-form, the session in `SessionProvider`, toasts in `ToastProvider`, the rest in the component's `useState`. Add a global store only with a second real case.
- **The access token lives only in memory** (`tokenStore`, `shared/lib/api/token-store.ts`) and the refresh token is an httpOnly cookie; nothing about the session goes to `localStorage` or `sessionStorage`, which may hold only non-sensitive UI memory.
- **What differs between environments comes from `VITE_*` parsed by zod in `src/shared/config/env.ts`**, never from branching on the hostname.
- **A component**: one per file, named export, kebab-case file name, `readonly` props in an exported interface; early returns for loading, error and empty; `useEffect` only to sync with something outside React, since derived values are computed and events are handlers.
- **Domain vocabulary in code is an `as const` object with its union type** (`TOAST_TONES`, `TURN_STATUS`) or a type derived from the API schema, never a bare string repeated at call sites.
