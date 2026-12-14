---
name: local-dev
description: Local environment of vera-api (compose services, .env, simulated queues, ticks, e-mail, language model). Use when running it locally or adding a compose service or external dependency.
---

# Local development — vera-api

The services run in `docker compose`; the API runs on the host (`npm run start:dev`, port 3333). The README has the first run, the smoke checks and the other local scripts (`inbox:send`, the Cloudflare tunnel); `.env` comes from `npm run env:pull`, which copies `.env.example` (development values only, no secret) and never overwrites an existing `.env`.

| Service    | Image                                       | Ports                   | Purpose                                         |
| ---------- | ------------------------------------------- | ----------------------- | ----------------------------------------------- |
| postgres   | postgres:16                                 | 5437                    | dev database (persistent volume)                |
| redis      | grokzen/redis-cluster:7.0.10                | 7200–7205               | Redis Cluster, same topology as hosted          |
| localstack | localstack/localstack:4                     | 4577                    | SSM and SQS emulation                           |
| mailpit    | axllent/mailpit                             | 1027 (SMTP) / 8027 (UI) | catches every outbound e-mail                   |
| lgtm       | grafana/otel-lgtm (profile `observability`) | 4320 (OTLP) / 3003 (UI) | local Grafana, Loki, Tempo, Prometheus          |

The ports are Vera's own so the stack runs next to other projects' compose stacks; the defaults (5432, 7000–7005, 4566, 1025/8025, 3001/4318) are often taken. Change a port in `docker-compose.yml` and in this table together: the skill sync warns when they differ.

## Simulating the world

- **Queues**: BullMQ over the compose Redis Cluster; consumers run inside `start:dev`. `/admin/queues` shows them when `QUEUES_DASHBOARD_ENABLED=true`.
- **Cron**: commands register locally too, so schedules really fire. `npm run tick -- <queue-substring> [type-substring]` publishes a tick now (queues-and-scheduling, `references/commands.md`).
- **E-mail**: just send; Mailpit catches it at `localhost:8027`, also queryable through its REST API in tests.
- **Telemetry**: `docker compose --profile observability up -d` and point `OTEL_EXPORTER_OTLP_ENDPOINT` at 4320; local telemetry never reaches the real Grafana.
- **Language model**: `LLM_DRIVER=mock` (default) answers canned text. To try the copilot or run evals with a real model without spending the AI Gateway, set `LLM_DRIVER=claude-code`: the API calls the logged-in `claude` CLI (`claude -p`) with `LLM_CLAUDE_CODE_MODEL` (default `sonnet`). It boots only with `IS_LOCAL=true`, its calls stay outside the usage cap at zero cost, and it takes no image or PDF. Evals: `LLM_DRIVER=claude-code npm run eval -- --task <task>`; the result is not the production model's and never updates the baseline (`evals/README.md`).
- **Other providers**: each has a `<NAME>_DRIVER` with a mock (`PLUGGY_DRIVER`, `MARKET_DATA_DRIVER`, `WHATSAPP_DRIVER`, ...). A new external dependency gets a mock driver or a compose service, so the project runs with no account anywhere.

## Safety rails

- Local and dev point only at provider sandboxes and test accounts, never at anyone's production credentials.
- Non-production e-mail lands in Mailpit (the compose service locally, a Mailpit sidecar in dev). `MAIL_ALLOWED_RECIPIENTS` is the guard for any environment that sends for real: an environment that can message a real person by accident is an incident.
- The repository is public: `.env`, SSO profile names, account ids and endpoints are never committed; `.env.example` holds placeholders and development values only.

## Whole CI locally

`npm run ci:local` (`scripts/ci-local.sh`) runs the steps of the CI `verify` job and stops at the first failure. It is the whole suite and heavy; keep it in sync when `ci.yml` gains or loses a step.
