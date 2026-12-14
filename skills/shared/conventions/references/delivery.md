# Delivery and review

Read before opening the first PR of a task. It holds the Done table, how the review works and what counts as proof. The working contract points here.

## Shape of the work

A Hotfix or a Small improvement is one PR into `main`. Each card of an Epic is a PR into `milestone/<slug>`. Say in the PR everything the change does, the skills consulted, and every rule you left with its reason. Deploy compatible providers before consumers: the API before the web app, and expand a schema before contracting it.

## Done

| Step                                    | What makes it done                                                                                                                                                                            |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| card PR into `milestone/<slug>`         | lint, typecheck and the tests localized to the change; CI runs only on PRs into `main` (the automatic review also runs here), so say in the PR what ran                                       |
| Epic ready                              | pull `main` into the milestone and let the CI of every repo it touches pass on the PR into `main`; then the QA round, run by an agent that built none of it (`qa-run`)                        |
| QA round                                | each failure is a bug PR against the milestone; the round is finished when every case passes. A case that stays blocked goes to the maintainer, who decides whether the Epic ships without it |
| `milestone/<slug>` into `main`          | QA finished; pull `main` again, CI green and the review with no blocking finding open, and merge in every repo the Epic touches, the API first                                                |
| Hotfix or Small improvement into `main` | lint, typecheck and the localized tests before opening the PR, CI green; for a Hotfix, a test that fails on the current code and passes with the fix; review with no blocking finding open    |

The checks are the ones the repo's `package.json` and CI name; `verify` runs the mechanical ones the lint does not cover. Count a check once for the same revision and scope: leave to PR CI what it already covers, and before merging confirm the required steps actually passed on the head you merge. A skipped job proves nothing.

## Proof

A green check can miss a broken flow. Ask which failure could survive the checks and choose evidence that would expose it, including something that should still work: the UI in a real browser, the backend through real HTTP, database or queue. Reproduce a defect before fixing it. For a change in AI behavior, compare real cases before and after (`evals`), never with a paid model without the maintainer's yes. Keep regression tests proportional to the risk.

## Review

The review is one read of the finished PR (`pr-review`): the one that runs on the PR by itself, or a fresh agent where none ran. It approves with `VEREDITO: APROVADO` or says `Nenhum achado`. A risk PR (what waits for sign-off under the Stops, or the tooling that builds what production runs) is read whole by a fresh agent, with proof, even where the automatic review ran; the two count as one read. PRs that mirror one change across repos go to one reviewer.

Only a blocking finding holds a PR, and `pr-review` says what blocks. Answer each one in the PR. Check its proof first: a repro that does not fail, or a fact the code does not show, makes the finding wrong, and that is the answer. Close the others yourself, with the proof in the commit. A note is your call. A new read happens only when a fix changed the design, and covers only what changed. A third read of one PR is a Stop.

Merge the head you verified: the reviewed commit plus the commits that closed its findings with proof. When authorized to merge, pass `--match-head-commit <that-sha>` to `gh pr merge`, so a push you have not seen cannot ride along.

## Publication

Follow the merge commit through CI, deploy and `prod-check`. A cancelled run proves nothing; to rely on a later deploy, check `git merge-base --is-ancestor <merge-sha> <deployed-sha>` and the behavior in production. Close the cards, the PRD and the QA issue by hand (closing a milestone closes no issue), then the milestone. If your change regresses production, contain it and ship a verified fix or revert with the same authority; escalate when recovery needs more.
