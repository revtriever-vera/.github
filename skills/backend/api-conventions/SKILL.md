---
name: api-conventions
description: vera-api endpoints: zod DTOs, OpenAPI decorators, thin controllers and the problem+json error contract. Use when creating or changing an endpoint, DTO or error.
---

# API conventions — vera-api

No lint or spec checks that an endpoint is documented or that a controller stays thin, so these rules hold by review. Language, typing and git are in `conventions`.

- **Zod is the only validation**: one schema per boundary in the module's `validation/` (HTTP body and query, queue payloads, provider callbacks), wired through `nestjs-zod`; the inferred type is the DTO. Parse once at the boundary and trust the type inside.
- **Every endpoint is documented, because the web app's types are generated from it** (`npm run openapi:dump` writes `openapi.json`, which `vera-fe` turns into its client types): `@ApiTags` on the controller, `@ApiOperation({ summary, description })` saying what happens, `@ApiZodBody`/`@ApiZodQuery` for input, `@ApiZodResponse` for every success, `@ApiProblemResponse` with a realistic example for every `AppError` the endpoint can throw and for the 400 of validation. Every schema field carries `.describe()`; a missing one or a wrong response schema becomes a wrong type in the client, not a doc gap.
- **A controller receives, delegates and serializes.** Shape conversion beyond that goes to a mapper in `services/`, testable and reusable by queue consumers and scripts. Controllers never `try/catch` a business error: the global `AppErrorFilter` maps it.
- **An error is a code, never UI text.** `AppError` carries `code`, `status`, `meta` and `cause`; the response is problem+json `{ type, title, status, detail, requestId, meta? }` where `type` is the code (`module.snake_case`), `detail` is technical English, and the web app owns the translated message. `requestId` is always present so support can find the trail from a screenshot.
- **`meta` is serialized into the response**: ids and enums only, never a stack, SQL or a provider's raw body (those go to the log).
- **An expected outcome is not an exception**: "invite already accepted" is a branch that returns a result; throw only for a violated expectation.
- `locale` lives in `AppContext` for what the backend does localize (e-mail templates), never to translate an error.
