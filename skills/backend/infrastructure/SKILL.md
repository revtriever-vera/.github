---
name: infrastructure
description: AWS CDK and CI/CD of vera-api (environments, secrets, deploys, health, cost). Use when touching infra/, a workflow, a deploy, environment config or an AWS resource.
---

# Infrastructure & CI/CD — vera-api

Infrastructure and the deploy workflows wait for the maintainer's sign-off (working contract, Stops). Read `infra/config/{dev,prod}.ts`, `infra/lib/` and `.github/workflows/` before proposing a change: they are the source of truth for sizes, stacks and pipeline steps.

## Environments and the public repository

- Two environments, **dev** and **prod**, both in code and workflows, so anyone who clones the project can stand both up in their own AWS account. In the version hosted by Revtriever, dev stays off until someone decides to pay for it: `deploy-dev.yml` runs only by manual dispatch; `deploy-prod.yml` runs from `main`.
- The repository is public: account ids, regions, role ARNs, VPC, subnet, security-group and RDS identifiers and endpoints never appear in it. They come from repository variables and secrets (`vars.*`, `secrets.*`) and SSM, and CDK reads them from the deploy environment. Local AWS access uses SSO profiles on each machine, never documented in the repo.
- A management account (org, billing, SSO) is never a deploy target.

## CDK (`infra/`)

- Same repo and language as the app. Environment differences are data in `infra/config/` (sizes, flags, schedules), not duplicated stacks; identifiers of existing resources are read from the deploy environment.
- Stacks `vera-{network,cert,data,mail,app}-{env}`. `network` and `data` either import existing resources (identifiers from variables) or provision their own, depending on the account; the app does not care.
- `app` is one ECS Fargate service with a `cloudflared` sidecar: no ALB and no NAT, the tunnel is the ingress. Dev runs on Spot with `offHoursShutdown` and a Mailpit sidecar instead of SES.
- CDK owns the long-lived infrastructure: stacks, roles, alarms, the SSM references. It does not own the database schema (migrations run in the pipeline), runtime data, queues or schedules (BullMQ in Redis, declared in code) or feature config.
- Console edits to CDK-managed resources drift from the code and get overwritten: if it is worth changing, it is worth a PR, where `cdk diff` makes the review concrete.
- **Self-hosting**: every cloud dependency has a local alternative or an adapter behind a port, so the product also runs with Docker Compose. A feature that hard-requires an AWS-only service without a port is a review blocker.

## Config and secrets: three boxes

1. **Non-secret config** is code: typed per-environment objects in `infra/config/`, injected as plain env vars into the task. Changing it is a reviewable diff.
2. **Secrets** are SSM SecureString under `/vera/<name>`, referenced by CDK and injected by ECS at task start. Rotation is updating the parameter plus forcing a new deployment. A secret value never appears in the repo, a workflow file, an issue or a PR. Secrets Manager is not used: SSM covers it, revisit only for automatic rotation.
3. **A user's third-party credentials are data**, not config: Postgres, sealed per company by `SecretSealerPort` (KMS in AWS). Never in SSM, env or logs.

## Health and lifecycle

- `GET /health` is liveness: static, never touches a dependency, so a slow database does not make ECS kill the task.
- `GET /health/ready` is readiness: checks the database and reports degraded, so the instance leaves rotation without being killed.
- `app.enableShutdownHooks()`: SIGTERM drains in-flight requests and stops queue consumers before exit, so a deploy never cuts a request mid-flight.
- A rolling deploy briefly runs old and new tasks together: budget database connections for both.

## CI/CD

- `ci.yml` runs on PRs into `main` and pushes to `main`, on GitHub-hosted `ubuntu-latest`: format, lint, typecheck, migration names, the migration drift guard, unit, integration, the 85% coverage gate; Sonar on pushes to `main` when `vars.SONAR_ENABLED` is true; mock-mode evals when the LLM or the assistant changed; `cdk diff` posted on PRs from this repository. A red check blocks the merge.
- `deploy-prod.yml` runs by `workflow_run` of a green `CI` on a push to `main`, never by a direct push or a tag (a push-triggered deploy races a running CI). Its `workflow_dispatch` takes a SHA or tag, which is the rollback path.
- **OIDC only**: each workflow assumes a deploy role in the matching account, its ARN from a variable, so a dev workflow cannot touch prod. A workflow asking for `AWS_ACCESS_KEY_ID` is wrong.
- Hooks are a local convenience; CI is the enforcement.

## Cost guardrails

New spending waits for the maintainer (working contract, Stops).

- No NAT Gateway and no ALB: tasks in public subnets with tight security groups; VPC endpoints when private subnets become necessary.
- Small single-AZ data instances until load says otherwise; one Fargate task per environment, queue-depth scaling later.
- Anything always-on added to the stack states its monthly cost in the PR.
- A budget alarm lives in the management account; approaching it is a design smell.

## Deploy safety

- Migrations are expand, deploy, contract (data-access, `references/schema.md`): the old version keeps running against the new schema.
- Rollback redeploys a previous image; migrations never roll back, they roll forward.
- The ECS circuit breaker is on with rollback: a failed deploy leaves the previous task set serving.
