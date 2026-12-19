---
name: observability
description: vera-api logs, requestId correlation, tracing, metrics, log search and alerts. Use when writing a log line, creating an entry point (endpoint, cron, consumer), investigating an incident through logs, or creating a dashboard or alert.
---

# Observability — vera-api

pino (`nestjs-pino`) through `LogService`, traces and metrics through OpenTelemetry, all shipped by OTLP; the code never knows the backend. No lint checks log content in vera-api, so these rules hold by review:

- **Every entry point creates the `requestId`** (HTTP middleware, cron tick, consumer of an external event); everything downstream propagates it through `AppContext` and the queue envelope and never recreates it. A fan-out child keeps the parent's and adds its own id (`connectionId`, `jobId`). Searching one `requestId` must return the whole story.
- **The message is static text**; data goes in `meta` (`'connection health changed'` with `{ connectionId, health, reason }`), because the message is the line filter and interpolation breaks every saved query. Name messages so neither is a substring of another: `|=` cannot tell them apart.
- **Each component declares one stable `LOG_IDENTIFIER`**, kebab-case `<feature>-<operation>`; renaming one breaks saved queries and alerts like a public API. Find a module's identifiers with `git grep -n "identifier" src/modules/<module>/`: some are named `LOG_IDENTIFIER`, others are a constant per log service.
- **`meta` holds ids, counts, enums and durations**: never an entity, a raw provider payload, a buffer, or the translated message (log the error `code`).
- **No personal or financial data in logs, spans or metrics**: name, e-mail, phone, document, account or card number, balance tied to a person, transaction description, free text typed by the user. Log the id; raw provider bodies stay in the database. A URL can carry a token: log its shape, masked (`src/core/observability/url-redaction.ts`).
- **Loki labels are closed** (`service_name`, `deployment_environment_name`, `level`): every other field is structured metadata, filtered after the pipe. A metric label is a closed set (`provider`, `result`, `reason`, `queue`, `outcome`); `companyId` is never a label, since it multiplies streams and series by tenant.
- **Levels**: `error` when a flow broke and a person may act (with the ids to replay), `warn` when degraded but self-healing, `info` for one line per meaningful state transition, `debug` for the rest (off in production).
- **`src/tracing.ts` starts first in `main.ts`**, before any import it instruments; moving it below silently disables tracing. Auto-instrumentation is the baseline; a manual span (`TracingService.withSpan`) only for a business concept, never one per controller. Queue hops keep one trace through the envelope (`TracingService.continueFrom`). A span carries `companyId`, `requestId` and the domain ids that matter, under the same personal-data rule as logs.
- **Alert on absence, not only on errors**: a stalled sync throws nothing. Map `NoData` to `Alerting` on those rules, give every alert a contact point, provision rules only after the data flows, and alert on the age of the oldest waiting job rather than queue depth.
- To search production logs or wire Grafana, read [searching](references/searching.md).
