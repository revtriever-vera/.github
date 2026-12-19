---
name: queues-and-scheduling
description: vera-api BullMQ queues, message contracts, consumers, idempotency, retries and cron commands. Use when publishing or consuming a message, creating a queue or a command, handling a retry or fanning out work.
---

# Queues & scheduling — vera-api

BullMQ over Redis Cluster; cron is a BullMQ job scheduler declared by a command. Lint already rejects a `jobId` with `:` (BullMQ refuses it only at publish time, after the side effect). What it cannot judge:

- **Async is the default**: work goes on a queue unless the caller needs the result to answer this request (exchanging a provider's authorization code, issuing a session). Ask what breaks if it finishes two seconds later.
- **Publish facts, not commands**: the producer names what happened in its own module (`portfolio.holdings.changed`); the consumer's class is named for the job it does. The contract lives in `src/shared/events/`, names and types in `src/shared/constants/queues.constants.ts` and `commands.constants.ts`, so neither side owns it. One queue per consumer purpose, never a type switch over unrelated work.
- **The payload carries ids and minimal facts**; the consumer re-reads state, because it may have changed since publish. `requestId`, `companyId` and the trace travel in the envelope that `QueuePublisherPort` builds; feature code never touches them, and fan-out children keep the parent `requestId`.
- **Every handler is idempotent**: delivery is at least once and order is never guaranteed. Guard on state the handler reads (a conditional `UPDATE ... WHERE status = 'expected'` that affects 0 rows, or a unique processed key), never on a flag the producer set; test the redelivery after a partial write.
- **Throw a transient failure so the job retries; log a permanent one at `error` and acknowledge**, or a poison message cycles through every attempt. A job that exhausts its attempts is logged as `jobExhausted` and kept in the failed set (`/admin/queues`): it is a bug report.
- **Publish after commit through `DatabaseClient.afterCommit`** (inside a transaction it runs when the outermost one commits and is dropped on rollback). A crash between commit and publish still loses the message, so every message has a repair path (a re-request or an idempotent sweep); the first message whose loss cannot be repaired (money, a charge twice, an external write) is the trigger for a transactional outbox.
- **Contention on one aggregate uses `@JobMutex`**, which yields with `moveToDelayed` instead of burning an attempt; work that outlives its lock extends it or splits into smaller jobs.
- **A command is a declaration** (`BaseCommand`: key, queue, type, pattern) whose key enters `COMMAND_KEYS`. `CommandReconcilerService` upserts the schedulers at boot and removes any `-command` scheduler the code no longer declares, so a rename skips one cycle. The scheduler's template is static: the worker mints `requestId` and `occurredAt` per job, since a frozen one would make every tick the same request in Loki.
- **A tick claims, then fans out**: the sweep selects with `forUpdate().skipLocked()` and a limit (or reads the active rows) and publishes one job per item with the same `requestId`. It is idempotent and cheap: a duplicate tick finds nothing to claim, and a missed one is healed by the next.
- **Commands register in every environment**, so a schedule runs before production. Per-item schedules live in data (an indexed `nextActionAt`-style column), never one scheduler per item. In-process cron (`@nestjs/schedule`) fires once per instance and is not used.
- **What triggers the work** is `no-polling`'s question; a sweep needs its answer.
- A side effect that must never happen twice (a charge, an external write, a message a person reads): read [side effects](references/side-effects.md) before building it.
