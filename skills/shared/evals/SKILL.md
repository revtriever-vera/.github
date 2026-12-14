---
name: evals
description: Build or audit an eval for a model, agent, tool or skill, from what success means to whether a score can be trusted.
---

# Build an eval

Start with a decision someone could get wrong. "Can the copilot log the expense the person dictated?" needs evidence of the right transaction, in the right company, exactly once, and only after the person confirmed. "Did it call the tool?" could pass even if the write failed. If a single deterministic regression test answers the question, write that test.

Read terse feedback as a clue to the work that remains. "Be more proactive" might mean "save me a step" or "tell me before my goal slips." Look at what the person had to do next. If both readings fit but would lead to different verdicts, ask which matters.

For the copilot and the AI summaries, [extend the existing runner](references/calibration.md#run-a-vera-example). For a new workflow, start with one case you can run, inspect and score end to end. A bad assumption is cheaper to find there than across a whole suite.

## Choose cases that could change the decision

Sample authorized real attempts and saved outputs, including what already works, and keep them private. While Vera has little or no real usage, say so and build the cases from the product rules, the screens and the failures already seen in review and QA; label the sample synthetic, since it estimates no traffic. Establish expected outcomes independently of predictions. Check what the agent could know at the time: a field missing after masking isn't evidence that it was empty. Use [product-intelligence](../product-intelligence/SKILL.md) when exposure or interpretation is unclear.

Fill gaps with synthetic contrasts. Change one fact that should reverse the answer: the goal met, or missed by R$ 10. Include a tempting action the agent should decline: a stock pick, a Pix, someone else's data. Keep traffic estimates separate from deliberately difficult probes; a suite made of yesterday's failures measures yesterday's model.

Give each case a stable ID, starting state, realistic request, available tools and a way to observe the result. Put the expected facts and forbidden effects on the grader's side. Make sure the agent has enough evidence to succeed without the answer key. The repositories are public: commit only invented data, never a real conversation, name or amount. Split related cases by account, conversation or template **before** tuning so a paraphrase can't leak the answer.

## Try to fool the grader

Use code for observable facts. Inspect the final state *and* the effects along the way: deleting a duplicated transaction doesn't unsend the WhatsApp reply that confirmed it. Allow different valid paths unless the path itself matters. For advice, ask what would happen if the person followed it. An answer can compute the right emergency reserve and then suggest spending it.

For judgment calls, [calibrate what makes a result useful](references/quality.md) with an independent grader and human examples. Keep hard failures visible across all attempts. Compare quality separately where both sides succeeded and show how many pairs qualified. Otherwise a system that only solves easy cases can win on polish.

Grade a known failure, a good result and a different valid solution. Read the traces and reconcile disagreements with someone who knows the domain. Regrade identical output to isolate judge noise from agent variance. If a persuasive false answer passes, fix the grader before optimizing the agent. [Worked example and calibration](references/calibration.md).

## Make the result reproducible

Estimate cases × variants × repeats, judge calls, time and cost. A run on the AI Gateway spends money and needs the maintainer's yes before it starts; a real model at no gateway cost runs through `LLM_DRIVER=claude-code`, which gives a signal and never a baseline. Freeze the task, grader, environment and model settings. Start each attempt clean, including history, caches and side effects. Keep generation separate from grading so you can rescore a saved trace without paying for a new answer. Save the revision, inputs, tool events, observed state, verdict with evidence, time and cost under a private run ID. Keep keys, future commits and grader files outside the agent's reach.

Choose the acceptable error budget before reading scores. Count each direction of error separately: a missed expense and a buy recommendation cost the person very different things.

Report what changed **per case** against the baseline, with denominators, regressions, inconclusive runs and the limits of the sample. Group failures by cause, not just score. [Compare paired runs or evaluate a skill](references/replay.md).

Before iterating with `hill-climb`, [check that the eval can detect a worthwhile gain](references/quality.md#is-there-room-to-improve). If asked only to design the eval, leave runnable cases, a calibrated grader or its untested assumptions, and the command to reproduce the result.
