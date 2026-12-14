---
name: god-mode
description: Draft a task prompt or brief for another session or agent, including explicit god-mode requests.
---

# God mode

Write the prompt in the person's language, ready to paste into a fresh session. Leave the investigation or implementation to that session. Doing it here spends the effort twice and can turn a hypothesis into a conclusion the next agent inherits.

## Calibrate the ask

Preserve the person's goal, decisions and limits. Use the conversation and check names, paths or available tools when needed. Ask only about choices that would materially change the prompt.

If a more ambitious request could change the result, show what it would achieve, what would prove it and the extra cost to run or judge it. Recommend a scope and let the person choose. Keep a small request small. Consider whichever of these helps.

- **Goal.** What decision does the deliverable serve? A monthly report might exist to catch a goal slipping early enough to change the next contribution. Keep the report when the report itself matters.
- **Depth.** What evidence would distinguish competing explanations? Prefer raw observations and independent checks when the receiving session can reach them.
- **Range.** Borrow a useful method from another field. For instance, ask for the strongest evidence against a plan before committing to it.

## Deliver the prompt

Address the receiving agent directly. State the outcome, why it matters, the scope of authority and how to tell when the work is done. Include facts the next session could not recover, such as a rejected direction or a decision still reserved for the maintainer. Leave room to choose the method as evidence changes.

For a request to diagnose a projection that misses, a prompt might read as follows.

```text
Descubra por que a projeção de "seu dinheiro te sustenta" erra para quem aporta todo mês. Use só o que já era conhecido na data de cada projeção, para que o resultado real não contamine a análise. Mostre quanto cada causa explica e onde ainda falta evidência. Encerre no diagnóstico.
```

Return the prompt in one code block. Outside it, flag only assumptions the person should confirm.
