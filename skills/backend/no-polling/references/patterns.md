# No-polling patterns — vera-api

The examples are illustrative: names follow `QueuePublisherPort.publish(queue, type, payload, options)`.

## 1. A deadline becomes a delayed job, not a tick that waits for the clock

A tick every 5 minutes that re-evaluates every open item just to wait for a time to pass pays for every item on every tick. Schedule the moment instead, when the deadline is born:

```typescript
// before: command every 5 min -> job per company -> evaluate every open item
// after: when the item opens, schedule one delayed job with a deterministic jobId
await this.publisher.publish(QUEUES.reminders, MESSAGE_TYPES.remindersFireRequested, payload, {
    jobId: `reminder-due-${reminderId}-${dueAt.getTime()}`,
    delayMs: Math.max(0, dueAt.getTime() - now.getTime())
});
```

- `jobId` by what makes the work unique (the thing and the moment). Rescheduling the same deadline does not duplicate; a new deadline has another id.
- The job **re-reads the state when it runs** and does nothing if the item vanished, closed or moved. The deadline is only the trigger; the truth is in the database.
- A deadline that stops applying is cancelled (`QueuePublisherPort.remove`; only waiting or delayed jobs can be removed).
- **Existing stock needs a backfill at boot**, idempotent through the same `jobId`; otherwise what was already open at deploy time never gets a job.

## 2. A change becomes an event scoped to what changed

If the end of a sync recompiles every open item of the company, the cost is the whole base for a sync that changed two rows.

```typescript
// before: the end-of-run event triggers "everything"
await this.states.onSyncFinished(envelope.payload.companyId); // loads every open id

// after: each page the sync writes publishes the ids it touched
await this.states.onItemsSynced(envelope.payload.companyId, envelope.payload.itemIds);
```

- The payload carries the ids that changed. A "finished" event serves whoever needs to know it finished; it is not a trigger to reprocess the company.
- Before publishing, ask: with 1 change, how many items does this handler touch? If the answer is "the company's whole base", the scope is wrong even if the event is right.
- Publish the fact (`transactions.categorized`) without comparing before and after. The source delta already carries only what changed, and the consumer re-evaluates only that item.
- **Debounce by time window** in the `jobId` when the fact arrives in bursts: one job per company per window, one per item per minute.
- What depends only on the clock (a price that ages, a daily snapshot) lives in a **bounded** recompute routine (a limit per run, only stale state), never on the event path.

## 3. Permanent failure is a terminal state

A job that asks a provider for the same thing every tick, and is refused every time, repeats forever when the refusal does not change the state: the row stays "pending".

- **Permanent** (invalid credentials, invalid payload, a business rule that cannot be met): record the terminal state with the reason (`markSkipped(id, 'credentials_rejected')`), and the row leaves every query.
- **Transient** (provider down): the retry is the job's own backoff (throw, so BullMQ tries again), not the next tick. When attempts run out, the failure handler records the terminal state.
- Every "what is left to do" query excludes the terminal state. If it only has `status = 'pending'` and the failure never leaves `pending`, it is an infinite loop.

## 4. External integration: incremental with a watermark

Re-reading a long window from the provider on every run is mostly repeated work.

- Ask the provider only for what changed since last time (a cursor, a sync token, an `updatedSince`) and store the **watermark** per connection. A long horizon only on the first sync.
- Prefer the provider's webhook when it exists. If there must be polling, it asks only for the delta.
- With no watermark yet, the minimum is not reprocessing what did not change: one batch lookup (`externalId IN (...)`) per connection instead of one per item, and no write when the stored row is identical. Record the debt in an issue if the incremental sync is deferred.

## 5. Costly calls only when the input changes

A call that is slow, paid or rate-limited (an AI call, a provider quota) does not repeat for an input that did not change.

- Compute a **hash of the input** and call only when it changed and something is still unresolved. Put the version in the `jobId` (`<company>-<object>-<version>`).
- "Tried and it did not resolve" is a result, not a pending item: no reason to ask again.
- Requests that accumulate go out delayed, one per version, not one per sync.

## 6. Durable publication: redelivery must redo the work

Publishing after the commit loses the request if the queue refuses or the process dies in between. With no net to repair it, the request vanishes until the next change.

- Comparing the state before and after the write ("did it change?") is a trap: if the publish fails and the job is redelivered, before equals after and the request is lost. Compare with the **last version for which a request was really published**, stored after the successful publish.
- Or **publish before writing**: a failed publish aborts the job without writing, and the redelivery sees the old world and publishes again; a write that fails after the publish only repeats a job deduplicated by `jobId`. Valid only when the consumer re-reads the state and the `jobId` dedup covers the duplicate.
- If losing the message costs money or writes to an external system, the way is a transactional outbox (queues-and-scheduling fixes that trigger), not "publish afterwards".

## 7. Safety net: daily, cheap, and only where there is a hole

If an event can be lost, the answer is a once-a-day check that selects only ids with an indexed query, not a 5-minute tick. A heavy reconcile query (joins, regex, `EXISTS` over every row) that returns 0 to 2 rows does not belong in a short tick: move it to a daily run over indexed columns.

- Before creating the net, try the missing fact: if the only case without an event is "X later gained Y", publish an event when Y arrives.
- A metric or gauge that only feeds a dashboard does not justify a scan: compute it once a day.
