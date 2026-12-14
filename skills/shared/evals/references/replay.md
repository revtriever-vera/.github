# Compare the same work twice

Choose the question before changing the environment. For **discovery**, give the worker a natural request and vary only the skill description or its presence. Record whether it loaded when useful and whether it interrupted an unrelated task. For **usefulness**, supply the skill in one arm, omit it in the other, and judge the outcome and effort. A skill that fires more often may still make delivery worse.

Write the requests as synthetic reconstructions of real work (a review, a QA round, a diagnosis), each with what a pass looks like and a control to try separately, and keep that grading in a private folder on the evaluator's side. Include an unseen case from a different workflow before drawing a broader conclusion. Cases you tuned against are practice, not a blind holdout.

Use disposable environments without inherited skill mirrors, history, answer files or future fixes. Give both workers the same starting revision, tools, request, budget, model and effort. Alternate which arm runs first. For `verify`, include **both** a buggy and a healthy build in each arm, and keep a wrong alarm on the healthy build visible. Record evidence or a private trace pointer for each label. Blind the scorer to which arm produced it.

For small paired binary comparisons outside the eval runner, use the script from the root of vera-api or vera-fe:

```sh
node .claude/skills/evals/scripts/compare.mjs <<'JSON'
{
  "cases": ["bug", "healthy"], "trials": 2,
  "baseline": {"bug": ["fail", "fail"], "healthy": ["pass", "pass"]},
  "candidate": {"bug": ["pass", "invalid"], "healthy": ["pass", "fail"]}
}
JSON
```

Declare the planned cases and trial count before running. Pair the same conditions at the same array index; use `invalid` for missing evidence, not a poor result. The example has a gain, a regression, an invalid pair and a preserved success. Inspect the actual losses and rerun broken pairs. Counts describe the sample; they don't decide publication. Keep continuous measures such as cost and time beside the verdicts.
