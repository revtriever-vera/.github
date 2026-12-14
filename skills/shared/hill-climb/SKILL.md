---
name: hill-climb
description: Prepare or run iterations toward a quality, latency or cost target against a fixed evaluation.
---

# Hill climb

Name what should improve, what may change, and what would make a gain unacceptable. If you can't tell a good candidate from a convincing failure, build the evaluation first with `evals`.

## Choose the evidence

Combine the tracks the change touches. Keep their results separate. A prettier screen that loses a typed value is a regression.

| Question | Compare | What can fool us |
| --- | --- | --- |
| Visual quality | Use the [UI track](references/ui-track.md) and blind references for hierarchy, legibility and identity. | A polished empty state hides the dense one. |
| Experience | Give the same task from the same starting state. Observe completion, hesitation, recovery, focus and unnecessary work. | An expert driver knows the hidden shortcut. A scripted run proves reachability, not discoverability. |
| AI behavior | Compare graded outcomes, tool effects and repeated attempts on representative cases and near misses. | A fluent explanation hides a wrong action. |
| Performance and cost | Interleave paired control and candidate runs in the same window. Hold cache state, load, provider and quality comparable; include retries, tail latency and cost per completed task. | A quieter provider can beat yesterday's baseline. With too few samples for a tail estimate, show the observations instead. |
| Functional behavior | Run the repo's `verify` on changed paths and adjacent healthy controls. Compare final state and forbidden effects. | A correct screenshot or response can conceal a broken interaction or a duplicate write. |

## Prepare for another session

Inspect the target and the work in flight read-only. Recommend the sample, references, environment, threshold, budget and stopping rule. Resolve the meaningful choices, including judges and consensus for qualitative work; the maintainer names the models of a multi-model council, and any paid model call waits for their yes. Give one paste-ready pt-BR prompt (`god-mode`) with those decisions, local paths, privacy limits, method and publication limits. Stop at the handoff.

## Run here

Measure the untouched original as Round 0. Preserve candidate revisions and freeze the conditions, the rubric and an unseen confirmation set. Use synthetic cases; real data only with authorization, kept out of the repositories. Fix objective failures before spending a judge round. Use the [blind judge protocol](references/blind-judge.md) for subjective claims; a browser or a timer can settle the others.

Change one plausible cause at a time. Compare against the incumbent, inspect losses and keep the better candidate. If noise could explain the difference, repeat matched pairs or call it inconclusive. Stop at the target, at the budget, or when further rounds stop teaching you anything.

Check the finalist on the reserved set. If those results guide another edit, reserve new cases. Finish repo verification and close the sessions and servers you started. Report the practical difference, evidence by round and by judge where used, regressions and uncertainty, in pt-BR. For delivery, the PR carries no private reference or personal data and follows the chain's review and sign-off. A request to experiment alone stops at the results.
