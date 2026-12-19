# Searching logs and traces

Three handles start almost every search:

```logql
{service_name="vera-api"} | requestId="0199..."
{service_name="vera-api"} | companyId="0199..."
{service_name="vera-api"} | identifier="bank-connections-sync" | connectionId="0199..."
```

- `requestId`, `companyId`, `identifier` and every `meta` key are structured metadata: filter them after the pipe. Inside `{}` they match nothing, since only `service_name`, `deployment_environment_name` and `level` are labels.
- The message travels as the log line, not as metadata: ``|= `import failed` `` works, ``| message=`import failed` `` silently matches nothing.
- Count instead of reading to see shape: ``sum by (outcome) (count_over_time({service_name="vera-api"} | identifier="..." |= `...` [1h]))``.
- Which `meta` keys an identifier carries is in its call sites: `git grep -n "<identifier>" src/`.
- Every line carries `trace_id`, so a line links into Tempo: logs find which execution, traces show where the time went. `requestId` survives batching and replays and is what support asks the user for; `trace_id` is per execution.
- When an investigation needs a provider's raw body, it is in the database, keyed by the id in the log, never in Loki.

## Connection

The Grafana stack is not created yet; record its slug and region here when it is. Datasources follow the Grafana Cloud defaults (`grafanacloud-prom`, `grafanacloud-logs`, `grafanacloud-traces`). Local and dev values live outside the repo (`~/.config/vera/`); in AWS they are secrets injected into the task. The exporter is OTLP http/protobuf, so switching backends is an env change. Locally, the `lgtm` compose profile is the same pipeline (local-dev).

If traces arrive but logs do not, check that `@opentelemetry/instrumentation-pino` in `src/tracing.ts` still forwards log records: injecting `trace_id` into the line ships nothing by itself.

Sampling is 100% while volume is small; the trigger for tail sampling is the bill. Metrics (RED per route and per queue handler) come from the same SDK: use them for rates and percentiles, traces for the single story.
