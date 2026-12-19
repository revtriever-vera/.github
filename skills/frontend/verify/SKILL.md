---
name: verify
description: Prove a vera-fe change before opening or updating a PR: mechanical checks, the repo's lint and typecheck, the specs of the change, and the screen in the browser. Use when the implementation settles, before a PR, and before calling a change done.
---

# Verify — vera-fe

Run this once the implementation settles. What runs depends on where the PR goes (working contract, Done): `ci.yml` filters PRs into `main`, so a card PR into `milestone/<slug>` gets no CI and the proof below is all the checking it gets (the automatic review reads it, but runs nothing); a PR into `main` also runs `ci.yml` (lint, format check, typecheck, `test:cov` with the 85% gate, build).

1. **Mechanical checks**: `node .claude/skills/verify/scripts/verify.mjs`, with `--base origin/milestone/<slug>` for a card. It fails on a hand-edited `.claude/skills/`, a route file added, removed or renamed without the regenerated `src/routeTree.gen.ts`, and a new translation namespace missing from `index.ts`, `src/i18next.d.ts` or `parity.spec.ts`; its `not checked here:` list names what the diff still owes.
2. **Static checks**: `npm run lint`, `npm run format:check` and `npm run typecheck`, the same commands CI runs.
3. **Specs of the change**: `npx vitest run --config vitest.config.ts <spec>` for each spec touched or affected, route specs in `src/routes/-specs/` included; a change to the translations adds the `resources/` specs and `npm run test:types`. The whole suite with coverage is CI's on the PR into `main`; the pre-push hook runs it too, so push with `--no-verify` once the checks above ran.
4. **The screen, proportional to the risk**: a bug fix shows a spec red before and green after where it broke; a change a person sees runs in `npm run dev` against a local `vera-api` and is looked at in the browser, with its loading, empty, error and content states, the keyboard and both locales, then goes through `interface-review`; a route that moves between build targets runs `npm run build:tenant` and `npm run build:admin`.
5. **Say in the PR what ran and what did not**, including every `not checked here:` item left open and why.
