---
name: data-access
description: vera-api Kysely repositories, companyId scoping, soft delete, transactions, migrations and generated types. Use when creating a table, writing a migration, query or repository, or opening a transaction.
---

# Data access — vera-api

Already enforced, so trust the message: raw `updateTable`/`deleteFrom` in a repository, and `this.db`, `this.database`, `.executor`, `sql` or `unscoped*` in a concrete repository (`local/repository-escape`, which demands an `eslint-disable-next-line ... -- <reason>`); the `DatabaseClient` executor outside repositories (`local/client-escape`); the generated types imported outside `domain/*.types.ts`; a `companyId` table without `ON DELETE CASCADE` to `Companies` (`test/integration/account-deletion-cascade.int-spec.ts`); migration names (`npm run check:migrations`); and stale generated types (the CI drift guard, which only runs on PRs into `main`, so run `npm run migrate:latest && npm run codegen` and commit both). What the tooling cannot judge:

- **Pick the base by table kind**: `TenantRepository` scopes every read and write to the context's `companyId` and hides `deletedAt` rows, and throws without tenant context; `GlobalRepository` for tables with no tenant; the `Bare*` variants for tables without `deletedAt`. Cross-tenant reads (sweeps, pre-auth lookups) use the `*SkipConstraint` methods, and each escape states its reason in the directive, since a reader of the diff must see why the tenant filter was skipped.
- **Repository methods speak the domain** (`revokeFamily`, `replaceCurrent`), take `Pick<NewX, ...>` of the module's model type, and are injected only by the domain that owns the aggregate.
- **Use the builder before raw SQL**: subqueries, `forUpdate().skipLocked()`, `returning()`, `onConflict` and CTEs are all typed, so renaming a column breaks the build. Raw `sql` is for DDL and features the builder lacks; compile the builder version and read the emitted SQL first, because a single-connection test cannot tell `SKIP LOCKED` from its absence.
- **`searchFields` and `orderBy.property` reach SQL as dynamic refs**: they come from an allow-list constant in the application, never straight from the request.
- **A read behind a screen is bounded by what it was asked for**: batch by the requested ids, one query per batch, never "everything of the company, then filter in memory".
- **Transactions wrap a state transition, not a flow**: `@UsingTransaction()` on the application method (`DatabaseClient.withTransaction` only for the dynamic case), never held across an HTTP call to a provider or a queue publish; publish through `afterCommit` (queues-and-scheduling).
- **Soft delete is the default**; a unique constraint is a partial index `WHERE "deletedAt" IS NULL`, or a deleted row blocks re-creation forever. `hardDelete*` is for erasure and retention only.

## Tables

Tables are PascalCase plural (`BankConnections`), columns camelCase. Every row has `id` uuid v7 (`IdUtil.newId()`, time-sortable), `createdAt`/`updatedAt` `timestamptz`, and `deletedAt` when soft-deletable. Tenant tables carry `companyId` and their composite indexes start with it. Money is `bigint` in the currency's minor unit with its currency next to it; a closed set is `text` with a `CHECK`, never a Postgres enum (changing one needs a table rewrite). Provider payloads are `jsonb`. Onboarding example rows live in the owning table, flagged `isSample`.

## Migrations

- **An applied migration is never edited**: Kysely records it by name and will not run it again; fix forward with a new one (`verify` fails on an edited one).
- **Expand, deploy, contract**: a column arrives nullable or defaulted, the code ships, a backfill runs, the constraint tightens in a later migration, because the old version keeps serving while `migrate` runs in the deploy before the new tasks take traffic.
- **A data migration runs while the old version still writes**: old workers keep creating the rows a one-shot `UPDATE` just fixed, so the new code must also ignore those rows on read.
- A migration that deletes or transforms existing data waits for the maintainer's sign-off (working contract).
