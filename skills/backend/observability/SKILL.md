---
name: observability
description: Logs, traces and metrics of vera-api (requestId, log shape, PII, Loki queries, alerts). Use when writing a log line or an entry point, or investigating production through logs.
---

# Observability — vera-api

Structured JSON logs with pino (`nestjs-pino`, wrapped by `LogService`), traces and metrics with OpenTelemetry, all exported over OTLP. Backends are configuration; the code never knows about Grafana. Tracing, alert rules and the export pipeline are in [references/telemetry.md](references/telemetry.md): read it before adding a span or a metric, writing an alert, or touching `src/tracing.ts`.

## Correlation: one requestId finds the whole flow

1. Every flow entry point creates a `requestId` (uuid v7) when none exists: the HTTP middleware, a cron tick, a queue consumer receiving an external event.
2. Everything downstream propagates it and never recreates it: AsyncLocalStorage in process (the logger reads it, so code never passes or logs it by hand), the `QueueEnvelope` across the queue (the queue module copies `requestId`, `companyId` and the trace carrier and restores them before the first log line).
3. A fan-out child keeps the parent `requestId` and adds its own ids (`connectionId`, `jobId`).

The acceptance test: `| requestId="..."` in Loki returns the whole story, from the entry point through every queue hop.

## Writing a log line

```typescript
this.logService.info({ message: 'connection synced', identifier: LOG_IDENTIFIER, meta: { connectionId, inserted } });
```

- Most modules wrap this in a `<feature>-log.service.ts` with one method per event, so messages and the identifier live in one place; follow the module's existing one.
- `identifier` is a stable kebab-case constant per component (`<feature>-<operation>`), the handle for "all logs of this component" whatever the wording. Renaming one breaks saved queries and alerts: treat it like renaming a public API.
- `message` is **static text**; data goes in `meta`. Name messages so that none is a prefix of another (`census company` / `census summary`, never `census` and `census summary`), because Loki matches them by substring.
- `meta` holds ids, counts, enums, durations, error codes (`identity.invalid_email_otp`, never translated text). Never whole entities, raw provider bodies or buffers: log the id, and the raw body lives in the database.
- **PII**: never a name, e-mail, phone, document, account or card number, a balance tied to a person, a transaction description or any free text a user typed. Credentials hide in URLs (a callback can end in the token that acts as the provider): log the shape with `redactUrl` (`core/observability/url-redaction.ts`). A module that handles provider secrets has a `*-secrecy.spec.ts` that asserts no log carries them (`bank-connections`); a new one follows it.
- Levels: `error` when the flow broke and a person may need to act (with the ids to replay); `warn` when degraded but self-healing (retry, fallback); `info` for state transitions that matter, one line per transition; `debug` for everything else (off in production).

## Labels and cardinality

Loki bills by stream, and every distinct combination of labels is a new stream. The labels are a closed set: `service_name`, `deployment_environment_name`, `level`. Everything else (`identifier`, `requestId`, `companyId`, every `meta` key) is structured metadata, filtered after the pipe at no stream cost. Metric labels are closed sets too (`provider`, `result`, `reason`, `queue`, `outcome`, `template`); `companyId` is never a metric label, since slicing by tenant is the job of logs and traces.

## Searching production

Grafana access (env file and datasource lookup) is set up by the `prod-check` skill's script.

```logql
{service_name="vera-api"} | requestId="0199..."
{service_name="vera-api"} | companyId="0199..." | identifier="bank-connections-sync"
sum by (status) (count_over_time({service_name="vera-api"} | identifier="bank-connections-sync" [1h]))
```

- Structured metadata goes **after the pipe**; inside `{}` it silently returns nothing.
- `message` travels as the log line, not as metadata: filter it with ``|= `import failed` ``. ``| message=`...` `` matches nothing.
- Keep windows within 7 days; longer queries time out, and the database answers long windows better.
- Every line carries `trace_id`: use logs to find which execution, the trace to see where the time went.
- Queue failures are under `identifier="queue-consumer"`, with `queue`, `jobId`, `type`, `attempt`, `maxAttempts`, `detail`.

**Which identifiers exist and what they log**: the code is the index, so look it up instead of trusting a list.

```bash
git ls-files 'src/**/*-log.service.ts'                            # per module: its identifiers, events and meta keys
git grep -n "identifier:" -- src/modules/<module> ':!*.spec.ts'   # call sites; follow the constant to its value
git grep -n "'<identifier>'" -- src ':!*.spec.ts'                 # where a given identifier is declared
```
