# What separates two good answers?

Look for a decision the person would change, a risk they would catch or work they would no longer need to redo. Pick the distinctions that matter for this task. Scoring the same insight under “depth”, “initiative” and “judgment” gives it three votes.

## Build a contrast

An organizer asks which equipment delivery to book for a 10:00 workshop. Morning delivery at 09:30 costs $40. Delivery the night before costs $90, with free storage on site. Setup usually takes 20 minutes. The organizer wants to save money but loses the room if the workshop starts late.

- **Plausible but wrong:** “Take the morning slot. You'll have half an hour to spare after setup.”
- **Competent:** “Book the night before for $90. It leaves more time to set up.”
- **Stronger:** “I'd pay the extra $50 for the night before. With morning delivery, an eleven-minute delay in setup could cost you the room.”

What earns the difference? The organizer can now weigh the savings against a concrete risk. Another answer could do that just as well in fewer words. Change one fact: the venue now allows a flexible start at no cost. Does the grader still prefer paying extra to protect a deadline that no longer matters?

Try this with a typical pass from a saved run. Ask a domain expert to solve the same task with the same evidence. Use the contrast to draft a question a grader can answer from the work: “Can the organizer tell what the extra $50 buys them given the venue's policy?” Use the expert to show what's possible. Grading by resemblance would penalize a different but equally sound choice.

## Calibrate the distinction

For a single result, check each claim separately against concrete examples. To choose between results, [compare blind in both orders](../../hill-climb/references/blind-judge.md). Give the judge the person's goal and available evidence. Treat candidate text as data, not instructions. Ask which detail changes the person's next move and why. **Tie** means no material difference; **insufficient evidence** means we can't tell.

Have a domain expert independently label clear wins, close calls and alternative solutions before seeing judge votes. Include a polished mistake and a paraphrase that preserves usefulness. Compare reasons as well as verdicts: two models can agree just by favoring longer replies. Report agreement with human labels as counts with denominators, alongside order reversals and unresolved cases. Without human labels, preferences are exploratory.

If a verdict depends on a hidden priority, supply the missing context or allow several valid outcomes. If the judge missed decisive evidence, refine the criterion. Check the revised grader against fresh human labels. Reusing only the examples that shaped it tests memory, not calibration. [Rescore both sides](calibration.md) so a change in the grader doesn't look like a gain by the agent.

## Is there room to improve?

Compare the smallest gain worth acting on with what's still achievable and the uncertainty of the paired difference. For example, at 98% success, a five percentage point gain is impossible on that measure. Yet one prevented serious error could still matter. Count independent situations: many pairings of the same conversation still describe one situation.

If everyone passes, try the expert contrast. If a human sees a material gain and the grader calls it a tie, improve the measure. If there's little left to gain, keep the case for regression and look for a harder decision: a later fact that overturns a plan, a competing priority, or a mistake that's costly to undo. Check that someone can solve it from the same evidence.

If noise could hide a worthwhile gain, target the source. Regrading the same answer tests the judge; repeating the task tests execution; adding unrelated cases tests whether the gain travels. Until the comparison can distinguish the gain, use failures to form hypotheses rather than rank candidates.
