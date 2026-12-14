---
name: caching
description: Caching in vera-api (what may be cached, tenant-scoped keys, TTL, invalidation). Use when adding a cache or reaching for Redis to speed up a read.
---

# Caching — vera-api

There is no shared cache port yet. The one cache today is an in-process `Map` with TTL in `core/usage/services/usage-snapshot.service.ts` (paid-usage totals, key `<companyId>:<period>`, 30s, invalidated by the same instance on write). Redis exists for BullMQ, not as a cache. When a second use appears, extract a `CachePort` (abstract class, architecture) with an in-memory driver per instance instead of copying the `Map`.

## The one law

**Cache is disposable.** If flushing it breaks correctness (a duplicated send, another tenant's data, lost idempotency), the data was in the wrong place. Correctness lives in Postgres: idempotency keys, locks (`SKIP LOCKED`, advisory), rate-limit windows, state machines.

## What belongs in a cache

- Provider access tokens (their TTL minus a safety margin).
- Read-mostly config resolved per company, with a short TTL (about 60s): an in-memory cache has no cross-instance invalidation, and a minute of staleness is acceptable for config, never for money.
- Expensive derived reads where staleness is explicitly acceptable (dashboard aggregates, a soft usage cap).

## Keys and invalidation

- `<area>:<companyId>:<rest>` (`settings:0198f3aa-...:active`); global entries use a `global:` prefix. A tenant-scoped key always carries `companyId`: a cross-tenant hit is a data leak, and the key shape makes it structurally impossible.
- Key builders are functions next to the module that owns them, not string concatenation at call sites.
- TTL first. Explicit delete only when the same instance wrote the change. A case that needs cross-instance invalidation is the trigger for a distributed driver, not for a pub/sub workaround on the in-memory one.
- A cache failure degrades to a miss, never to an error for the user.

## When a distributed cache arrives

Trigger: several instances plus a real need (global rate limit, cross-instance invalidation, hot shared config). It is a new driver behind the same port, so feature code does not change. Preference: Upstash (serverless, pay per request), then ElastiCache Serverless Valkey; either is new spending, which the maintainer decides. The law above still holds: Redis is not a database.
