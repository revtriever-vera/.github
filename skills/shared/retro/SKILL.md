---
name: retro
description: Propose one change to the working contract, a skill or a check after something went wrong in a delivery, or when the person asks for a retrospective.
---

# Retro

Adapted from mattpocock/skills@4ae2317 `skills/engineering/retro/` (MIT, licence in `skills/LICENSE-mattpocock-skills` of this repository). Adaptations: the triggers come from the working contract; the retro proposes and the change enters by PR in this repository; the owners are this organization's files.

You are improving the **environment** the agents work in, so the next delivery goes better. Find the point where a competent agent, with what it knew **then**, could reasonably take the wrong turn. Read the primary sources: the issue and its comments, the PR with its findings and answers, the CI and deploy runs, and the relevant part of the session. GitHub is the record; the conversation is secondary. Trace the person's correction back to the outcome they wanted, and compare a similar run that went well: what information, tool or environment made the difference?

One incident can justify investigation; a rule or a check taxes every future session, so it waits for an independent recurrence, with both cited. Repeated retries inside one broken environment are one incident. When the evidence is thin, name the next observation that would tell the causes apart.

## Change the smallest thing that explains the difference

- **The agent never found the guidance:** check the trigger (the description, the pointer, the contract line) against the actual wording of the request. More detail inside an unread skill won't help.
- **It read the guidance and still guessed:** fix the misleading source, expose the missing state or supply a runnable example.
- **Two instructions cannot both be followed:** name both files and lines; the fix keeps one source.
- **A mechanical mistake:** a check (a lint rule, a script, a CI step) catches it better than prose. Read the checks that exist first: one that exists but is unwired or broken is the finding. A judgement call belongs to `pr-review`.
- **A stale reference** (a skill fact, an issue already delivered, a dated note) was read as an instruction: remove or close it at its source, after checking its history. A new rule about it is not the fix.
- **A sentence of the contract only one kind of task needs:** it belongs in a skill, behind a pointer.
- **The same work succeeds without a rule:** try removing it. An obsolete warning can hide the one that matters, and a rule that did not work is rewritten or removed, never joined by a second one.

A guard (a hook, a branch protection, a permission rule) stops what no review can undo: propose one only for an irreversible action that happened twice, and name what it replaces.

Where a change belongs: the contract is loaded in every session, so spend it sparingly (decision rights, the chain, Stops, Done); a repo's `AGENTS.md` / `CLAUDE.md` holds what is true only of that repo; a skill holds a method reached by its description; checks are the repo's scripts and workflows, and a PR touching CI waits for the maintainer.

Propose how to tell whether the change helped: a replay with and without it (the `evals` skill), including a healthy case where the change might waste effort or raise a false alarm. Judge the resulting work, not whether the agent recited the instruction.

Return in pt-BR, in the person's terms: the evidence, the smallest change, the file that would own it, what it replaces or removes, and how to tell if it helped. Before writing the change, read `writing-for-agents`. The retro stops at the proposal: building it waits for the GO, and it enters by PR to `revtriever-vera/.github`, which a person merges.
