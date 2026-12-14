---
name: verify
description: Prove a vera-api change before its PR with mechanical checks, the checks of what changed and proof at the real seam.
---

# Verify — vera-api

The Done table (`conventions/references/delivery.md`) says what each PR needs; this is how to produce it here. Check only what the change touched: `npm run ci:local` and the whole suites take tens of minutes and saturate a machine other sessions share, and the CI of the PR into `main` is the full run. Say in the PR what ran and what did not.

1. **Mechanical checks:** `node .claude/skills/verify/scripts/verify.mjs`. It fails on an edited applied migration or an edit to the `.claude/skills/` mirror, and lists the checks this diff still needs (codegen, boot, API contract, help catalog, evals, sign-off).
2. **Checks on what changed:** `npm run typecheck`, `npx eslint <files>`, `npx prettier --check <files>`, the unit specs of the change (`npm test -- <file>`) and the integration specs it affects (`npm run test:int -- <path>`: Testcontainers, so Docker, one run at a time). Run every test with `LLM_DRIVER=mock AI_GATEWAY_API_KEY=`: the local `.env` may hold the gateway key, and a test must never call a paid model.
3. **Proof at the real seam, when the change has one:**
   - Hotfix: a test that fails on the current code and passes with the fix, at the seam where the defect showed.
   - HTTP: the real route, DTO, status and problem+json `code` against the local API (`localhost:3333`; e-mail lands in Mailpit, `localhost:8027`). Queue: producer to consumer, with a redelivery and the same `requestId` in the logs.
   - Isolation between companies, roles, or an integration (Pluggy, WhatsApp, spending inbox): [replay the scenario](scenarios.md).
   - Prompt, LLM task or copilot tool: follow `evals`. Mock proves the wiring; a real model runs only through `LLM_DRIVER=claude-code`.

Report what you could not exercise under "Não verificado".
