---
name: to-questionnaire
description: Draft questions for someone outside this conversation whose decision or evidence the work needs.
---

Adapted from mattpocock/skills@4ae2317 `skills/productivity/to-questionnaire/` (MIT, licence in `skills/LICENSE-mattpocock-skills` of this repository). Adaptations: the agent reaches it on its own; the document is in pt-BR and ready to forward; the answer is recorded in the issue.

Use this when a person who is not in the conversation holds a decision or evidence the work depends on: the maintainer when someone else is talking to you, a user, a contributor. Check what is already known first: a fact you can look up is not a question. Ask the person here about the recipient or the purpose only when the answer would change the questions.

Draft the message in pt-BR, in a code block in your reply, ready to forward. Give enough background to answer without this conversation. A single choice fits in a few lines. With several, put the most consequential first, because the recipient may only have time for that one; one idea per question.

- **For a decision**, explain what each alternative changes and recommend one, with the reason. Make disagreement easy.
- **For a fact or a user's experience**, ask neutrally. Suggesting the answer can hide the very evidence the work needs. "Não sei" is a useful answer: say so.

A longer one can follow this shape:

```
# <título>

**Para quê:** a decisão que depende destas respostas.

## Contexto
Um parágrafo para quem não acompanhou a conversa.

## Perguntas
1. <pergunta> — Recomendação: <a resposta que você daria e por quê> (só nas decisões)

## Faltou alguma coisa?
```

The draft stays in your reply: sending it is the person's call, unless they authorized it. While the answer is pending, the work that waits on it is an open issue with the `decisão` label. When it arrives, record it in the issue that owns the work with the person's words, the date and their reasoning, and resume within the original GO.
