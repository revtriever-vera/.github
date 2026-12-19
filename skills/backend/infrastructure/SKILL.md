---
name: infrastructure
description: vera-api AWS infrastructure (CDK in infra/), GitHub Actions workflows, deploys, secrets and cost. Use when touching infra/, .github/workflows/, environment config, SSM parameters or an AWS resource.
---

# Infrastructure & CI/CD — vera-api

A change here waits for the maintainer's sign-off on the PR, besides its review (working contract), and a new always-on resource is new spending, a Stop. `infra/sweep.spec.ts` already fails on an account id, VPC, subnet, security group, literal ARN or RDS endpoint written under `infra/`; the same values stay out of workflows, docs and PRs too (`conventions`).

- **Two environments, dev and prod, both in code**, so anyone who clones the repo can deploy both into their own account. In the hosted version dev stays off: `deploy-dev.yml` is `workflow_dispatch` only, and `deploy-prod.yml` runs from a green `CI` on `main` through `workflow_run` (a push trigger could race a running CI), gated by `vars.PROD_DEPLOY_ENABLED`, and accepts a ref by dispatch for rollback.
- **Environment differences are data** (`infra/config/dev.ts`, `prod.ts`, non-sensitive shape only); identifiers of existing resources come from repository variables and secrets at deploy time. The stacks are `vera-{network,cert,data,mail,app}-<env>`.
- **The app stack has no ALB and no NAT**: a `cloudflared` sidecar is the ingress, one Fargate task, and dev runs on Spot with `offHoursShutdown`. Data instances stay small and single-AZ until load says otherwise; anything always-on added to the stack states its monthly cost in the PR, and approaching the budget alarm is a design smell.
- **Accounts**: the management account (org, billing, SSO) is never a deploy target; local access uses SSO profiles whose names and URLs stay out of the repo. Secrets Manager is not used: SSM SecureString covers it until rotation lambdas are needed.
- **Three homes for config**: non-secret config is code in `infra/config/`, injected as env; real secrets are SSM SecureString under `/vera/<name>`, injected by ECS at task start (rotate = update the parameter and force a new deployment); a user's credentials are data, sealed through `SecretSealerPort`, never in SSM, env or logs.
- **CDK owns long-lived infra only**: never the schema (migrations run from the deploy pipeline before `cdk deploy`), runtime data or feature config. Console changes to a CDK-managed resource are reverted by the next deploy; make them a PR (`cdk diff` makes the review concrete, and the `cdk-diff` job comments it on the PR when `vars.CDK_DIFF_ENABLED` is on).
- **Every cloud dependency has a port and a local alternative**, so the product runs on Docker Compose too; a feature that hard-requires an AWS-only service without a port is a review blocker.
- **Workflows authenticate by OIDC only**, assuming a role per account, so a dev workflow cannot touch prod; a workflow that asks for `AWS_ACCESS_KEY_ID` is wrong.
- **Rollback is the previous image**: migrations roll forward only, which is why they are expand-then-contract (data-access).
- `GET /health` is liveness and never touches a dependency; `GET /health/ready` checks the database. A slow database must take the task out of rotation, not get it killed.
