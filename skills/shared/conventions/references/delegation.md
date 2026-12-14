# Delegation

Read before starting an agent. The working contract points here.

What could a second context find or do that justifies briefing it and checking its work? If unclear, start yourself. A fresh agent knows only your brief and returns only a summary, so it costs more than it looks. A skill can supply expertise, and a script can extract records, run checks in parallel or wait for CI without another agent.

- **Time.** Run independent work alongside yours when it shortens delivery. Keep steps together when they need the same evolving decisions or would compete for the same files.
- **Focus.** Offload large, noisy inputs (a broad search, long logs, a QA round) when a compact result keeps what matters. Work you finish faster than you can brief and check (about five tool calls), or whose next step depends on what you just learned, stays with you.
- **Exploration.** Split hypotheses when different findings could change the decision; give each investigator a whole question it can test.
- **Verification.** The author cannot judge its own work. The plan review, the QA round and the PR review go to an agent that built none of it, with a blind brief: the outcome and its acceptance criteria, the scope, the plan or the diff, without your results or verdict. A PR review brief may say where the risk is; what blocks is `pr-review`'s to say.

Brief every agent as a peer with no memory: what the person wants and why, what is known or ruled out, the files to read (instruction files among them), what it may write to, and the shape of the answer (findings, evidence, what it did not check). Give each agent its own files and keep to the limits of the machine. Split work by the context each part needs, not by specialty. Treat early estimates as hypotheses: expand what works, stop what does not, reuse an agent that holds useful context unless independence matters.

Keep working while agents run, without redoing their work, and call nothing done before each one has reported. A report is evidence to check: you integrate, verify and answer for the result.

## Model and effort

Choose by the judgment the work still needs and how easily a mistake would surface. A judge you dispatch (a review, an audit, a QA verdict, a diagnosis) runs on the same class of model as yours. A smaller or faster model fits work whose result you can check cheaply, from a search to a well-specified slice of a build. When a delegate falls short, first give it a check it can run, then raise its effort, and change the model only when the task needs a capability the current one lacks. Use an agent of another vendor (`council`) for a second opinion on a decision costly to get wrong, or for a capability your models lack.
