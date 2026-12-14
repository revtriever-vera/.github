# Side effects that must never happen twice — vera-api

Most duplicates are an annoyance. Some are not: charging a customer, writing into an external system, sending something a person reads. Those flows are defended in layers, because each layer can fail on its own:

1. **Deterministic `jobId`** built from what makes the work unique (the id of the thing, plus the period when the work is periodic). A retried tick or a redelivered job enqueues nothing new. Key it by what really distinguishes two legitimate runs: a key too coarse swallows a real second one.
2. **`@JobMutex` by the aggregate** when two producers can fire for the same thing at the same moment. The loser yields with `moveToDelayed` and keeps its attempt.
3. **A partial unique index** (`WHERE status = 'pending'`), the layer that holds when Redis is gone. The insert uses `onConflict doNothing`, so the loser gets `null` instead of an exception.
4. **Idempotent emission at the provider**, keyed by our own id, for the process that dies between the external call and recording it. The port driver returns the same result for the same id instead of creating a second one.

**The external call is never inside the transaction**: a database transaction held across a network call is how the pool runs dry. So the flow is resumable: a crash after preparing leaves a `pending` row, and the next attempt looks for it before deciding there is nothing to do. Transitions after the call are conditional (`WHERE status = 'pending'`), so a late second attempt updates zero rows and says so instead of overwriting the first.

**Failures are recorded, not only logged.** A failure table with the stage, the detail and a `resolvedAt` is what an alert can count; a log line is only enough to debug. The dangerous stage is the last one: the side effect exists at the provider and our side does not know it.
