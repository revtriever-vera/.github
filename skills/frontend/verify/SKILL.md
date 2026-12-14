---
name: verify
description: Prove a vera-fe change before its PR with mechanical checks, the checks of what changed and a real browser.
---

# Verify — vera-fe

The Done table (`conventions/references/delivery.md`) says what each PR needs; this is how to produce it here. Check only what the change touched: `npm run ci:local` and the whole suite saturate a machine other sessions share, and the CI of the PR into `main` is the full run. Say in the PR what ran and what did not.

1. **Mechanical checks:** `node .claude/skills/verify/scripts/verify.mjs`. It fails on a route file added, removed or renamed without `src/routeTree.gen.ts`, or an edit to the `.claude/skills/` mirror, and lists what this diff still needs (browser, help catalog, API types).
2. **Checks on what changed:** `npm run typecheck`, `npx eslint <files>`, `npx prettier --check <files>` and the specs of the change (`npm test -- <file>`). Routes changed: `npx vite build` (or `npm run dev`) regenerates `src/routeTree.gen.ts`; commit it. API contract changed: `npm run api:types` from the matching vera-api branch's `openapi.json`; commit `src/shared/lib/api/schema.d.ts`.
3. **Proof in a real browser.** Choose the evidence for what could break. Copy or styling: look at the rendering. An interaction: walk the affected flow with the viewport, state and role (Dono, Editor, Leitura) it depends on; a screenshot cannot show that focus returns after a dialog closes. Locally: `npm run dev` against vera-api on `localhost:3333` with `LLM_DRIVER=mock`, signing in with the e-mail code that lands in Mailpit (`localhost:8027`). For a component alone, use `/_dev/ui` or [a scene](scenes/README.md). Keep unit checks and the build independent of running services.

A change a person sees also gets `interface-review` before the PR. Report what you could not exercise under "Não verificado".
