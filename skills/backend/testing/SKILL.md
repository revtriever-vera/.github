---
name: testing
description: Tests in vera-api (unit vs integration, Testcontainers harness, test data). Use when writing or changing a test or choosing its level.
---

# Testing — vera-api

Vitest at two levels, chosen by what the code touches. Configs: `vitest.config.mts` (unit, `*.spec.ts` next to the code) and `vitest.integration.config.mts` (`test/integration/**/*.int-spec.ts`). Lint already keeps specs from leaking state into the next file of the same worker (`vi.stubEnv`/`vi.stubGlobal`/`vi.spyOn` instead of writes to `process.env`, `globalThis` or a prototype; `vi.mock` only inside a `*.spec.ts`; no mutable static state in `src/`).

## Choosing the level

- **Logic gets unit tests; queries get integration tests.** A test that wants to mock the Kysely builder is an integration test, or the logic belongs outside the repository.
- Unit tests mock at port boundaries only (repositories, `QueuePublisherPort`, mail, provider ports and drivers). A module's private service is tested through its public application, not mocked from another module's test.
- Integration runs against real Postgres 16 and Redis from Testcontainers. Changing a module, provider or constructor needs a spec that boots the `AppModule` (`test/integration/app-bootstrap.int-spec.ts` or the flow's own), since an injection failure only shows there.
- Assert concrete expected values, never a recomputation of the formula under test: a test that recomputes the formula passes with the bug.

## The integration harness

1. One Postgres container per run, data dir on tmpfs; `test/integration/global-setup.ts` migrates once into `vera_template`.
2. Each spec file gets its own database cloned from the template (`CREATE DATABASE ... TEMPLATE vera_template`, tens of ms) and each worker its own Redis logical database, so parallel workers share nothing.
3. Most specs boot the whole app with `AllocationHarness.start(label)` (`test/integration/support/`), sign up the accounts they need (`harness.signUp(label)`) and act inside their tenant (`harness.inCompany(companyId, fn)`), which exercises `TenantRepository` scoping for free. Repository-level specs use `createTestDatabase()` with `inRollback`, which rolls each test back.
4. A test that needs committed data seen by another connection (`SKIP LOCKED`, concurrent workers) commits and cleans up after itself, and says so in the file.

- Await a condition with a polling helper and a timeout, never a fixed sleep: a sleep is either flaky or slow.
- Suite budget: unit under 30s, integration under 3min locally. When breached, fix the harness or split; don't normalise slowness.

## Test data

Factories per entity with defaults and overrides (`makeTitle(overrides)`, `test/support/*-factories.ts`, `*-fixtures.ts`), uuid v7 ids, no shared seed data between tests. A test creates the company it acts in.

## What not to test

- Generated types, Kysely itself, Nest wiring, zod schemas doing what zod does.
- A pass-through application with no branching: the flow's integration test covers it.

Coverage is a CI gate of 85% on lines, branches, functions and statements, unit and integration merged (`npm run coverage:gate`). It is a floor, not a target: a file below it is a hint about what is untested, not a reason for a getter test. A new coverage exclusion (the list is in the two vitest configs) needs its reason in the PR body.

## Gotchas

- **A test with a time budget lives outside the common integration suite.** That suite shares a loaded machine, so a wall-clock assertion goes red on load, not on the diff. Put it in a separate performance suite or behind an environment variable.
