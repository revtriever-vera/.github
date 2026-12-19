---
name: no-polling
description: Work triggered by a fact or a deadline, never by a periodic scan, in vera-api. Use when creating or changing a job, queue, cron, command, scheduler, integration sync (Pluggy, market data) or event handler, and when reviewing any tick that "looks at everything to find work".
---

# No polling — vera-api

**Cost proportional to what changed, not to the size of the base.** A scan that looks cheap with a few users grows with every account, connection and transaction; the first slow tick shows up as a worker pinned at high CPU with nothing happening, and by then the scan is wired into half the module. No lint sees this, so the design question is asked every time: **what triggers this work?** Four answers are accepted:

| What triggers it                       | Mechanism                                                                |
| -------------------------------------- | ------------------------------------------------------------------------ |
| Something changed                      | an event published at the point of change, carrying the ids that changed |
| A deadline arrived                     | a delayed job (`delayMs`), scheduled when the deadline is born           |
| An external system changed, no webhook | incremental sync with a watermark                                        |
| An event may have been lost            | a **daily** safety net, ids only, cheap indexed query                    |

"Every N minutes, find what needs work" is not an answer: at rest (nothing changed, no deadline passed) the cost is zero. Commands stay the only cron mechanism (`queues-and-scheduling`), but a sweep is justified by the last row, not by convenience. The worked patterns for each row, and for permanent failures, costly calls and durable publication, are in [patterns](references/patterns.md); read it when building one.

## Checklist when creating or reviewing a job, queue, cron, sync or handler

1. Which **fact** or **deadline** triggers it? If the answer is "the N-minute clock", stop.
2. With 1 change, how many items does it touch? At rest, how many queries? (Expected: 1 and 0.)
3. Does the payload carry the ids that changed, and does the handler touch only them?
4. Does a permanent failure have a terminal state that leaves the queries? Does a transient one use the job's backoff?
5. If the publish fails and the job is redelivered, is the request redone? Deterministic `jobId`?
6. Does the AI or costly external call have a hash or watermark of its input?
7. Was there stock before the deploy? Idempotent backfill at boot.
8. Removing a command: the reconciler deletes the orphan scheduler at boot, and in-flight jobs of the removed type hit the missing-handler path. Say so in the PR.
9. Replaced or removed a handler or module? Boot the `AppModule` in an integration spec: a missing export can take down the whole boot and every spec that depends on it.
10. In the PR, a section **"What stops happening on its own"**: what the scan covered for free and now depends on an event or the daily net.

When a tick really is the answer (the daily net, a bounded recompute of stale state), say in the PR why none of the other rows fits.
