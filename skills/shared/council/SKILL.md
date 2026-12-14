---
name: council
description: Run a council or cross-vendor second opinion, where several models judge the same decision blind and the caller synthesizes.
---

# Council

Start alone. A council pays for itself only when model diversity can change the answer: (1) the person asks for a `council`, `conselho` or another vendor's opinion, or (2) a decision costly to get wrong, where the contract allows an agent of another vendor for a second opinion. A PR review is still one read by `pr-review`; a council's opinion is not a posted review and does not count as one.

## Running a council

1. **Roster.** Use the exact models and efforts the maintainer named. Without a name, ask, and never silently swap in an unavailable model. Use the CLIs already signed in on the machine; a new paid service or key is new spending, which waits for the maintainer. You are the coordinator and the final synthesizer.
2. **Neutral blind brief.** Write one brief to a private temporary folder: the concrete decision, the constraints, the artifacts and how to check them, without your proposed verdict. Ask for the decisive evidence, the uncertainty and what was not tested. Give each reviewer a private copy of what it needs; the original work stays read-only, and checks run only on disposable copies.
3. **Dispatch in parallel, one round.** Start each reviewer in the background with a one-line prompt that points to the brief, saving its answer to a file, then wait for each process to end; never poll in a loop. For example:
   - Antigravity: `agy -p "Leia <dir>/brief.md e responda" --model gemini-4-neon-high --mode plan --add-dir <dir> > <dir>/gemini.md`
   - Codex: `codex exec -s read-only -m <model> -c model_reasoning_effort=high -C <dir> --skip-git-repo-check -o <dir>/codex.md "Leia brief.md e responda"`
   - Claude: a subagent or `claude -p --model <model>` in a fresh context.

   Flags change between versions: check `<cli> --help` before the first run. If the machine runs Herdr, [the Herdr notes](references/herdr.md) cover panes and cleanup.
4. **Round 2 only on a real conflict.** Cross-examine only when round 1 left a high-stakes factual or architectural contradiction, or the maintainer asked for two rounds.
5. **Verify, clean up, synthesize.** Check each claim against the code or the data as reports arrive. Stop every process and close every pane you opened. Deliver the synthesis in the chat, in plain pt-BR: consensus, tensions resolved with evidence, a concrete recommendation and the decisions that are the maintainer's. A decision that outlives the conversation goes to its issue on GitHub, never only to a temporary file.

Keep within the machine's limit of concurrent agents, which other sessions share.
