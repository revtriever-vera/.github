---
name: qa-run
description: Run a milestone's QA script on the local machine and report the round on the QA issue, when a milestone is finished or the person asks for the QA round ("rodar QA").
argument-hint: "[QA issue or milestone]"
effort: high
---

# QA run

You execute a script somebody else wrote, against code you did not write, by the epic's GO or the person's request. A round is worth what its honesty is worth: one that says "22 ✓" because the agent nudged the seed, retried until it worked and called an ambiguous screen a pass is worse than none, because the milestone ships believing it was validated.

- **Run what is written.** Do not invent cases, and do not skip one because a unit test seems to cover it. A wrong or incomplete script goes in the report; you still run what is there. With no QA issue, stop and say so: a round against cases you wrote proves you agree with yourself.
- **Report, do not fix.** A tester with a stake in the result stops being a tester. A diagnosis you reach belongs in the bug you open, not in a commit.
- **Local, sandbox and test accounts only**, with any outbound-send guard of dev left on. A round that touches production, messages a real person or writes into a real provider account is an incident.

## 1. Load the script

The epic's issues live in `revtriever-vera/vera`, grouped by a milestone titled with the epic's name:

```
gh issue list -R revtriever-vera/vera --milestone "<milestone>" --state all --limit 100 --json number,title,labels,body
```

The script is the issue titled `QA · <épico>…`; read it whole (setup, external preconditions, cases, what is out of the script). Read the PRD (the issue titled `… (épico)`) too: the cases use domain words, and the PRD is where they mean something.

## 2. Bring the environment up

The script's "Preparo do ambiente" is authoritative. What it does not repeat, because it holds for every round and has cost real hours:

- **A fresh worktree per repo** on the integrated `milestone/<slug>` revision, never a switch of the main clone. A worktree has no `node_modules` and no `.env`. Most epics span both repos: bring up `vera-api` and `vera-fe`, and point the front at the local API.
- **Change the port and `BULL_PREFIX` when you copy the `.env`.** Two apps on one port fail like a broken feature. Redis is one local cluster shared by every worktree, and `npm run tick` follows the prefix too: with the default one, another session's app consumes the jobs your round produces and every queue case fails for a reason outside the milestone.
- **Postgres is shared.** A migration from another branch blocks `migrate:latest`: say so and stop; never delete anyone's migration to get moving.
- **Check every external precondition before the first case**, with the check the script gives. One that is not met turns its cases into `⊘` now, at the start, not halfway through when it looks like a bug.

## 3. Walk the cases

In order, one at a time, announcing each and its outcome as you go, so the person watching can stop you.

- **Screens:** drive the browser through its skill, in a tab of your own; never click something that raises a browser dialog, it freezes the extension.
- **Behind the screen:** `npm run tick -- <name>` fires a scheduled step instead of waiting for it; Mailpit (`localhost:8027`, with a REST API) shows the email that went out; the structured log ties a run together by `requestId`; the database, read-only, shows the resulting state.
- **Evidence for every case, pass or fail:** a DOM check or screenshot, the log line with its `requestId`, the Mailpit message, the query result, without secrets or personal data. A pass with no evidence is an opinion.
- **Judge against what is written.** If the case says `R$ 1.240,00` and the screen says `R$ 1.240`, that is a finding.

Four outcomes, never two:

- `✓` the expected result, observed.
- `✗` a mismatch, including a pass only on the second attempt: flakiness is a finding, so record both attempts.
- `⊘` a missing precondition, named (a sandbox credential, a test account). Neither a pass nor a bug: collapsing it into either is the most common way a round lies.
- `não verificado` skipped or only partly exercised: say what is still unproved and why.

## 4. Report

One comment per round on the QA issue, in pt-BR:

- First line: `Rodada DD/MM — X ✓ · Y ✗ · Z ⊘ · N não verificados`, with the branches and commits you ran, so the round ties to a state of the code. A rerun keeps its evidence tied to the revisions it tested.
- A table: case, outcome, one line. Then, per `✗` and `⊘`, what you did, expected and saw, the evidence or the missing precondition.
- Which gaps affect the release, and which only the activation of a feature that stays off, so whoever ships the Epic can decide.
- Last, what the script itself is missing: ambiguous cases, a step that no longer matches the interface, behavior that works and no case covers. This is the only place for cases nobody wrote.

Per `✗`, one bug issue in the same milestone (label `bug`, the bug template's fields: what happens, what should happen, the case's steps as the repro, the `requestId`, environment `local`, severity, impact), linked to the QA issue and the card the behavior came from. Cases exposing the same defect share one bug. A `⊘` never opens a bug: a board full of them teaches everyone to ignore the label.
