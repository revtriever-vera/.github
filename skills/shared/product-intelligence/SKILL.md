---
name: product-intelligence
description: Investigate a product bet, surprising user behavior or a metric that could point to the wrong fix.
---

# Product intelligence

What would the person still have to do by hand if we shipped exactly what was asked for? Use the answer to form a hypothesis, not to put words in their mouth. Measure it against Vera's north, a financial assistant in the pocket for investments and personal finance, natural and easy, with the first "aha" in a few minutes, and against the recorded decisions (`docs/decisoes.md` in `revtriever-vera/vera`, issues and PRDs). Argue from evidence, even when it cuts against the proposed solution, and respect a settled call.

## When usage can't answer

Vera may still have little or no real usage. Check before relying on it: production logs (`observability`), read-only queries and the front's analytics, which stay off where no key is set. A lookup that finds nothing proves nothing; the event may not exist yet. When usage can't settle the question, say so and reason from what can: a walk through the flow as a new person on the local stack, the recorded decisions, how comparable products solve the same job, and the cheapest test that would produce the missing evidence (an event to add, a prototype in front of the maintainer, a QA case). Label that recommendation as reasoning, not observation.

## How a plausible story goes wrong

Choose the evidence that could reverse your recommendation.

**The person never had the opportunity.** Establish who was eligible, exposed and able to act: the plan (Free or Premium), the role (Dono, Editor, Leitura), consent to the AI, the modules the account turned on. Compare with someone who succeeded under similar conditions. Separate real accounts from internal and test ones, people from accounts, and adoption from repeat use. Look at typical and heavy accounts separately so one busy account doesn't speak for everyone. Check the event's definition against a real trace or a read-only state change before trusting a chart.

**We're fixing a path they didn't take.** Follow one attempt from entry point to outcome. Identify the version, plan, role, channel (app or WhatsApp) and the worker that actually handled it *at that time*. A failure in the WhatsApp reply tells little about the copilot in the app. Decide whether the right move is discovery, reach or a change to the shared action: a button in one channel can hide a capability missing from the other.

**The metric rewards the wrong thing.** A copilot answer with no tool call can be exactly right, as for a help question. A high share of automatically categorized expenses can hide confident wrong categories the person fixes by hand. Look for the opposite error too: a goal notice sent with confidence on stale prices. If the next event is unobserved, name the missing evidence rather than converting silence into failure.

**Our model of the work is too tidy.** Find an account that breaks the assumption: two people sharing one account, investments at a US broker in dollars, income that changes every month, a card paid from another bank. Trace the human constraint behind the exception. Look for a product in another field that solved the same problem, and say which constraint is shared and which difference would make the analogy misleading. Prefer removing a step over adding a setting to handle it.

Use authorized read-only sources and keep personal examples out of the repositories, which are public. Give a recommendation in pt-BR with the strongest counterexample, who gains or loses, and the cheapest observation that would change your mind. Separate observed facts, inference and the decision, which is the maintainer's. If the evidence is thin, propose the discriminating test instead of inventing certainty. The investigation stops there.
