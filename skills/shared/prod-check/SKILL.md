---
name: prod-check
description: Verify a merged commit in production or check live service health ("subiu?", "tem erro em produção?").
---

# Prod check

Run the fixed script from the root of the repo that was deployed, passing the merge commit so every check refers to the intended revision. It takes a commit, never a query, so today's number compares with yesterday's:

```
bash .claude/skills/prod-check/scripts/prod-check.sh <merge-sha>    # default: origin/main
```

It prints the pipeline the merge triggered (the newest run of each workflow), the version each service is serving, the 5xx rate per service, the error log lines per version and the most frequent errors of the version checked. The queries are the ones the alert rules use.

## Reading it

- **Published** means the version is serving, which is more than the deploy job ending. For the API, the short commit appears under "versão que está atendendo". The web app publishes no service with metrics: open the `deploy prod` run and check that its deploy and `Smoke` steps ran, because the job stays green when its gate skips them. The API numbers say whether the backend the screens call is healthy, nothing more.
- The deploy starts only after the CI of `main` passes. While the pipeline is still running, wait once with `gh run watch <id> --exit-status`, then run the script again.
- A cancelled or skipped deploy proves no publication: find the revision actually deployed. When a newer merge replaced yours, check `git merge-base --is-ancestor <merge-sha> <deployed-sha>` and the behavior itself before claiming yours is in.
- An error that exists only in the new version is yours until shown otherwise: investigate it now, recover a confirmed regression through the same review and permission boundaries, and verify again. An error the previous version also had is pre-existing: report it in one line and leave it out of this delivery.
- Without Grafana access the script checks the pipeline only: say "deploy concluído, produção não conferida", never "publicado". The same holds when a section prints `não consegui ler`: that query failed, so its empty section is not a clean one.

## Did the work finish?

For an async change (a queue consumer, a scheduled job, an integration sync), the version serving requests says nothing about whether the work ran. Pick an eligible event after the rollout and follow it read-only through delivery, retries and the persisted result the person relies on, by correlation id or aggregated by version and time window. An active Pluggy connection says nothing about whether the next sync brought the transactions.

Allow for the schedule, the Brasília timezone and the normal processing delay. When nothing eligible has finished yet, report **"versão no ar; efeito pendente"** with the next useful observation and when it becomes possible. When the window passed, separate no input, a queued backlog, failed handling and an unobserved result, and keep the gap when telemetry cannot tell them apart. Keep production checks read-only: replaying a user's event to get proof can send a message or duplicate work.

## Reporting

Tell the person, in their terms, whether it is published, since when, and whether errors rose. Give the numbers exactly as printed.

## Gotchas

- `service_version` is the first seven characters of the commit (the image tag of `deploy prod`).
- In Loki, `service_version` is not an index label: filter it after the pipe, as the script does.
- A Loki window longer than seven days times out. For a long window, use the database.
- A question the script does not answer, and that will be asked again, becomes a new query in the script, by PR. An improvised query gives a number nobody can compare.
