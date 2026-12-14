---
name: planning
description: Plan after a GO ("pode fazer", "fechado"), before the first line of code, or resume work whose plan is missing or no longer matches the code.
---

# Planning

Ideas adapted from mattpocock/skills@4ae2317 `to-spec` and `to-tickets` and from addyosmani/agent-skills@301b02b `planning-and-task-breakdown` (both MIT; licences in `skills/` of this repository).

The person decides what is worth building. The plan is their guarantee that someone thought through how: they cannot check the code, so they check the plan. The agents that build it start with no memory of the conversation, so what they need is in the issues or it does not exist.

**The plan is done when it passes the cold start**: an agent given one card and the repo, and nothing else, could build it; and the person given the summary could say what they will be able to do after each card. Keep it as small as that needs.

| Class             | The plan is                                                                                                                       |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Hotfix            | one bug issue in the repo it changes: what happens, what should happen, how to reproduce, and the cause once shown (`diagnosing-bugs`) |
| Small improvement | one issue in the repo it changes that passes the cold start ([references/card.md](references/card.md))                            |
| Epic              | a milestone with the PRD, one card per slice and the QA script ([references/epic.md](references/epic.md))                          |

A Small improvement that grows a second card or a second repo while you plan it is an Epic: say so to the person before going on, because the path and the proof change.

## What could change the plan?

Start with the outcome in the person's words, and tell decisions from assumptions. When the request admits different readings, explain the difference through a concrete case: does "avisar quando a meta atrasar" still hold when the person pauses the contributions on purpose?

Test the assumption that would change the plan most, with the cheapest check that could disprove it: the current code, its history, real usage. A mock tests our handling of a provider's reply, not whether the provider sends it. When evidence is missing, say what depends on it. Before settling a schema or migration, read `data-access`.

When plausible alternatives would change the outcome or the cost, compare them, a simpler one included. Run an experiment for feasibility, offer a `prototype` when seeing the flow would settle a preference, and go back to `grilling` for a product choice that is the person's: an open product decision stops the plan.

## Work backwards from proof

Before choosing steps, write what someone could do or observe to tell the problem is solved, and what must still work. Pick a check where a mistake would show: a longer message limit means the person can send the full text and get an answer, not just paste it into the field.

When the work needs splitting, use the fewest slices someone can check on their own, each cut by outcome across the layers it needs. Every extra slice is one more boundary where work waits and context is lost. Name what blocks **building** a slice apart from what blocks **releasing** it: a stable API contract lets the web card be built and tested locally while its release waits for the API to serve in production.

## What the record keeps

The problem, the agreed outcome, what stays out, the modules involved, the evidence, the checks and the dependencies; each decision with the person's words, the date and the reason. Explain the plan in plain pt-BR through what changes for the person. The GO already given covers the build: ask again only when planning changed what was accepted (it grew, got riskier, or does something different). The technical how is yours.

## Keeping the plan true

- A deviation found while building goes on the card as a comment, with the reason, before the code that deviates. Pick the conservative option, write it down, keep going.
- When the code and the plan disagree about **what** was decided, the plan is right and the code is the defect. About **how**, the code is right and the card is updated. When evidence contradicts the design, revisit the approach instead of working around it.
- A new decision of the person goes into the issue that owns it (the PRD in an Epic), with their words and the date. When it replaces an earlier one, say which, and keep the original scope: a later remark about one screen does not undo a product-wide decision.

To resume, read the issue (in an Epic, the PRD, the cards and their comments) and reconcile them with the branches, the merged revisions and what production does: an open PR can carry a superseded plan, and a closed card can still wait for a job to run. Tell built, merged, serving and observed apart where that changes the next step. Rebuilding the plan from the commits loses every decision. Leave the next unblocked action, the check that settles it and any sign-off still pending.
