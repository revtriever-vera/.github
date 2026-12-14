---
name: testing
description: Write or fix vera-fe tests, MSW handlers, fixtures or coverage.
---

# Testing — vera-fe

Vitest + Testing Library + MSW, jsdom, `globals: false` (import `describe/it/expect/vi` from `vitest`). Run one spec with `npx vitest run --config vitest.config.ts <file>`. Coverage is a gate on the whole project (85% of lines, branches, functions and statements, `npm run test:cov`): new code ships with its spec, never with an exemption.

1. **Specs sit beside the code**: `foo.tsx` → `foo.spec.tsx`, never `.test`. Route specs live in `src/routes/-specs/<route>.spec.tsx` (the `-` keeps them out of the route tree). Type specs are `*.spec-d.ts` (`npm run test:types`).
2. **Query by role and label, never by test id or class.** Assertions use the pt-BR strings, since the suite runs in pt-BR. Something hard to query is an accessibility defect: fix it, do not add `data-testid`.
3. **Mock the API at the network with MSW, never by stubbing hooks or the client.** Unhandled requests fail the test, so a new endpoint a rendered screen calls needs a default handler in `test/msw/handlers/<feature>.handlers.ts`, answering the empty or neutral state. Override per test with `server.use(http.get('*/path', ...))`; the `*/` prefix matches any `VITE_API_URL`. Error handlers return the real problem+json shape (`{ type, title, status, detail, requestId }`).
4. **Test behavior, with concrete expected values**: "shows the invalid e-mail message after submit", not "calls useQuery". A screen covers at least the happy path, the empty state, an API error (translated message visible) and, with a form, one validation failure.
5. **Async through `findBy*` / `waitFor`**, never `setTimeout`; fake timers stay local to the test and are restored. `userEvent.setup()` per test.
6. **`vi.mock` only for what the network cannot reach**: the env module (through `vi.hoisted`), browser SDKs, analytics. A partial mock spreads `await vi.importActual(...)`.
7. **The lint still runs on specs.** Specs are exempt from `local/no-else`, `local/no-search-in-loop`, `i18next/no-literal-string` and the 40-line limit, but not from `local/no-comments` or explicit types (`const user: UserEvent = userEvent.setup()`).

Not worth a test: the generated `schema.d.ts`, Radix internals, Tailwind classes, or a library doing what its docs say. A new local lint rule gets its `eslint-rules/<rule>.spec.mjs`.

Read [references/harness.md](references/harness.md) when choosing a render helper, writing a fixture or a hook spec, or when an i18n guard spec (`parity`, `tone`, `no-literal-string`) fails.
