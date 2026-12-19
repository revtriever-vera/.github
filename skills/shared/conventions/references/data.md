# Data shapes and typing

## Data every module inherits

- **Money** is an integer in the currency's minor unit with its currency next to it (`amountMinor`, `currency`); the exponent comes from ISO 4217, not a blanket ÷100. Never a float, never a string with a decimal separator. The user picks a base currency (BRL or USD); an amount in another currency is converted by the PTAX rate of the day, and the original amount and currency are kept next to the converted one. Formatting happens only in the web app.
- **A percentage is an integer of basis points** (`*Bps`); a division that produces a fraction of a cent has explicit, tested rounding.
- **Time** is stored as `timestamptz` in UTC and read in the company's time zone (`Companies.timezone`, IANA, default `America/Sao_Paulo`): month closing, "send at 7am" and every window are computed there, never in the server's zone or a fixed offset. A platform-wide cron uses `CRON_TIMEZONE`.
- **Every external id and idempotency key carries its provider** (`pluggy:item:123`, a `jobId` like `` `sync-${provider}-${externalId}` ``, written with hyphens since BullMQ refuses `:` in a `jobId`): two providers can hand out the same id.

## Typing

What lint does not cover:

- **No barrel files** (`index.ts` that only re-exports): import from the concrete file, since barrels breed circular imports.
- **File names are kebab-case with the framework suffix**: `invite.application.ts`, `users.repository.ts`, `use-team-members.query.ts`, `member-card.tsx`.
- **A function past the size limit is split** (subcomponents and hooks in the web app, smaller functions in the API), never granted more room.
- **A type guard instead of an `as` cast**, and `unknown` plus narrowing instead of `any`.
- **`typedef.variableDeclaration` is off only where annotating destroys a derived type** (a zod schema behind `z.infer`, an `as const` map behind its union, a config object, a TanStack route). A file that fails that test is annotated; widen the exemption list in `eslint.config.mjs` only with that reason.
- **Annotate with the named type**, never a machine-generated structural blob (`UseFormReturn<TotpCodeInput>`, not `UseFormReturn<{ code: string }, any, ...>`): an annotation with `any` is worse than none. A hook's call site is annotated too, and `cva()` gets a hand-written props type.
- **In eslint flat config a later block that names a rule replaces it** for the matching files; options do not merge. Two `no-restricted-imports` blocks over overlapping globs leave only the last one firing, so put the narrowest block last and absorb the broader patterns into it.
