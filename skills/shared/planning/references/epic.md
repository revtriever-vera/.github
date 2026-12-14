# Planning an Epic

A `milestone/<slug>` branch keeps intermediate states that cannot ship apart off `main`. A shared branch does not make the deploys of `vera-api` and `vera-fe` atomic: plan a safe transition for every combination that can serve traffic.

## Where it lives

- **The issues live in `revtriever-vera/vera`**, grouped by a GitHub milestone titled with the epic's name ("Gastos sem esforço"). The branch is `milestone/<slug>` in each code repo it touches (`milestone/gastos-sem-esforco`).
- The PRD is the issue titled `<Épico> (épico)`; each card is `<Épico> · API: …` or `<Épico> · Web: …`; the QA script is `QA · <Épico>, roteiro de entrega`. A card only the maintainer can do carries `[DONO]` in the title and the `dono` label. Area labels (`gastos`, `patrimonio`, `plataforma`…) go on every issue.
- PRs in the code repos cite them in full (`revtriever-vera/vera#451`), and the milestone PR into `main` names the PRD and the QA issue in its body: that is how the review finds the decisions. A review that cannot find the PRD reviews without them.

## Steps

1. **Settle what was decided.** From the conversation, write the problem, the solution in the user's terms, each decision with the person's words and the date, and what stays out. Done when every sentence of the accepted proposal is in one of those four lists.
2. **Read the ground.** Find where this lives today, the seams where it can be tested (an existing one, as high as possible), the prior art and the skills that govern each part. Work that touches a Stop or needs the maintainer's sign-off gets a card of its own, so the wait holds one card and not the Epic.
3. **Slice into cards** by what a person can check, not by what fits an agent's context ([card.md](card.md)). Give each card its blocking edges and put the biggest unknown first. Done when every decision lands in a card or in "fora do escopo", no card is blocked from outside the plan, and at least one card has no blocker.
4. **Write the QA script now.** Written before the code it records what was promised; written after, what was built. Each case proves one acceptance criterion a person can observe, with the starting state, the steps, the expected result and any precondition outside the machine (a Pluggy sandbox credential, a test phone number); each card names the cases it makes pass. Say which proofs are needed before the release and which only before turning a feature on.
5. **Have the plan reviewed** by a fresh agent with the brief in [plan-review.md](plan-review.md). Fix what it shows, and record in the PRD what it found and what you did with each finding.
6. **Publish** the issues in dependency order, so each blocking edge cites a real issue number.
7. **Show the plan to the person**, in pt-BR: one line per card, in order, saying what they will be able to see or do after it, and what waits on whom.

Then build the frontier: any card whose blockers are merged.

## Build and close

- Each card is a PR into `milestone/<slug>`, proved by the Done table in `conventions/references/delivery.md`.
- When every card has merged: pull `main` into the milestone in each repo, and run the QA round by an agent that built none of it (`qa-run`).
- For each failure or gap, name what it puts at risk. A release blocker is fixed by a bug PR against the milestone and its cases rerun. A check that only matters when a feature is turned on can wait only while the feature stays off and the off path is proven safe; track it with the next check and with who accepted the risk. A deferred case is not a pass.
- Open `milestone/<slug>` → `main` per repo, API first, and follow the contract through review, sign-off, merge and `prod-check`. Then close the cards, the PRD, the QA issue and the milestone by hand: a card PR merges into the milestone branch, so no closing keyword fires.

## Gotchas

- **The API deploys before the web app, and they deploy apart.** A screen that needs a new field gets an API card first and must still work against the API in production. If the web app ships first, the screen calls what production does not have yet, and it breaks for every user.
- **A migration that deletes or transforms existing data is its own card**: expand first, contract later, and it waits for the maintainer.
- **A card names the module and the behavior, never a file path or a snippet.** Paths go stale before the card is built. The exception is a prototype snippet that encodes a decision more exactly than prose.
- **"Como combinamos" in a card is a hole.** The agent that builds it was not there: write what was agreed.
