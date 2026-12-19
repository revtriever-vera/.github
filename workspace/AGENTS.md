## Working here

This folder is the workspace: one clone per repository (`vera-api`, `vera-fe`, `vera`, `vera-observability`, and `org-github` for `revtriever-vera/.github`). Paths under `.agents/...` and `AGENTS.local.md` (when present) live here at the root; any other path lives inside the clone that owns it.

- **At session start:** read `AGENTS.local.md` (who you work with, machine limits, local rules). Local specifics take precedence; keep secrets out of output and files.
- **When entering a clone:** load `node .agents/repo-context.mjs <clone-or-worktree>`. It prints the clone's own instructions without the contract block when that block matches this one. The shared skills are in `.agents/skills/`; the stack skills of a clone (`verify` among them) are in its `.claude/skills/`.
- **Before editing a clone:** run `node .agents/in-flight.mjs --repo <clone>` to see the worktrees, open PRs, milestones and `decisão` issues already touching it.
- **After opening a PR or merging one:** follow it in the background with `node .agents/pr-watch.mjs review --repo <clone> --pr <n>` (automatic review and checks) or `node .agents/pr-watch.mjs merge --repo <clone> --pr <n>` (CI, deploy and `prod-check`), and keep the output. Its verdict is evidence, not an authorization.
- **To change a skill, the contract or this workspace:** open a PR in `org-github`; a person merges it. After it merges, pull `org-github` and run `bash org-github/workspace/setup.sh` again.

A merge into `main` publishes by itself: `deploy prod` in `vera-api` and `vera-fe` after CI, and `apply` in `vera-observability`. The guard blocks direct pushes to `main`, bare force-pushes, local worktree wipes and direct shell reads of secret files, and asks before `seed-platform-admin` and any non-deploy `*-prod` workflow. Production diagnostics are read-only.
