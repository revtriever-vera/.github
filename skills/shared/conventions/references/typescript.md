# TypeScript and lint, beyond what the config says

Each repo's `eslint.config.mjs` (with its local rules in `eslint-rules/`) and `tsconfig` are the source: `strict-type-checked`, explicit types, the size limits and the local rules fail in CI, and many lint messages name the skill behind them. Read the config rather than a copy of it. This page holds what the config cannot say.

## What lint does not catch

- **No barrel files** (`index.ts` re-exports): they breed circular imports; import from the concrete file.
- **No `as` cast**: replace it with a type guard, so the narrowing is checked instead of asserted.
- **File names in kebab-case** with the framework's suffixes: `invite.application.ts`, `users.repository.ts`, `use-team-members.query.ts`, `member-card.tsx`.
- A component or function that hits a size limit is split (subcomponents, hooks, smaller functions), never granted more room.
- A rule present in one repo and missing in the other, where both have the surface for it, is a bug in the config, not a difference of opinion.

## The typedef exemption list

`typedef.variableDeclaration` is off for a short list of files in each config. The single criterion: **the declaration is the source of a derived type, and annotating it destroys the derivation** (`z.infer<typeof schema>` collapses to the annotation; an `as const` map loses its literal union; TanStack Router derives the route tree from the inferred `Route`; `Register { router: typeof router }` loses path typing app-wide). Anything that fails that test is not exempt: annotate it, and do not grow the list for convenience.

- A hook's **call site** is not exempt: `const members: UseQueryResult<TeamMemberList> = useTeamMembers(1)`.
- `cva()` looks exempt-shaped but is not: hand-write the variant props type and annotate (`const buttonVariants: (props?: ButtonVariantProps) => string = cva(...)`); `VariantProps<typeof buttonVariants>` still resolves.
- Never annotate with a machine-generated structural blob (`UseFormReturn<{ code: string }, any, ...>`). Use the named type (`UseFormReturn<TotpCodeInput>`): an annotation containing `any` is worse than none.
- Query-key factories in `vera-fe` are annotated with an explicit tuple type (`data-fetching`).

## Flat config replaces, it does not merge

In ESLint flat config, a later block that names a rule **replaces** the earlier configuration of that rule for the matching files; options are not merged. Two blocks configuring `no-restricted-imports` (or `no-restricted-syntax`) for overlapping globs means the last one wins entirely and the first one's patterns silently stop firing. Order the blocks so the narrowest comes last, and absorb the broader patterns into it.
