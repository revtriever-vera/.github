---
name: local-dev
description: Running vera-api locally: compose services and ports, env, ticks, e-mail and the local language model. Use when setting up or debugging the local stack, adding a compose service or wiring a new external dependency for dev.
---

# Local development — vera-api

The steps to bring the stack up, the `.env` (`npm run env:pull` copies `.env.example`, no secret), the queue dashboard, `npm run tick` and `npm run inbox:send` are in the repo's `README.md`; read it rather than this cache. The sync workflow compares the ports below with `docker-compose.yml`, so change both in the same cycle.

| Service    | Image                                       | Ports                   | Purpose                                                 |
| ---------- | ------------------------------------------- | ----------------------- | ------------------------------------------------------- |
| postgres   | postgres:16                                 | 5437                    | dev database (normal volume; tmpfs is for tests)        |
| redis      | grokzen/redis-cluster:7.0.10                | 7200–7205               | Redis Cluster, same topology as the hosted Redis/Valkey |
| localstack | localstack/localstack:4                     | 4577                    | SSM and SQS emulation                                   |
| mailpit    | axllent/mailpit                             | 1027 (SMTP) / 8027 (UI) | catches all outbound email                              |
| lgtm       | grafana/otel-lgtm (profile `observability`) | 4320 (OTLP) / 3003 (UI) | local Grafana+Loki+Tempo+Prometheus                     |

- **The ports are Vera's own on purpose**: the stack runs beside other projects' compose stacks that already hold the defaults (5432, 7000–7005, 4566, 1025/8025, 3001/4318). The API listens on 3333.
- **A new external dependency gets a local stand-in** (a compose service, a mock driver or an emulator) selected by env, never by branching code on the environment, so the product also runs self-hosted.
- **Local points only at sandboxes and test accounts**, and anything the app sends goes through the recipient allowlist (`MAIL_ALLOWED_RECIPIENTS`, `WHATSAPP_ALLOWED_RECIPIENTS`): a dev environment that can message a real person is an incident.
- **Crons register locally too**, so a schedule fires before production does; `npm run tick -- <queue-part> [type-part]` publishes a tick now; without the type part the queue must be mapped in `TICK_TYPES_BY_QUEUE` (`scripts/tick.ts`).
- **The language model**: `LLM_DRIVER=mock` (default) answers canned text. `LLM_DRIVER=claude-code` calls the `claude` CLI logged in on the machine (`LLM_CLAUDE_CODE_MODEL`, default `sonnet`); it boots only with `IS_LOCAL=true`, costs nothing against the usage cap and takes no image or PDF. Its eval results are not the production model's and never update the baseline (`evals/README.md`).
- **Local telemetry stays local**: the `lgtm` profile gets the same OTLP pipeline as production, only the endpoint differs.
- `npm run ci:local` replays the whole `verify` job of `ci.yml` and takes tens of minutes; the proof before a PR is in `verify`.
