# Render helpers and shared test helpers — vera-fe

Pick the smallest helper that gives the component what it reads.

| Helper                                                                               | Gives                                                                                   | Use for                                                          |
| ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `render` from Testing Library                                                        | nothing (i18n is already initialised by `test/setup.ts`)                                | a pure `shared/ui` component                                     |
| `renderWithProviders(ui)` (`test/render.tsx`)                                        | a fresh `QueryClient` (`retry: false`) and `ToastProvider`                              | a component that uses Query or toasts                            |
| `createQueryWrapper()` (`test/render.tsx`)                                           | `{ client, wrapper }` for `renderHook`                                                  | a hook in `features/*/api`, asserting state and the invalidation |
| `renderInRouter(ui, { path, sample, client })` (`test/helpers/render-in-router.tsx`) | the component inside a router with Query and toasts, and optional sample-data controls  | a component that links or reads the route                        |
| `renderSignedIn(ui, { path })` (`test/helpers/render-signed-in.tsx`)                 | the signed-in session handlers, role, billing and sample-data providers inside a router | a component that reads the session, the role or the plan         |
| `renderRouterAt(path, { signedIn })` (`test/router.tsx`)                             | the real `routeTree` on a memory history with the app providers                         | route specs in `src/routes/-specs/`                              |
| `renderWithBilling`, `renderSummaries`, `renderWithExplain` (`test/`)                | the billing, summaries or explain context                                               | components of those areas                                        |

Shared pieces in `test/helpers/`: per-area API installers (`assets-api.ts`, `transactions-api.ts`, …) that register handlers and record requests, `request-count.ts` (`countRequests(pathSuffix)`) to assert how many calls a screen made, and `app-nav.ts` to drive the navigation. `test/intersection-observer.ts` stubs `IntersectionObserver` for infinite lists. Look in `test/helpers/` before writing a new installer.
