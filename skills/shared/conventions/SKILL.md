---
name: conventions
description: Vera conventions for any code change, naming, commit or PR, covering language split, glossary, money and time, TypeScript, git, and what never goes in a public repo.
---

# Conventions — Vera

Applies to every repository of the org. Stack rules live in their own skills, synced only where needed: backend (`api-conventions`, `architecture`, `data-access`, `testing`…) to `vera-api`; frontend (`frontend-architecture`, `data-fetching`, `forms`, `ui-and-styling`, `testing`) to `vera-fe`.

## Language

The split is by **audience**, not by file type: how we build it is English; what it does and why we chose it is pt-BR.

| English                                               | pt-BR                                             |
| ----------------------------------------------------- | ------------------------------------------------- |
| Code: identifiers, types, file names                  | Business rules (`docs/regras/`)                   |
| Routes and URLs (`/accounts`, `/transactions/import`) | Product decisions (`docs/<contexto>.md`)          |
| Log messages and `LOG_IDENTIFIER`                     | Commits, issues, PR descriptions                  |
| Error **codes** (`identity.invalid_email_otp`)        | Conversation, docs, anything internal to the team |
| Skills, design docs (`docs/identity.md`)              | —                                                 |

- **A design doc and a business-rules doc about the same module are not duplicates.** One says how a balance is converted to the base currency; the other says which rate applies on which day. Different readers, different languages.
- **Prose keeps the domain words** ("patrimônio", "gasto", "orçamento"), whatever languages the product ships in. **Code uses one fixed English word per concept** (`netWorth`): when naming a domain concept, read [references/glossary.md](references/glossary.md), and add the row a new term needs.

## Interface text is a translation key

Vera ships in pt-BR and en. Every string a user reads is an i18next key, never a literal in JSX (`i18next/no-literal-string` fails it); the locale resolves from the user's setting, then the account's, then the browser's, with `pt-BR` as fallback. The API never sends interface text: it returns a stable error `code` and the front translates it (`api-conventions`, `ui-and-styling`, `data-fetching`).

## Data shapes every module inherits

Fixed at the platform level so no module decides them again:

- **Money is an integer in the currency's minor unit, with its currency next to it** (`amountCents`, `currency: 'BRL'`); the exponent comes from ISO 4217, not a blanket ÷100. A float or a decimal string loses cents. The user picks a **base currency** (BRL or USD); another currency converts to it by the PTAX rate of the day, keeping the original amount and currency beside the converted one. Formatting happens only in the front, with `Intl.NumberFormat`, the resolved locale and the **currency of the data**, never a fixed `'pt-BR'`/`'BRL'`.
- **Time is stored as `timestamptz` in UTC and read in the company's time zone** (`Companies.timezone`, IANA, default `America/Sao_Paulo`). "Month closing", "send at 7am" and any window are computed in that zone, never the server's or a hard-coded offset. A platform-wide schedule uses `CRON_TIMEZONE`.
- **Every external id and idempotency key carries its provider** (`provider + externalId`, `pluggy:item:123`): two providers can hand out the same id, and the pair is what is unique. A BullMQ `jobId` uses hyphens, since BullMQ refuses `:` (lint catches the literal case).

## TypeScript and lint

The repo's `eslint.config.mjs`, `eslint-rules/` and `tsconfig` are the source, and CI is the gate: run lint rather than recalling rules. Comments are off (`local/no-comments` lets only tool directives and JSDoc on a declaration through): code that needs narration is refactored, and context that cannot live in code goes in docs, a skill or the PR body (a `skipConstraint` justification included). What lint cannot say (barrel files, `as` casts, file names, the typedef exemption criterion, flat-config ordering) is in [references/typescript.md](references/typescript.md): read it when editing types at a boundary or the ESLint config.

## Git and PRs

- **Trunk-based**: short-lived branches off `main` (`feat/identity-login`, `fix/import-dedup`), PR, squash-merge. Conventional commits, subject lowercase (commitlint enforces it).
- A PR is small and one concern; its body says why. Docs ride in the same PR as the change that makes them true; skills are the exception, below.
- An Epic ships through `milestone/<slug>`, with its issues in `revtriever-vera/vera`: the shape is in the `planning` skill ([references/epic.md](../planning/references/epic.md)).
- **"Fecha #123" closes nothing.** GitHub recognises only the English keywords (`closes`, `fixes`, `resolves`), and only on a merge into the default branch, so a card PR into `milestone/<slug>` never fires one. Write `Fecha` for the human reader, cite an issue of another repo in full (`revtriever-vera/vera#453`), and close the cards and the milestone by hand when the Epic reaches `main`.

## Public repository: nothing sensitive in the tree

Every repository of `revtriever-vera` is **public**. Code, workflows, docs, issues, PR bodies and commit messages carry no AWS account id, VPC / subnet / security group / RDS identifier, endpoint, hostname, ARN, personal e-mail or phone, token, key or password. Those values come from repository or organization **variables and secrets** or from SSM, and examples use placeholders (`<account-id>`, `example.com`). A value that leaked once stays in the history: rotate it, then remove it.

## Skills are synced, not edited in place

`.claude/skills/` in a code repo is generated from `revtriever-vera/.github` (`skills/<group>/<name>/`); a local edit is overwritten on the next sync, and a skill missing upstream is pruned. Change a skill by PR to `revtriever-vera/.github`, which a person merges. A skill specific to one repo can live locally only once `sync-config.json` lists it under `keep`.
