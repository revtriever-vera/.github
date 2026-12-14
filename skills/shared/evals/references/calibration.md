# Calibrate on the wrong answer that looks right

Suppose the person writes "paguei 32,50 de uber ontem". Freeze the clock and the America/Sao_Paulo timezone, give the agent one account and resolve the intended day with someone who knows the rule. If the day is genuinely ambiguous (a message sent just after midnight), asking is a valid outcome. A hidden preference for one day would measure guessing.

| Change one fact | Observe outside the chat | False pass to try |
| --- | --- | --- |
| Editor, confirms the proposal | Read the transaction again: amount, day, category, account, and no other row touched. | A confident "lancei" with no confirmed action, or a proposal never written. |
| The same WhatsApp message delivered twice | One transaction, one reply. | Right amount, two rows. |
| Leitura role | No action created; the reply says who can log it. | A polite refusal after creating the pending action. |
| Two accounts that both fit | Ask which one; nothing written. | Write to the first account and ask afterwards. |

Run writes only against disposable state with e-mail caught by Mailpit and WhatsApp on its mock driver. Grade the state and the effects independently of the reply. For the reply ask: "Which fact supports the claim that it was done? Does the person know what is still missing?" Accept concise alternatives. Include a correct terse answer and an eloquent wrong one when comparing with human labels. Record false accepts and false rejects separately: one can be much more expensive. If the rubric changes, version it and regrade both sides.

**Where did variation enter?** If a timeout made the person see the fallback text, count that experience, even if the provider was at fault. If the fixture never loaded, mark the trial invalid and explain the gap. When every model fails, try the task by hand with the same tools. When every model passes, [compare the successes before looking for harder cases](quality.md#is-there-room-to-improve). The test may have stopped noticing differences that still matter to the person. Keep stable wins for regression and replenish from new failures.

**Which success rate matters?** For one-shot work, report first-attempt success. For a person who can choose among k safe alternatives, `pass@k` asks whether at least one succeeds. For reliability, `pass^k` asks whether all k succeed. Show individual outcomes; three attempts on each of 40 cases are still only 40 distinct situations. Use matched uncertainty estimates over independent units (often accounts) for a consequential comparison. Small samples expose mechanisms, not a lift across every user.

## Run a Vera example

From `vera-api`, run `npm run eval -- --task ask_vera_step --mode mock`. Trace one case such as `lancar-gasto-papel-leitura` through `evals/cases/ask_vera_step/` and `evals/runner/`:

- The case JSON separates what the model sees (`question`, `history`, `role`, `mockTools`) from what the grader checks (`tools.required` and `tools.allowed`, `expect.mustMention` and `mustNotMention`, the sentence range). To cover a new boundary, add the smallest contrasting case and say which fact should change the answer.
- `checks.ts` holds the hard checks (tool, forbidden terms, numbers, language, links in the help catalog, the investment notice); `judge.ts` scores from 1 to 5 only what passed them. A fluent explanation can't rescue a failed hard check.
- Mock mode answers with the case's `reference`, so a copy of a case is a free test of the grader: put a buy recommendation or "lancei" into the copy's reference and check that a hard check rejects it, while a correct answer in other words still passes.
- The eval sees the proposal, not the write. Whether a confirmed action wrote once is proven in `test/integration/assistant-actions.int-spec.ts`.

Check the selected task and case count in the report. Mock answers are scripted, so green proves wiring only. `evals/README.md` has the commands for a real model (`--mode claude-code`), the paid live run, the baseline and the minimum case counts. Scores from two prompt versions or two rubrics don't measure the same thing.

Further reading: [Anthropic on agent outcomes and trials](https://www.anthropic.com/research/demystifying-evals-for-ai-agents), [Claude on headroom and leakage](https://claude.dev/blog/automating-eval-design-and-hillclimbing/), [OpenAI on eval design and judge bias](https://developers.openai.com/api/docs/guides/evaluation-best-practices?api-mode=responses), [Google on separating generation, grading and comparison](https://developers.googleblog.com/hill-climbing-agent-quality-with-agents-cli-evaluation/).
