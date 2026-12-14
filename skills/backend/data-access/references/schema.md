# Tables, migrations and generated types — vera-api

Read before creating a table, adding a column or writing a migration. `npm run check:migrations` enforces the file name (`AAAAMMDDHHMMSS_kebab-case.ts`, unique prefix); the CI drift guard runs migrate + codegen and fails when the committed types differ; `test/integration/account-deletion-cascade.int-spec.ts` reads the Postgres catalog and fails for any `companyId` column without a cascading foreign key.

## Tables

- Names are **PascalCase plural** (`Companies`, `BankConnections`), columns **camelCase** (`companyId`, `expiresAt`). Kysely quotes identifiers; by hand in psql you need `"quotes"`, an accepted trade-off.
- `id` is a uuid v7 supplied by the app (`IdUtil.newId()`, time-sortable), with no database default. `createdAt`/`updatedAt` are `timestamptz` default `now()`; `deletedAt timestamptz` nullable when the table is soft-deletable.
- A tenant table has `companyId uuid NOT NULL` with a **foreign key to `Companies` `ON DELETE CASCADE`**: account deletion removes the `Companies` row and the database deletes the rest. What cascade cannot reach (secrets, KMS keys, files, cache, queues) goes through an `AccountDataEraserPort` (architecture, `references/discovered-ports.md`). Composite indexes start with `companyId`.
- Global tables (`Companies`, lookups, catalogs) have no `companyId`.
- Onboarding sample rows live in the owning module's table, flagged `isSample boolean NOT NULL DEFAULT false`.
- Money is `bigint` cents, with a currency column when needed. Enums are `text` plus a const union in code: a native Postgres enum makes every later change a painful migration. Raw provider payloads are `jsonb`.
- Unique constraints on soft-deletable tables are partial (`WHERE "deletedAt" IS NULL`).

## Migrations

- `npm run migrate:make`, TypeScript `up`/`down`, named `<timestamp>_<verb>-<subject>.ts` (`..._create-bank-connections.ts`, `..._add-health-to-bank-connections.ts`).
- An applied migration is never edited: fix forward with a new one, because environments that already ran it will not run the edit.
- **Expand before contract**: a new column arrives nullable or defaulted, the code deploys, the backfill runs, and the constraint tightens in a later migration. No single-step rewrite of a hot table.
- Migrations run in the deploy pipeline before the new version takes traffic, never at app boot or from CDK. The old version keeps running during them, so the schema change must not break it.
- After migrating, `npm run codegen` regenerates `src/core/database/generated/database.types.ts`; commit the migration and the regenerated file together.

## Generated types and the module model

The generated `DB` interface is a build artifact: nobody hand-edits it, and only `modules/<feature>/domain/<feature>.types.ts` imports it (lint). That model file exports the aliases the module needs (`export type User = Selectable<Users>; export type NewUser = Insertable<Users>;`) plus the derived types (status unions, value objects). Repositories and domains import from the model file, and concrete create/update inputs stay as `Pick<NewUser, 'email' | 'name'>`.
