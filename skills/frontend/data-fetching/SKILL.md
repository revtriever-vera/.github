---
name: data-fetching
description: Fetch or mutate API data in vera-fe, with query keys, invalidation and API errors.
---

# Data fetching — vera-fe

The lint already confines the API client and `fetch` to `features/*/api/`, `features/*/*/api/`, `app/providers/` and `shared/lib/api/`, and requires an explicit return type on every hook. What it cannot see:

- **The client is generated.** `npm run api:types` rebuilds `src/shared/lib/api/schema.d.ts` from the `openapi.json` that `vera-api` dumps (`npm run openapi:dump` there); commit the result. Derive every request and response type from `paths` in the feature's `types.ts`, never by hand, so a contract change fails the typecheck at the call site. A wrong type usually means a missing `.describe()` or schema on the API side: fix it there.
- **Hooks are the only data access.** One hook per call, named `use-<thing>.query.ts` / `.queries.ts` / `.mutation.ts` / `.mutations.ts`, beside the feature's `<feature>-keys.ts`. Pass the `signal` Query hands to `queryFn` and wrap the result in `unwrap` (`unwrapEmpty` for no body), which throws `ApiError` on failure. Polling is a `refetchInterval` function of the current data that returns `false` once the work is done.
- **One key factory per feature.** Never an inline array at a call site; anything that changes the result (locale, filters, ids) goes in the key, or two screens share a stale cache entry.
- **Invalidate the narrowest key that could have changed.** When the caller needs fresh data once the mutation resolves, `await` the invalidation inside an async `onSuccess`; when the response is the new state, write it with `setQueryData`. A family of mutations shares its `onSuccess` through a small private hook.
- **No optimistic updates on money** (balances, transactions, budgets, contributions): a user who sees a number that later reverts stops trusting every number. Show real state or a pending state. The caller surfaces the outcome (toast, `Alert`, `FailureAlert`).
- **Errors are codes, the UI translates.** `ApiError.problem.type` is the stable code (`identity.forbidden`, `validation_failed`); `detail` is English for logs and support, never copy. Map codes in `lib/<feature>-error-message.ts` with a generic fallback for unknown codes and non-`ApiError` failures, add the key to every locale in the same PR and a case to its spec. `429` gets its own message, never the generic one. `402`/`429` are also reported to `BillingProvider`, which refreshes the plan and quota state.
- **Server state lives in Query**, never copied into `useState`.

Read [references/patterns.md](references/patterns.md) when writing a hook, a key factory, an error map or field-level error mapping, or when you need the client's auth/refresh behavior and the Query defaults.
