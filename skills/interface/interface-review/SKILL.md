---
name: interface-review
description: Review a branch, PR or uncommitted change for interface regressions.
---

Copied from jakubkrehel/skills@672ae44 `skills/interface-review/` (MIT, licence in `skills/LICENSE-jakubkrehel-skills` of this repository). Changed here: the skill is no longer user-invoked only, because the working agreement has the agent run it before a PR; this file condensed, the mistakes table moved to `checklist.md` and the output format to `review-format.md`, a note on Vera added.

# Interface review of a change

The author asks "did I make this worse?". Report what the change caused and stay mostly quiet about what it merely touched: three pre-existing findings is a courtesy, thirty is a different review. This skill owns the scope, the classification and the change-scoped report; domain rules belong to the `better-*` skills, and severity, the cap and the verdict to `better-interface`. Correctness, tests, security and performance belong to `pr-review`: name such a concern once and drop it.

**In Vera.** Run it before the PR of any change a person sees, and fix the `HIGH` findings the change introduced or regressed before opening the PR; report the rest in the PR. The `vera-fe` design system wins over generic advice, and a finding against the design system itself is reported, not fixed. "Translation catalogue" means both `pt-BR` and `en` dictionaries.

## Steps

1. **Resolve the change scope.** The whole invocation is the target (`pr 482`, a branch, a range); accepted targets are in [scope-resolution.md](scope-resolution.md). With none: if `HEAD` is ahead of `git merge-base origin/<default> HEAD`, review that range plus uncommitted changes, counting both; else if the tree is dirty, review the uncommitted changes; else there is no change. Record the base as `$BASE` and name it. Exclude lockfiles, snapshots, generated output (`routeTree.gen.ts`, `schema.d.ts`), vendored code and binaries ([Excluded paths](scope-resolution.md#excluded-paths)) and name them. If nothing survives the exclusions, it is no change: ask which target was meant (the open PR, the last commit, one they name) and never report a review of nothing as `Approve`.
2. **No change: ask, never invent one.** Never fall back to `HEAD~1..HEAD` on your own. State the facts ([Nothing to review](scope-resolution.md#nothing-to-review)) and offer: the open PR on this branch (first, when there is one), the last commit by short SHA and subject, a target they name, or a whole-repository audit (handed to `better-interface` without this skill's statuses). Never report a review of nothing as `Approve`.
3. **Expand the diff to surfaces.** A changed file is evidence; the surfaces it renders in are the subject. One hop to direct importers and callers; a second hop only for tokens, theme values and shared primitives. At most five consumers, ordered by [Expanding to consumers](scope-resolution.md#expanding-to-consumers); say how many you skipped.
4. **Read the whole diff, removed lines included**, against [removed-signals.md](removed-signals.md). A removed signal is a lead: it is a `Regression` only when nothing in the change replaces it and the owning skill confirms it.
5. **Classify every finding by cause, not location.** `Introduced` (the change created it), `Regression` (the change weakened something correct), `Pre-existing` (neither). A finding on an untouched consumer of a changed token is the change's. When unsure whether a line predates the change, blame the range: `git blame -L <n>,<n> "$BASE"..<head-ref> -- <file>` (a `^` marks a line unchanged since the base; for uncommitted work drop the range).
6. **Hold the change to its stated intent.** Read the PR title and body, the linked issue and the commits, and look for what is missing: a new variant without all of hover, focus, active, disabled, loading and selected; a new string missing from a locale; a new component with no empty, loading, error, disabled or narrow-width state; a control added to one surface but not its siblings. Scope creep is not an interface finding.
7. **Hand the review to `better-interface`** with the scope block and the surfaces; it applies severity, the cap and the verdict to `Introduced` and `Regression` only. If it cannot load, report the scope block and files, name it as missing and stop: never invent a scale or a verdict.
8. **Report** in [review-format.md](review-format.md), after walking [checklist.md](checklist.md).

## Never mutate the working tree

A change review is read-only, checkout included. `git fetch` is fine; `gh pr checkout`, `git checkout`, `git switch` and `git stash` rewrite the files the author has open, so never. Read PR refs in place with `git show`. Rendered verification is opt-in: mark visual and runtime claims `Not verified` unless the project has a cheap preview or the user asks. For `working` and `branch` targets render in place; for any other, render an isolated worktree (`git worktree add /tmp/review-<n> refs/remotes/pr/<n>`) and remove it after. A removal read off the diff with nothing replacing it is a source finding and needs no render.
