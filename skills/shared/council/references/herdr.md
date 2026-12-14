# Running reviewers in Herdr

Read this only when the machine runs Herdr (`which herdr`). `herdr --skill` has the exact syntax for the installed version.

For a reviewer, separate inspection from execution: give it a private copy of the artifacts and a disposable place to run checks. A builder's flags can grant more access than a reviewer needs.

## Launcher flags (check `<cli> --help`)

- **Codex (`--kind codex`):** `-m <model> -c model_reasoning_effort=<effort> --add-dir <dir>`, with `-a never -s read-only` for a reviewer.
- **Claude (`--kind claude`):** `--model <model> --effort <effort> --permission-mode plan --add-dir <dir>` for a reviewer.
- **Antigravity (`--kind agy`):** `--model gemini-4-neon-high --mode plan --add-dir <dir>` for a reviewer.

## Panes, waiting and cleanup

- **Inside Herdr (`HERDR_ENV=1`):** open a sibling pane with `herdr pane split --current --direction right --cwd "$PWD" --no-focus`, start the helper named by its role (`council-<short>`), and close the panes you opened (`herdr pane close <id>`).
- **Outside Herdr**, only when the person allows it: target `herdr --session <session>`, open an isolated `--no-focus` tab, start in its root pane and close only that tab when done. Never touch panes or tabs that were already there.
- **No polling loops:** one background `herdr agent prompt <name> "<one line>" --wait --timeout <ms>` per helper. A multi-line prompt can stall a TUI's submit, so send one line that points to the brief file. On `agent_not_ready`, `blocked` or a timeout, inspect `herdr agent get <name>` and `herdr agent read <name> --source visible` before retrying.
- Read the finished answer with `herdr agent read <name> --source recent-unwrapped --lines 120`, or from the file the helper wrote.
