---
name: caching
description: Caching in vera-api: whether to cache, keys, TTLs and what never goes in a cache. Use when adding a cache, a cache key or a memoized read, or when reaching for Redis to store state.
---

# Caching — vera-api

vera-api has no cache layer today: the Redis Cluster in the stack serves BullMQ, and nothing in `src/core/` offers a cache. The first cache is therefore a design decision: a port in `src/core/` (architecture) with an in-memory driver, proposed in the PR. Whatever it looks like:

- **A cache is disposable.** Flushing it must never break correctness (a duplicate send, another tenant's data, lost idempotency); idempotency keys, locks, rate-limit windows and state machines live in Postgres. Money is never served from a cache.
- **What earns a cache**: provider access tokens (their TTL minus a margin), read-mostly per-company config with a short TTL (an in-memory driver has no cross-instance invalidation, and 60 s of stale config is acceptable where stale money is not), and expensive derived reads whose staleness is explicitly fine.
- **Every tenant-scoped key carries the `companyId`** (`<area>:<companyId>:<rest>`, global entries prefixed `global:`), built by a function next to the owning module, because a cross-tenant hit is a data leak.
- **Invalidate by TTL first**; an explicit delete only where the same instance wrote the change. Needing cross-instance invalidation is the trigger for a Redis driver behind the same port, not for a pub/sub workaround; Redis there is still not a database.
