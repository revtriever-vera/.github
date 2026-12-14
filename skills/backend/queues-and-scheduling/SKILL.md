---
name: queues-and-scheduling
description: BullMQ queues and cron in vera-api (message contract, publish after commit, idempotent consumers, commands). Use when publishing or consuming a message or scheduling a job.
---

# Queues & scheduling — vera-api

BullMQ over Redis Cluster; cron is a BullMQ job scheduler declared in code by a command. Lint already rejects a `jobId` containing `:` (BullMQ refuses it only at publish time, after the effect). What triggers the work (event, delayed job, daily net, never an N-minute scan) is the `no-polling` skill's call. Before adding or changing a command or tick, read [references/commands.md](references/commands.md); before a flow whose side effect must never happen twice (a charge, a write to an external system, a message a person reads), read [references/delivery.md](references/delivery.md).

## Async is the default

Work goes on a queue unless the caller needs the result to answer the current request. Inline is right when the answer is part of the response (exchanging a provider's authorization code on connect, issuing a session, checking whether an e-mail is taken); otherwise ask what breaks if it finishes two seconds later. Choosing async has two consequences:

- **The handler is idempotent**, because delivery is at least once (see Consumer).
- **A lost message has a repair path**: an idempotent re-request, or a daily net that re-derives the work from the database, so a message that never arrives is repairable without surgery.

**Publish facts, not commands.** The producer publishes what happened in its own module (`portfolio.holdings.changed`, from `positions` and `fixed-income`); it never names the consumer's work. The consumer is named for the job it does (`PortfolioHistorySchedulerHandler` in `portfolio-watch`), not for the cause, so neither module knows the other. Shared event payload types live in `shared/events/`, imported by both sides.

## Topology and contract

- One queue per consumer purpose (`QUEUES` in `shared/constants/queues.constants.ts`); never one queue with a type switch fanning to unrelated work. Queue names, message types (`MESSAGE_TYPES`), command keys and cron patterns (`shared/constants/commands.constants.ts`) are constants, so declaration and consumer cannot drift.
- Order is never assumed: per-aggregate order is enforced by state guards, not by the queue.
- Every message is a `QueueEnvelope` (`core/queue/queue.types.ts`): `type`, `requestId`, `companyId`, `locale`, `occurredAt` (event time, not send time), `trace`, `payload`. The publisher fills the context fields and the worker restores them; feature code never touches them.
- `payload` carries **ids and minimal facts**, never entities or customer text: state may change between publish and consume, and the database at consume time is the truth. Split cross-company work into one job per `companyId`.
- A job that exhausts its attempts lands in the failed set and is logged at `error` (`jobExhausted`). A job there is a bug report, not noise: `/admin/queues` lists them.

## Producer

- Publish through `QueuePublisherPort` (`publish(queue, type, payload, { jobId, delayMs, attempts, ... })`), never a raw BullMQ `Queue`.
- **Publish after commit** with `DatabaseClient.afterCommit(fn)`: inside a transaction the callback waits for the outermost commit and is dropped on rollback; with no transaction it runs at once. Repository hooks enqueue through it, which is what makes them safe. A callback that throws is logged (`database-after-commit`) and never breaks the caller.
- Accepted limitation: a crash between commit and publish loses the message. Messages tolerate it through the repair path above. The trigger for a transactional outbox is the first message whose loss a re-request or a net cannot heal (lost money, a charge made twice, a write an external system must receive).

## Consumer

- A consumer is an entry point: context is restored before the first log line, then the handler registered for `type` runs.
- **Idempotent on durable state**, because a job retried after a crash mid-handler is seen twice. Preferred: a conditional transition in SQL (`UPDATE ... WHERE status = 'expected'` affecting 0 rows means already done: ack and skip). Otherwise a unique processed key (violation means skip). Guard on state the handler reads, never on a flag the producer set or an ephemeral Redis key. Test the redelivery after a partial write, not only the happy path.
- A transient failure throws and BullMQ retries with backoff. A permanent one (invalid payload, business impossibility) is logged at `error`, without PII, and acknowledged, so a poison message does not cycle through every attempt.
- Long work extends its lock or splits into smaller jobs: a handler that outlives its lock is picked up by a second worker while the first still runs.
- Contention on one aggregate uses `@JobMutex`, which yields with `moveToDelayed` instead of burning an attempt.
