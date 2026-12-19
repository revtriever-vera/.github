---
name: testing
description: vera-api test strategy: unit vs integration, the Testcontainers harness, factories and the coverage gate. Use when writing or changing a spec, choosing the test level, or when a suite is slow or flaky.
---

# Testing — vera-api

Vitest at two levels: unit (`vitest.config.mts`, `*.spec.ts` beside the code) and integration (`vitest.integration.config.mts`, `test/integration/**/*.int-spec.ts`). Lint already stops a spec from writing to `process.env`, `globalThis` or a prototype (`local/no-shared-state-write`, use `vi.stubEnv`/`vi.stubGlobal`/`vi.spyOn`), `vi.mock` outside a spec file (`local/module-mock-in-spec`) and mutable static state in `src/` (`local/no-static-state`), since each leaks into the next file of the same worker. What it cannot judge:

- **Logic gets unit tests; queries get integration tests.** Never mock Kysely: a test that wants to is an integration test, or the logic belongs outside the repository. Mock at ports only (repositories, `QueuePublisherPort`, provider ports); test a module through its public application, not its private services.
- **The integration harness** (`test/integration/global-setup.ts`) starts one Postgres on tmpfs and one Redis per run, migrates once into `vera_template`, and gives each worker a database cloned from it. Each spec creates its own company and runs in its tenant context, which also exercises tenant scoping. `inRollback` (`test/integration/support/test-database.ts`) isolates a test inside a transaction; a test that needs committed data or two connections (`SKIP LOCKED`, contention) takes its own database with `createIsolatedDatabase` (`test/integration/support/isolated-database.ts`).
- **Await a condition, never a duration**: no `sleep`; fake only `Date` when time matters (`vi.useFakeTimers({ toFake: ['Date'] })`).
- **A test with a time budget stays out of the common integration suite**: that suite shares a loaded machine, so a wall-clock assertion goes red on load, not on the diff.
- **Assert concrete expected values**, never the formula recomputed in the test, which passes with the bug.
- **Builders, not fixture files**: `make<Entity>(overrides)` in `test/support/` with typed defaults.
- **Leave untested** generated types, what Kysely, Nest or zod already guarantee, and a pass-through application with no branch: the flow's integration spec covers it. E2E over HTTP stays a thin smoke layer, one happy path per controller.
- **Coverage is a floor**: 85% of lines, branches, functions and statements over unit and integration merged (`npm run coverage:gate`, CI on PRs into `main`). A file below it is a hint about what is untested, not a reason for a getter test; a new exclusion in the vitest configs needs its reason in the PR.
- **Changed a module, provider or constructor?** Run `test/integration/app-bootstrap.int-spec.ts`: a missing export or provider only fails when Nest boots, and it takes every spec that boots the app down with it.
