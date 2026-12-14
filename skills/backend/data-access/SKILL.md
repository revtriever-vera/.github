---
name: data-access
description: Database access in vera-api (Kysely repositories, companyId scoping, soft delete, transactions, migrations). Use when writing a query, repository, table or migration.
---

# Data access — vera-api

Postgres with Kysely: repositories and typed SQL, no ORM. The lint already enforces most of the boundary, and its message names the fix: only a domain imports a repository, `DatabaseClient` outside a repository serves only the transaction (`local/client-escape`), a concrete repository reads and writes through its base (`local/repository-escape` flags `this.db`, `this.database`, `executor`, `sql` from kysely and `unscoped*`), `updateTable`/`deleteFrom` are banned in repositories, and the generated types are imported only by `domain/<feature>.types.ts`. Before creating a table or writing a migration, read [references/schema.md](references/schema.md).

## Repositories

The base is chosen by the table's columns, so scoping is never hand-written per query:

| Base                    | Table has              | Gives                                                            |
| ----------------------- | ---------------------- | ---------------------------------------------------------------- |
| `TenantRepository`      | `companyId`, `deletedAt` | `companyId` from the context on reads, writes and inserts; soft-deleted rows hidden |
| `BareTenantRepository`  | `companyId` only       | tenant scoping, no soft delete                                    |
| `GlobalRepository`      | `deletedAt` only       | soft delete, no tenant                                            |
| `BareGlobalRepository`  | neither                | neither                                                           |

- A tenant repository called without `companyId` in the context **throws**; it never queries across tenants silently.
- Cross-tenant reads (admin jobs, sweeps, pre-auth identity lookups) use the `*SkipConstraint` variants (`selectSkipConstraint`, `findManySkipConstraint`, `findOneSkipConstraint`); the name is greppable on purpose, and each use outside `identity` is justified in the PR.
- When the base cannot express a query (raw `sql`, an advisory lock), the escape is an `// eslint-disable-next-line local/repository-escape -- <reason>` on that line. Raw SQL skips the tenant and soft-delete filters, so apply both by hand and test the method against another company's rows and against soft-deleted rows.
- Public base API: `findOne`, `findById`, `findMany`, `findAllPaginated`, `update`, `remove`. The rest is protected (`createRow`, `updateRow`, `updateManyRows`, `upsertRow`, `softDeleteRow`, `hardDeleteWhere`, `selectScoped`, `applyWhere(..., this.scoped(...))`, hooks `before/afterCreate|Update|Delete`): a concrete repository exposes methods in domain language (`revokeFamily`, `replaceCurrent`), with inputs typed as `Pick<NewX, ...>` instead of parallel DTOs.
- **`findMany` caps at 100 rows** when no `limit` is passed. A read that must see everything passes the bound it needs or pages.
- `findAllPaginated`: `searchFields` and `orderBy.property` become dynamic column refs, so they come from an allow-list constant in the application, never straight from the request. `Page`/`PageRequest` come from `shared/pagination`.
- One repository per table, injected only by the domain that owns the aggregate; repositories never inject each other.

## Queries

The builder covers far more than it looks: subqueries (`eb.selectFrom(...)`), `.forUpdate().skipLocked()`, `.returning()`, `onConflict`, CTEs. A claim like `UPDATE ... WHERE id IN (SELECT ... FOR UPDATE SKIP LOCKED) RETURNING` is fully expressible, and typed, so renaming a column breaks the build instead of production. Raw `sql` is for DDL in migrations and the Postgres features the builder lacks; say why in the PR. Before reaching for it, compile the builder version and read the emitted SQL: a test on one connection cannot tell `SKIP LOCKED` from its absence, so contention needs two connections.

## Soft delete

- `remove`/`softDeleteRow` set `deletedAt`; reads exclude those rows by default, and the `*WithDeleted` variants opt in.
- Hard delete (`hardDeleteWhere`, `hardDeleteBefore`) is for retention and LGPD erasure; every call site is justified in the PR.
- A unique constraint on a soft-deletable table is a partial index (`WHERE "deletedAt" IS NULL`), or a deleted row blocks re-creation forever.

## Transactions

- `@UsingTransaction()` on the application method: repositories join the ambient transaction, nobody passes `trx` by hand. `DatabaseClient.withTransaction(fn)` is for the rare dynamic case.
- A transaction wraps a **state transition**, not a flow: keep it short and never hold it across an external HTTP call (Pluggy, SES, market data) or a queue publish. Post-commit work goes outside the decorated method or through `afterCommit` (queues-and-scheduling).
- Workers that claim rows use `FOR UPDATE SKIP LOCKED`, so they pick disjoint rows. Writes that must be serialised per company without a row to lock use `pg_advisory_xact_lock` (see `goals.repository.ts`).

## Gotchas

- **A data migration runs while the old version still writes.** `migrate` runs before the deploy swaps the tasks, so old workers keep creating the rows a one-shot `UPDATE` just cleaned. Make the new code ignore those rows on read too, not only the migration.
- **A read behind a screen is bounded by what it was asked for.** Loads for a screen batch by the requested ids: one query per batch, scoped to those ids, never "everything of the company, then filter in memory".
