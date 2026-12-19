---
name: testing
description: Tests in vera-fe: Vitest, Testing Library and MSW, the test/ helpers, fixtures, what each kind of code gets and the coverage gate. Use when writing or changing a spec, an MSW handler or a fixture, or when coverage fails.
---

# Testing — vera-fe

`vitest.config.ts` already fixes the frame: jsdom, `globals: false` (import `describe`, `it`, `expect`, `vi` from `vitest`), specs in `src/**/*.spec.{ts,tsx}` and `eslint-rules/**/*.spec.mjs`, and the 85% gate on lines, branches, functions and statements in `npm run test:cov` (what CI runs). `test/setup.ts` starts MSW with `onUnhandledRequest: 'error'`, sets the language to pt-BR, polyfills what Radix needs and resets handlers after each test. Specs are exempt from `local/no-else`, `local/no-search-in-loop`, `i18next/no-literal-string` and the 40-line limit, but not from `local/no-comments` or `typedef`. The i18n specs guard themselves: `resources/parity.spec.ts` (same keys in pt-BR and en), `resources/tone.spec.ts` and `no-literal-string.spec.ts`. What no config judges:

- **One spec runs with `npx vitest run --config vitest.config.ts <file>`**; the whole suite is the pre-push hook's and CI's job.
- **A spec sits beside its file** (`foo.tsx` → `foo.spec.tsx`), and a route spec in `src/routes/-specs/`, which the router ignores because of the `-`.
- **Query by role and label, never by test id or class**, and assert the pt-BR text the suite renders; something hard to query is an accessibility defect to fix, not a reason for `data-testid`.
- **Mock the API at the network with MSW, never by stubbing a hook**: override per test with `server.use(http.post('*/path', ...))` (the `*/` matches any `VITE_API_URL`) and answer errors in the real problem+json shape (`{ type, title, status, detail, requestId }`).
- **A new endpoint a rendered screen calls needs a default handler** in `test/msw/handlers/<feature>.handlers.ts` answering the empty or neutral state, because an unhandled request fails every spec that renders it.
- **Fixtures are typed builders with overrides** in `test/fixtures/<feature>.ts` (`member(overrides)`, `membersList()`), typed from the feature's `types.ts`, so an API change breaks them at compile time.
- **A screen gets at least** the happy path, the empty state, an API error with its translated message and, with a form, one validation failure.
- **Test behaviour, not implementation**: "shows the invalid e-mail message", not "calls useQuery".
- **Await a condition** (`findBy…`, `waitFor`), never a `setTimeout`; fake timers stay local to the test and are restored; `userEvent.setup()` per test.
- **An error-message map is tested with `i18n.getFixedT('pt-BR', '<ns>')`**, covering each known code, an unknown code and a non-`ApiError`.
- **`vi.mock` is for what the network does not reach**: `@/shared/config/env` (through `vi.hoisted`), browser SDKs (Google, Facebook), `@/shared/lib/analytics`.
- **Leave untested** `schema.d.ts`, Radix internals, Tailwind classes and what a library documents; a new rule in `eslint-rules/` gets its `*.spec.mjs`.
- **Coverage below 85% points at untested behaviour**, not at a getter to test; a new coverage exclusion needs its reason in the PR.

Which render helper to use, and the shared test helpers: `references/helpers.md`.
