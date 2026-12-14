---
name: no-polling
description: Work triggered by a fact or a deadline, never by a periodic scan, in vera-api. Use when creating or reviewing a job, cron, sync or event handler.
---

# No polling — vera-api

**Cost proportional to what changed, not to the size of the base.** A scan that looks cheap with a few users grows with every account, connection and transaction; an event grows with what changed. The first slow tick usually shows up as a worker pinned at high CPU with nothing happening, and by then the scan is wired into half the module.

The design question is **what triggers this work?** Four answers are accepted:

| What triggers it                       | Mechanism                                                                |
| -------------------------------------- | ------------------------------------------------------------------------ |
| Something changed                      | an event published at the point of change, carrying the ids that changed |
| A deadline arrived                     | a delayed job (`delayMs`), scheduled when the deadline is born           |
| An external system changed, no webhook | incremental sync with a watermark                                        |
| An event may have been lost            | a **daily** safety net, ids only, cheap indexed query                    |

"Every N minutes, find what needs work" is not one of them. At rest (nothing changed, no deadline passed) the cost is zero. Commands stay the only cron mechanism (queues-and-scheduling); this skill decides when a tick is justified. The patterns behind each answer, with examples (delayed deadlines, scoped events, terminal failure states, watermarks, input hashes for costly calls, durable publication, the daily net), are in [references/patterns.md](references/patterns.md): read the section the checklist points you to.

## Checklist when creating or reviewing a job, queue, cron, sync or handler

1. Which **fact** or **deadline** triggers it? If the answer is "the N-minute clock", find the fact.
2. With 1 change, how many items does it touch? At rest, how many queries? (Expected: 1 and 0.)
3. Does the payload carry the ids that changed, and does the handler touch only them? (patterns §2)
4. Does a permanent failure reach a terminal state that leaves the "what is left" queries? Does a transient one use the job's own backoff? (§3)
5. If the publish fails and the job is redelivered, is the request redone? Is the `jobId` deterministic? (§6)
6. Does the AI or other costly external call have a hash or watermark of its input? (§4, §5)
7. Was there stock before the deploy? Then an idempotent backfill at boot. (§1)
8. Removing a command: the reconciler deletes the orphan scheduler at boot, and in-flight jobs of the removed type hit the missing-handler path. Say so in the PR.
9. Replaced or removed a handler or module? Boot the `AppModule` in an integration spec (`test/integration/app-bootstrap.int-spec.ts`): a missing export can take down the whole boot.
10. The PR has a section **"What stops happening on its own"**: what the scan covered for free and now depends on an event or the daily net.

When a tick really is the answer (the daily net, a bounded recompute of stale state), say in the PR why none of the four answers fits.
