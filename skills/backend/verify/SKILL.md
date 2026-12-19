---
name: verify
description: Prove a vera-api change before opening or updating a PR: mechanical checks, the repo's lint and typecheck, the specs of the change, and the real seam. Use when the implementation settles, before a PR, and before calling a change done.
---

# Verify — vera-api

Run this once the implementation settles. What runs depends on where the PR goes (working contract, Done): `ci.yml` filters PRs into `main`, so a card PR into `milestone/<slug>` gets no CI and the proof below is all the checking it gets (the automatic review reads it, but runs nothing); a PR into `main` also runs `ci.yml`, whose integration suite, coverage gate and drift guard run only there.

1. **Mechanical checks**: `node .claude/skills/verify/scripts/verify.mjs`, with `--base origin/milestone/<slug>` for a card. It fails on a hand-edited `.claude/skills/`, an edited applied migration, and a new migration that changes tables or columns without the regenerated `src/core/database/generated/database.types.ts`; its `not checked here:` list names what the diff still owes.
2. **Static checks**: `npm run lint`, `npm run format:check` and `npm run typecheck`, the same commands CI runs.
3. **Specs of the change**: `npm test -- <spec>` for each unit spec touched or affected, and `npm run test:int -- <int-spec>` for each integration spec of the flow (Testcontainers is heavy: name the files). A changed module, provider or constructor adds `test/integration/app-bootstrap.int-spec.ts`; a migration adds `npm run check:migrations`, `npm run migrate:latest` and `npm run codegen`.
4. **The real seam, proportional to the risk**: a bug fix shows a test red before and green after at the seam where it broke; an endpoint, queue or integration change runs on the local stack (local-dev) through the real route, the database rows, a redelivered job (`npm run tick`) or the e-mail in Mailpit; a prompt or model change compares representative cases before and after, healthy ones included, with `npm run eval` and no personal data in GitHub.
5. **Say in the PR what ran and what did not**, including every `not checked here:` item left open and why.
