---
name: conventions
description: Vera's language split, i18n and glossary, data shapes (money, time, external ids), typing beyond lint, git, commits and PRs, epics and milestones, and what a public repo keeps out. Use when naming something, writing code, committing, opening a PR or planning an epic.
---

# Conventions — Vera

Each repo's `eslint.config.mjs`, Prettier, `tsconfig` (`strict`, `noUncheckedIndexedAccess`) and commitlint already enforce style, typing, comments (`local/no-comments`), `else` (`local/no-else`), enums, default exports, function size and complexity; their messages explain themselves, so this skill keeps only what tooling cannot know. Stack rules live in the backend (`api-conventions`, `architecture`, `data-access`, ...) and frontend (`frontend-architecture`, `data-fetching`, `forms`, `ui-and-styling`, `testing`) skills.

- **How we build is English; what it does and why is pt-BR**, and the interface is i18n (pt-BR and en): no UI text is fixed in the code or comes from the backend. The glossary fixes the English name of each domain word: read [language](references/language.md) before naming a concept, and add the missing row in the same PR.
- **Money is an integer in the currency's minor unit with its currency next to it** (`amountMinor`, `currency`), a percentage is integer basis points (`*Bps`), time is `timestamptz` in UTC read in the company's time zone, and every external id carries its provider: [data](references/data.md).
- **Types beyond lint**: no barrel files (they breed circular imports), kebab-case file names with the framework suffix, a type guard instead of an `as` cast, and a typedef exemption only for a declaration that is the source of a derived type. Details and the flat-config trap: [data](references/data.md#typing).
- **Reuse before duplicating**: search the existing helpers before writing a sibling; replacing one migrates the callers and removes the old one in the same PR.
- **Git and PRs**: short branches, conventional commits in pt-BR with a lowercase subject, one concern per PR whose body says why, and `Fecha #n` closes nothing, so the issue or the milestone is closed by hand: [git and PR](references/git-and-pr.md).
- **An epic ships as `milestone/<slug>`**, every issue of it carries the GitHub milestone `<slug>`, and planning writes the PRD, the cards and the QA script before the code: [milestone](references/milestone.md).
- **Every repo of the org is public**: no account id, infrastructure identifier, endpoint, personal contact, token or key in code, workflows, docs, issues, PRs or commits, and a leaked value is rotated: [public repository](references/public-repo.md).
- **`.claude/skills/` is a synced copy**: change a skill by PR to `revtriever-vera/.github`; a local edit is overwritten by the next sync, and a skill only one repo needs is listed under `keep` in `sync-config.json` first, or the sync prunes it.
- **The code explains itself**: what it cannot carry goes in the PR, a doc or the skill, and the rare JSDoc that `local/no-comments` lets through documents a declaration, never narrates.
