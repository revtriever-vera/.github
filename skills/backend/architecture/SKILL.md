---
name: architecture
description: Layers and modules of vera-api (which layer injects which, one Nest module per layer, ports, config, AppContext). Use when creating a module or provider, or moving code between modules.
---

# Architecture — vera-api

NestJS with a repository layer (Kysely) and abstract-class ports. `src/modules/bank-connections/` is the fully wired reference: every layer, the three access modules, drivers behind a port. When unsure where something goes, do what it does.

## Layers

```
access (controller, command, queue handler) → application → domain → repository
```

`eslint.config.mjs` (boundaries plus `no-restricted-imports`, keyed on file names: `*.domain.ts`, `*.repository.ts`, `*-application.module.ts`, `*-repository.module.ts`) blocks every import that skips or reverses a layer, and its message names the rule. What the lint does not explain:

- **Only a domain injects a repository, `core/` included.** A `core/<infra-module>` that persists gets the same `domain/` + `repositories/` split a feature does; being infrastructure buys no exemption. A domain injects its own repository and the child domains of its aggregate.
- **An application never injects another application, and a service never injects an application.** Both point the dependency upward and become a cycle the moment someone extracts the code. What two applications share is a domain or a service.
- **Cross-module reuse is a service exported by the owning module.** The consumer imports the layer module it needs (`<Feature>ApplicationModule` for services, `<Feature>DomainModule` for domains), never the root module or `<Feature>RepositoryModule`. When a new cross-layer import looks necessary, the answer is almost always such a service, not an exception to the rule.
- Type imports cross freely: write them as `import type` (the rules use `allowTypeImports`). The rules target what gets injected.
- A queue handler is access: it writes through application → domain → repository like a controller.

## One Nest module per layer

```
<Feature>Module             root: imports the access modules only, no providers; app.module imports it
<Feature>HttpModule         access/http/      controllers
<Feature>CommandModule      access/commands/  each BaseCommand with the handler of its tick, same file
<Feature>QueueModule        access/queue/     event consumers (QueueHandlerPort)
<Feature>ApplicationModule  applications + module services; exports applications + cross-module services
<Feature>DomainModule       imports <Feature>RepositoryModule; exports domains
<Feature>RepositoryModule   feature-internal only
```

- Access modules import `<Feature>ApplicationModule` and export nothing: Nest and the `DiscoveryService` in `core/queue` find entry points by registration. No other folder holds entry points.
- **A command and the handler of its tick live in one file and one module.** Split, the pair fails silently both ways: without the command, `CommandReconcilerService` removes the cron from Redis at the next boot; without the handler, `BullWorkerService` logs `handlerMissing` and drops the job. A handler for a message that a command fans out is an event consumer and goes in `queue/`.
- Spec exemptions for access use `access/**/*.spec.ts`, since the entry points sit in sub-folders.
- Other module folders: `services/` (the exported ones are the cross-module surface), `ports/`, `drivers/` (third-party clients and their mock, behind a port, chosen by a `<NAME>_DRIVER` config; a driver throws its own error and the module translates it into an `AppError`), `config/`, `validation/` (zod), `domain/` (injectable aggregates plus pure types, errors and `validations/`).
- `shared/` is pure TypeScript with no business concept: if it knows one, it belongs to some module's `domain/`. Each `core/` entry is a real module with export discipline.
- A module exports at most 3 applications. A 4th means two bounded contexts: split.

## Ports

An abstract class is both the contract and the injection token (interfaces are erased at runtime), so there is no `@Inject()` token and tests mock it directly. Create one when there is, or will plausibly be, more than one implementation, or when the dependency touches the outside world (provider, queue, mail, clock, secret sealer). A port with one conceivable implementation is ceremony.

When a central module must call every business module without importing them, it declares a port and a registry that finds the subclasses through `DiscoveryService`; a module opts in by registering a subclass as a provider. Before implementing or changing account erasure/export, onboarding sample data or the onboarding area summary, read [references/discovered-ports.md](references/discovered-ports.md).

## Config

Each module declares `registerAs('<feature>', () => schema.parse(process.env))` with a zod schema in its `config/`, so a bad env fails the boot instead of a request. It injects `ConfigType<typeof featureConfig>` through `featureConfig.KEY` and reads only its own namespace: no central config file, no `ConfigService.get('...')` with string keys.

## Request context

Per-flow state (`requestId`, `companyId`, `userId`, `locale`) lives in one `AppContext` on AsyncLocalStorage, so every provider stays a singleton and queue consumers and crons get the same context as HTTP (the reason lint bans `Scope.REQUEST`).

- Only entry points create context: the HTTP middleware, the auth step (`context.enrich()`), the queue worker (restored from the envelope), scripts. Context is never a method parameter.
- Context is immutable. To act as another tenant (fan-out, sweep), re-enter with `ctx.run({ ...parent, companyId }, fn)` or `@AsCompany()`, which runs the method in the tenant of its first parameter, `companyId`. Mutating the stored object leaks across `Promise.all` siblings.
- `@UsingTransaction()` wraps a method in a transaction that nested calls join. Post-commit work (publish, e-mail) stays outside the decorated method or goes through `afterCommit` (queues-and-scheduling).
- `TenantRepository` throws without `companyId`; cross-tenant reads use the `*SkipConstraint` variants (data-access).

## Gotchas

- **A new fact that changes a rule's answer enters as a required input.** When a change adds a fact to a shared rule (a state function, a `*Subject` type), declare it required (`gap: Gap | null`, no `?`, no `= null`) and let `npm run typecheck` list every caller. Each caller passes the fact or an explicit `null`, and the PR body says why for each `null`. An optional input compiles everywhere and keeps the old answer in every caller the change forgot, which review then finds one round at a time.
