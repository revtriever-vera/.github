# Commands, ticks and fan-out — vera-api

A command is the only cron mechanism. Before adding one, the `no-polling` skill must agree that a tick is the answer (usually a daily net or a bounded recompute).

```
BullMQ job scheduler (pattern declared by a BaseCommand, upserted at boot)
      → job on the queue { type: '<module>.<thing>.requested' }
      → tick handler: claim with FOR UPDATE SKIP LOCKED LIMIT n, or read only the active rows
      → fan-out: one job per company or item (same requestId, plus the item id)
      → workers process items in parallel, idempotently
```

A command is a declaration and nothing else, in the same file and module as its tick handler (architecture):

```typescript
@Injectable()
export class SyncDailyCommand extends BaseCommand {
    public readonly key: CommandKey = COMMAND_KEYS.bankConnectionsSyncDaily;
    public readonly queue: QueueName = QUEUES.bankConnections;
    public readonly type: string = MESSAGE_TYPES.bankConnectionsSyncDailyRequested;
    public readonly pattern: string = CRON.everyDayAtSevenAm;
}
```

- `CommandReconcilerService` discovers every `BaseCommand` at boot and reconciles Redis with the code in both directions: it upserts what the code declares and removes any scheduler ending in `-command` that the code no longer declares. Upsert alone would let a deleted command fire forever, putting a type on a queue no handler claims. Patterns run in `CRON_TIMEZONE` (`America/Sao_Paulo`).
- A new command adds its key to `COMMAND_KEYS`. Renaming a key orphans the old scheduler, which the reconciler removes at the next boot: safe, but the rename skips one cycle. Removing a command: in-flight jobs of its type hit the missing-handler path; say so in the PR.
- **The template is static.** A scheduler stores one template and replays it on every firing, so it cannot carry `requestId`, `occurredAt` or `trace`: frozen, every tick since the scheduler was created would share one requestId, and searching it in Loki would return all of them. The worker mints them per job (`ScheduledEnvelope` holds only `type`, `companyId`, `payload`), because a tick is a flow entry point.
- Commands register in every environment, so the cron path runs long before production. `npm run tick -- <queue-substring> [type-substring]` (`scripts/tick.ts`, map `TICK_TYPES_BY_QUEUE`) publishes a tick now instead of at the next boundary; it skips cron registration, so check the worker logs and the database afterwards.
- Per-item deadlines are a delayed job or data (an indexed `nextActionAt`-style column), never one scheduler per item.
- Ticks are idempotent and cheap: a duplicate tick finds nothing to claim and exits; a missed tick is healed by the next.
- In-process cron (`@nestjs/schedule`) is not used: it fires once per instance, so two instances double the work. A command fires once per schedule however many instances run.

## A schedule that does not fire

Look in Loki under `identifier="queue-consumer"` for `cron command scheduled`, `failed to register cron command`, `orphan cron command removed`, and `scheduled command ticked`. The reconciler runs at every boot and upserts only commands whose `enabled` is true; a disabled command is removed like an orphan (`src/core/queue/command-reconciler.service.ts`).
