# No-polling patterns

## A deadline becomes a delayed job, not a tick that waits for the clock

A tick every 5 minutes that re-evaluates every open item just to wait for a time pays for every item on every tick. Schedule the moment when the deadline is born:

```typescript
await this.publisher.publish(QUEUES.reminders, MESSAGE_TYPES.remindersFireRequested, payload, {
    jobId: `reminder-fire-${reminderId}-${dueAt.getTime()}`,
    delayMs: Math.max(0, dueAt.getTime() - now.getTime())
});
```

- `jobId` by what makes the work unique (the thing and the moment): rescheduling the same deadline does not duplicate; a new deadline has another id.
- The job re-reads the state when it runs and does nothing if the item vanished, closed or moved; the deadline is only the trigger.
- A deadline that stops applying is cancelled (`QueuePublisherPort.remove`; only waiting or delayed jobs can be removed).
- Existing stock needs an idempotent backfill at boot through the same `jobId`, or what was open at deploy time never gets a job.

## A change becomes an event scoped to what changed

If the end of a sync recompiles every open item of the company, a sync that changed two rows costs the whole base.

- The payload carries the ids that changed. A "finished" event serves whoever needs to know it finished; it is not a trigger to reprocess the company.
- Before publishing, ask: with 1 change, how many items does this handler touch? "The company's whole base" means the scope is wrong even if the event is right.
- Publish the fact (`portfolio.holdings.changed`) without comparing before and after; the consumer re-evaluates only that item.
- Debounce bursts by a time window in the `jobId`: one job per company per window, one per item per minute.
- What depends only on the clock (a price that ages, a daily snapshot) lives in a bounded recompute (a limit per run, only stale state), never on the event path.

## Permanent failure is a terminal state

A job that asks a provider for the same thing every tick and is refused every time repeats forever when the refusal does not change the state.

- Permanent (invalid credentials, invalid payload, an impossible business rule): record the terminal state with its reason so the row leaves every query.
- Transient (provider down): the retry is the job's own backoff (throw), not the next tick; when attempts run out, the failure handler records the terminal state.
- Every "what is left to do" query excludes the terminal state. If it only has `status = 'pending'` and a failure never leaves `pending`, it is an infinite loop.

## External integration: incremental with a watermark

- Ask the provider only for what changed since last time (a cursor, a sync token, an `updatedSince`) and store the watermark per connection; a long horizon only on the first sync.
- Prefer the provider's webhook when it exists; polling asks only for the delta.
- With no watermark yet, at least skip what did not change: one batch lookup (`externalId IN (...)`) per connection, and no write when the stored row is identical. Note the debt in the module's `docs/` if the incremental sync is deferred.

## Costly calls only when the input changes

A slow, paid or rate-limited call (an AI call, a provider quota) never repeats for an unchanged input.

- Hash the input and call only when it changed and something is still unresolved; put the version in the `jobId` (`<company>-<object>-<version>`).
- "Tried and it did not resolve" is a result, not a pending item.
- Requests that accumulate go out delayed, one per version, not one per sync.

## Durable publication: redelivery must redo the work

Publishing after the commit loses the request if the queue refuses or the process dies in between, and with no sweep it vanishes until the next change.

- Comparing state before and after the write ("did it change?") is a trap: on redelivery before == after and the request is lost. Compare with the last version for which a request was really published, stored after the successful publish.
- Or publish before writing: a failed publish aborts without writing and the redelivery publishes again; a write that fails after the publish only repeats a job deduplicated by `jobId`. Valid only when the consumer re-reads state.
- If losing the message costs money or writes to an external system, the answer is the transactional outbox (`queues-and-scheduling`), not "publish afterwards".

## Safety net: daily, cheap, and only where there is a hole

- A heavy reconcile query (joins, regex, `EXISTS` over every row) that returns 0-2 rows belongs in a daily run over indexed columns, not a short tick.
- Before creating the net, look for the missing fact: if the only case without an event is "X later gained Y", publish an event when Y arrives.
- A gauge that only feeds a dashboard does not justify a scan: compute it once a day.
