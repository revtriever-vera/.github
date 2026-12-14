# Tracing, metrics, alerts and the export pipeline — vera-api

## Tracing

- Auto-instrumentation is the baseline. `src/tracing.ts` starts the OTel SDK before any application import (first line of `main.ts`), because instrumentation patches modules at load: importing the app first silently disables everything. It loads the env file itself, since Nest's ConfigModule has not run yet, and starts nothing when `OTEL_EXPORTER_OTLP_ENDPOINT` is empty.
- For free: HTTP server and client, Postgres, AWS SDK, and `trace_id`/`span_id` on every log line. A span per controller is noise; write one only when its name is a business concept (say `bank-connections.sync`), through `TracingService.withSpan`. No module writes one today.
- **Queue propagation**: the publisher injects the W3C carrier into the envelope (`trace`) and the worker resumes it with `TracingService.continueFrom`, so a request accepted, queued and processed by a worker is one trace. Check it end to end: the same `trace_id` in the HTTP log and in the worker log.
- Attributes over span count: each span carries `companyId`, `requestId` and the domain ids that matter (`connectionId`, `provider`). Same PII rule as logs.
- Sampling is 100% while volume is small; the trigger for tail sampling is the bill.
- `requestId` and `trace_id` coexist on purpose: `trace_id` is per-execution plumbing, `requestId` survives batching and manual replays and is what support asks the user for.

## Metrics

The same SDK exports OTel metrics (RED per route and per queue handler, plus the module `*-metrics.service.ts`). Metrics answer rates and percentiles; traces answer the individual story. Label values are closed sets, never a tenant or entity id.

## Alerts

Rules and dashboards live as code in the `vera-observability` repository.

- **Alert on absence, not only on errors.** The failure mode of this product is silence: a stalled sync or sweep throws nothing, it just stops producing. Every periodic producer needs a "did not run in the last N" rule, with **`NoData` mapped to `Alerting`** (the Grafana default resolves no-data to OK, which is backwards when absence is the incident).
- For queues, alert on the **age of the oldest waiting job**, not on depth: depth hides a stuck consumer behind healthy-looking numbers.
- An alert without a contact point is not an alert: routing is part of done.
- Rules follow the data. A rule or dashboard provisioned before its telemetry flows sits in permanent `NoData` and teaches everyone to ignore alerts.

## Export pipeline

- Exporter is OTLP http/protobuf. Production reads `OTEL_EXPORTER_OTLP_ENDPOINT` from SSM (`otlpEndpointParameter` in `infra/config/`); switching backends is an env change, never a code change. Locally, the compose `lgtm` service (profile `observability`) is the backend, so dev traffic never reaches the real Grafana.
- Logs travel the same pipe as traces: `@opentelemetry/instrumentation-pino` injects `trace_id` into each line **and** sends it to the OTel Logs SDK, which the `NodeSDK` exports over OTLP (its default `OTEL_LOGS_EXPORTER=otlp`). `service.name` matches across signals, so log-trace correlation is free. Setting `disableLogSending` or `OTEL_LOGS_EXPORTER=none` keeps stdout looking healthy while Loki goes empty.
- Resource attributes come from `resourceAttributes()` in `src/tracing.ts`: `service.name` (`vera-api`), `service.namespace`, `service.version` (`APP_VERSION`), `deployment.environment.name` (`DEPLOY_ENV`). These become the Loki labels and the Prometheus label `deployment_environment_name`.
