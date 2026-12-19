# Public repository

Every repository of the `revtriever-vera` organization is public. Code, workflows, docs, test fixtures, issues, PR text and commit messages never carry an AWS account id, a VPC, subnet, security group or RDS identifier, an endpoint or hostname of our infrastructure, an ARN, a personal e-mail or phone, a token, a key or a password.

- Those values come from repository or organization variables and secrets, or from SSM Parameter Store; examples use placeholders (`<account-id>`, `example.com`).
- `vera-api`'s `infra/sweep.spec.ts` catches identifiers under `infra/`; everything else depends on the author and the review.
- A value that leaked once is rotated, not only deleted in a later commit: it stays in the history.
