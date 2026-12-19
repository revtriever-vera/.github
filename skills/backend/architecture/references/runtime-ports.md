# Ports discovered at runtime

A central module declares an abstract-class port and a registry that finds the implementations with `DiscoveryService` (`getProviders()` filtered by `instanceof`). A business module opts in by registering a subclass as a provider in its own module; the central module never imports it. `companyId` is a parameter the registry passes from the request context, never read from input.

## Account erasure and export (`src/modules/identity/services/`)

- `AccountDataEraserPort { area; eraseAll(companyId) }` removes what `ON DELETE CASCADE` cannot reach (sealed secrets, files, cache, queued jobs) and returns how many items it removed. It is idempotent: a retry after a failure runs every eraser again.
- `AccountDataRegistry` runs the erasers in sequence and stops at the first failure (`identity.erasure_failed`, `meta.area`). Only after all succeed does one transaction write the deletion log, hard-delete the `Companies` row (the cascade does the rest) and enqueue the confirmation e-mail, so a failing eraser aborts before the `DELETE` and the user can retry.
- `AccountDataExporterPort { area; exportAll(companyId) }` returns a JSON-serialisable section for that company only: no other company's rows, no secrets, no hashes, no sample rows. One exporter that throws fails the whole export (`identity.export_failed`), never a partial file. Identity data (company, users, sessions) is exported by `identity` itself.

## Onboarding sample data (`src/modules/onboarding/services/`)

`SampleDataPort { area; seed(companyId); clear(companyId) }`. `POST /onboarding/sample` seeds every port, sorted by `area`, inside one `@UsingTransaction()`; `DELETE /onboarding/sample` clears them. `onboarding` owns the mechanism, the owning module the content. Every implementation:

1. flags each row `isSample = true`;
2. writes nothing and returns `0` when the area already has real data;
3. is idempotent (seed twice does not duplicate, clear twice is harmless) and returns a count;
4. clears only rows with `isSample` true;
5. runs in the caller's transaction with no external call, so a port that throws raises `onboarding.sample_failed` (`meta.area`) and rolls back every area before it.

Values are fixed (cents, dates relative to today). Sample rows stay out of the account export and of the onboarding summaries.

## Onboarding area summary

`OnboardingAreaSummaryPort` (`area: 'assets' | 'banks' | 'target'`) returns the checklist figures for one area. The registry runs the ports in parallel; one that throws becomes `null` for its area with a warning instead of failing `GET /onboarding`.
