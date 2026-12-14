---
name: api-conventions
description: HTTP endpoints in the NestJS repositories (zod DTOs, OpenAPI decorators, thin controllers, problem+json error codes). Use when adding or changing an endpoint, DTO or error.
---

# API conventions — NestJS repositories

Language, typing, lint and git belong to the `conventions` skill; this one covers what is specific to the NestJS side.

## Validation: zod at every boundary

- HTTP input: one zod schema per endpoint in the module's `validation/`, wired through the nestjs-zod pipe. The inferred type is the DTO: no class-validator, no parallel interface.
- Queue payloads and provider responses: parse at the boundary the same way. After the boundary the data is typed and never re-checked (parse, don't validate).

## OpenAPI on every endpoint

The frontend generates its API types from this document (`npm run openapi:dump` writes `openapi.json`, and `vera-fe` runs `npm run api:types` on it). A missing `.describe()` or a wrong response schema therefore becomes a wrong type in the client, not just a documentation gap. An endpoint without the decorators below is unfinished.

- Every schema field carries `.describe()`. The decorators in `core/http` render zod through `zodToOpenAPI` (not `patchNestJsSwagger`, which breaks with `@nestjs/swagger` v11).
- `@ApiTags('<module>')` on the controller; `@ApiOperation({ summary, description })` on every endpoint, where the description says what happens.
- `@ApiZodBody(schema)` for bodies, `@ApiZodQuery(schema)` for query params, `@ApiZodResponse({ status, description, schema })` with the response schema next to the request one in `validation/`.
- `@ApiProblemResponse({ status, description, example })` for every `AppError` the endpoint can throw, with a realistic example (real code, plausible ids), and the 400 of zod on every validated endpoint.

## Thin controllers

A controller receives, delegates and serializes. Shape conversion beyond that (DTO assembly from several sources, formatting) is a mapper in the module's `services/`, testable alone and reusable by queue consumers and scripts. Business errors are not caught in the controller: a single global filter (`core/http/app-error.filter.ts`) maps them.

## Error contract

**An error carries a code, never UI text.** Vera ships pt-BR and en; the frontend owns the `code` → message mapping (one i18next key per code, locale user → company → browser, fallback pt-BR), so the backend has no message catalog and never picks a language for the end user, and a code with no key falls back to a generic message in the frontend.

- Domain errors are typed classes extending `AppError` (`code`, `status`, `detail`, `meta`, `cause`), thrown by domains and applications. The code is `<module>.<snake_case>` (`identity.erasure_failed`).
- The response is **problem+json**: `{ type, title, status, detail, requestId, meta? }`. `type` is the code (there is no separate `code` field); `requestId` is always present, so support finds the Loki trail from a screenshot; `detail` is a technical English description for logs and API consumers, never rendered to a user.
- Internals stay in the logs: stack traces, SQL and raw provider errors never reach the response, and since `meta` is serialized into it, a provider's raw body never goes there.
- An expected business outcome ("invite already accepted") that is a normal branch returns a result; throw only for a violated expectation.
- `locale` in `AppContext` serves what the backend does localize (e-mail templates), never an error response.
