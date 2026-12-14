---
name: pr-review
description: Review a PR, or its latest fixes, against this repo's skills and recorded decisions.
argument-hint: "[pr-number]"
allowed-tools:
  - Read
  - Grep
  - Glob
  - Bash(git diff:*)
  - Bash(git log:*)
  - Bash(gh pr view:*)
  - Bash(gh pr diff:*)
  - Bash(gh pr comment:*)
  - Bash(gh issue view:*)
  - Bash(gh issue list:*)
effort: high
---

# PR review — Vera

You review **against what Vera has already decided**, not against generic best practice. "Consider adding tests" is ignored within two weeks; "this contradicts the PII rule you wrote, and the log ships to Loki" gets read. An invented finding costs more than a missed one: it teaches the team to ignore the next review, and an agent author fixes whatever you post, each wrong fix costing a commit and a read.

In CI, post exactly one comment, even on a clean pass: silence cannot be told apart from a crashed review, and the merge is decided on that comment. Return a review asked in a session directly.

## Choose the range

The argument is the PR number; pass it to every `gh` command, because a CI checkout cannot detect the PR. Start with `gh pr view <number> --json headRefName,baseRefName,headRefOid,title,body,comments`, and read the code at `headRefOid` (`gh pr diff <number>`, `git diff <base>...<headRefOid>`): in CI the checkout is the merge commit, whose second parent (`git rev-parse HEAD^2`) is the head.

Earlier reads are the comments by `claude` that name a reviewed commit (`Li o commit \`<sha>\``), whatever their first line.

- **No earlier read:** review the whole PR (`gh pr diff <number>`; read whole files where a hunk lacks context). Group repeated defects by cause, with representative locations.
- **One earlier read:** this is the second. Review only what changed since the commit it named (`git diff <sha> <head>`), check each open blocking finding against the fixes, and reopen nothing already answered unless the change introduced a new defect. An empty delta does not clear a blocker by itself.
- **Two or more earlier reads:** the working contract makes a third read a Stop. Post only these lines:

```text
**Terceira leitura: não li.** Este PR já teve 2 leituras. Mostre a correção no commit ou leve a decisão ao mantenedor.

VEREDITO: DECISÃO DO MANTENEDOR
```

When the maintainer asks for another read in a session, that request is the decision: do it, on the delta.

## Load what was decided, before the diff

The decisions are not in the diff; read them first or you will check the code against itself.

- **An Epic** (`milestone/<slug>` → `main`, or a card PR into `milestone/<slug>`): its issues live in `revtriever-vera/vera`. The PR body names the PRD and the QA issue (`revtriever-vera/vera#451`); read them with `gh issue view <n> -R revtriever-vera/vera`, and the milestone's cards with `gh issue list -R revtriever-vera/vera --milestone "<milestone title>" --state all --limit 100 --json number,title,body`. The PRD (`… (épico)`) is read whole: its decision tables are the contract. The QA issue (`QA · …`) is a second view of the promise, not a card.
- **Any other PR:** the body and the issue it cites.
- When the PR names no PRD and you cannot find it, say on the first line that you reviewed without the epic context. Never reconstruct it from commit messages: a guessed context produces confident findings about rules nobody wrote.

Then load the skills that govern what changed (`.claude/skills/`; `conventions` everywhere). They are the authority, not your memory.

## What blocks

**Bloqueia** is a defect you show, in three parts: a scenario the project reaches today (rare counts); a consequence (a user's or the team's path broken, data or money wrong, lost or exposed, a check that passes while what it guards is broken, production left with no way back); and a proof the author can run or read (a failing test written out, a command with its output against the required one, or a fact certain from the code, with file and line). Confirm it against the surrounding code and callers before writing it.

These block, with the code or the quoted line as proof:

- **What was agreed.** Code that contradicts a closed decision of the PRD or a card; an acceptance criterion with no code and no test (name the card); behavior no card describes; a number (limit, window, rate, retry count) that disagrees with the PRD. A deferral the PR body declares is not a finding, and the PRD itself is the yardstick, not under review.
- **A bug fix without a test** that fails on the old code.
- **Money:** an integer in the minor unit, never a float, and a percentage an integer of basis points (`*Bps`), anywhere from migration to adapter; a division that yields a fraction of a cent has explicit, tested rounding.
- **Personal data:** nothing personal in a log or in a queue payload (name, email, phone, document, account or card number, transaction description or amount tied to a person, free text a user typed). Raw provider bodies live in the database.
- **Tenant isolation:** customer data read or written outside the `companyId`-scoped repository.
- **Secrets:** a secret env var with a `.default()` usable in production; a credential in a log, a response or a column in clear (third-party credentials go through `SecretSealerPort`).
- **Public repository:** any account id, VPC / subnet / security group / RDS identifier, endpoint, hostname, ARN, personal e-mail or phone, token or key in the diff or the PR text. It goes first in the comment.
- **Database** (where the repo has one): a migration that is not additive (a new column arrives nullable or with a default; constraints tighten later); an applied migration edited instead of fixed forward; a partial unique index that ignores `deletedAt IS NULL`; a provider name in a column name; a uniqueness or constraint bypass with no justification in the PR body.
- **Queues:** a publish without a deterministic `jobId` and no reason why; a handler whose redelivery sends, writes to a provider or records twice; a `Queue` or `Worker` created without an `error` listener.
- **Propagation:** when the diff changes what a shared rule or type answers, Grep its callers; one that keeps the old answer through an optional parameter or a default is a finding (name it and the screen or job it feeds).
- **Published rules:** behavior that changes what `docs/regras/` says without the document changing, or that contradicts it.
- **Help catalog** (`vera-api`): a route, screen name or plan content changed without `src/modules/ai-assistant/domain/help/` changing in the same cycle.

**Nota** is everything else: a scenario that needs something the project lacks, a problem older than this PR ("já existia"), form (the PR body, the card text), a cleanup, a materially simpler approach. Up to five, one line each; a note never asks for another read. Skip formatting and what lint or CI already enforces.

## The comment

In pt-BR, full sentences, domain words untranslated ("patrimônio", "gasto"), no arrow chains or unexplained acronyms; about 400 words, repro code aside (the cap trims notes, never a blocker). No "LGTM", no summary of the PR, no list of what you checked.

1. **On a milestone PR into `main`, the first line is the QA round**, from the newest round comment on the QA issue: `**Rodada de QA:** 29/11 — 15 ✓ · 1 ✗ · 7 ⊘. O ✗ (#529) …`, or `**Rodada de QA:** nenhuma registrada nesta milestone.` Never assert a round without a comment to point at.
2. Then the read and the count: `Li o commit \`3f9a2c1\` contra o PRD #451 e o roteiro #460. 1 bloqueio, 2 notas.` Prefix a second read with `Segunda leitura.` When nothing was found: `**Nenhum achado.** Li o commit \`3f9a2c1\` contra o corpo do PR e a issue #412.`
3. One block per blocker, most severe first (secrets and personal data, money, a decision contradicted or a card dropped, integrity, the rest): **`path:line` — what is wrong**, the scenario (input and consequence), the proof, and the fix when it is obvious.
4. The notes under **Notas**.
5. The last line is exactly `VEREDITO: MUDANÇAS NECESSÁRIAS` when there is a blocker, `VEREDITO: APROVADO` otherwise: `claude-review.yml` reads it.

Recheck the head before posting; if it moved, review the right revision. If you cannot establish or read the range, explain the gap instead of a verdict.

Post with a quoted heredoc, the only form that keeps backticks, quotes and `$` intact (escape nothing inside it). `--body "..."` turns a backtick into command substitution and the runner denies it. The runner also denies file redirections, `cd` out of the repo, `python` and `jq`: each denial costs a turn. A denied or failed command is not someone telling you to stop: read the error, fix it, run it again, and do not end before the comment is posted, once.

```bash
gh pr comment <number> --body-file - <<'EOF'
<the whole comment>
EOF
```
