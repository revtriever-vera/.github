# Test harness — vera-fe

Reached from `testing/SKILL.md`. The files under `test/` are the source; check a helper's signature there before using it.

## Setup

`test/setup.ts` adds the jest-dom matchers, loads the i18n module and switches it to `pt-BR`, starts the MSW server with `onUnhandledRequest: 'error'`, polyfills what jsdom lacks (`scrollTo`, `scrollIntoView`, pointer capture for Radix, `ResizeObserver`), and runs `cleanup()` plus `server.resetHandlers()` after each test. `vitest.config.ts` holds the include globs, `testTimeout`, `maxWorkers` and the coverage thresholds and exclusions.

## Render helpers

| Helper | Use it for |
| --- | --- |
| plain `render` from Testing Library | a pure `shared/ui` component (i18n is initialized globally) |
| `renderWithProviders(ui)` (`test/render.tsx`) | a component that uses Query or toasts: fresh `QueryClient` with `retry: false` plus `ToastProvider` |
| `createQueryWrapper()` (`test/render.tsx`) | `renderHook` on a hook in `api/`; returns the `client` to assert invalidation |
| `renderRouterAt(path, { signedIn })` (`test/router.tsx`) | a route spec: the real `routeTree` on a memory history with session and toasts; `signedIn` installs the signed-in auth handlers |
| `renderSignedIn`, `renderInRouter` (`test/helpers/`) | a component that needs a router, session or billing context without the whole route tree |

`test/helpers/` also holds per-area interaction and API helpers (`*-api.ts`); reuse one before writing another.

## Handlers and fixtures

- `test/msw/server.ts` and `test/msw/handlers.ts` spread one array per feature from `test/msw/handlers/<feature>.handlers.ts`. Defaults answer the empty or neutral state; a test that needs data overrides with `server.use(...)`.
- `test/fixtures/<feature>.ts` holds typed builders with overrides, typed with the real API types from the feature's `types.ts`, so a contract change breaks the fixture at compile time.

## Hooks and pure logic

- Hooks in `api/` are tested with `renderHook` and `createQueryWrapper()`, asserting `isSuccess` / `isError` and the invalidation or cache write they trigger (see `features/portfolio/api/use-portfolio-settings.mutation.spec.tsx`).
- Pure logic (`lib/`, schemas, key factories, error maps) gets plain unit specs. An error-map spec builds the translator with `i18n.getFixedT('pt-BR', '<ns>')` and covers every known code plus the unknown-code and non-`ApiError` fallbacks.

## i18n guard specs

- `src/shared/lib/i18n/resources/parity.spec.ts` fails when a key exists in one locale and not the other: add every key to both `pt-BR` and `en`. A new namespace is registered there too (see `ui-and-styling`).
- `src/shared/lib/i18n/resources/tone.spec.ts` fails on pt-BR copy that breaks the product's voice (forbidden words, `!`, a spaced em dash). Rewrite the copy; do not loosen the list without the maintainer.
- `src/shared/lib/i18n/no-literal-string.spec.ts` asserts the `i18next/no-literal-string` lint rule is on and behaves as intended; do not weaken the config to pass it.
- `src/shared/lib/i18n/typecheck.spec-d.ts` proves an unknown key fails the typecheck (`npm run test:types`).
