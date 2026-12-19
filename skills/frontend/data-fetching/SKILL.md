---
name: data-fetching
description: How vera-fe talks to the API: the generated client, query and mutation hooks, keys, invalidation, problem+json errors and token refresh. Use when fetching or mutating data, writing a hook in features/*/api, regenerating API types, or handling an API error.
---

# Data fetching — vera-fe

The lint already keeps `@/shared/lib/api/client` and `fetch` out of everything but `features/*/api`, `features/*/*/api`, `app/providers` and `shared/lib/api` ("Componentes não chamam fetch — use um hook dedicado sobre o cliente da API."), and `QueryProvider` (`app/providers/query-provider.tsx`) sets the defaults: `staleTime` 30 s, queries retried twice only for 5xx and network errors, mutations never retried. What it cannot judge:

- **API types are generated, never written.** `npm run api:types` regenerates `src/shared/lib/api/schema.d.ts` from the `openapi.json` that `npm run openapi:dump` writes in `vera-api`; run it in the same cycle as the API change and commit the file, so a breaking change fails the typecheck at the call site. A feature's `types.ts` derives from `paths` (`paths['/members']['get']['responses']['200']['content']['application/json']`), never redeclares a shape.
- **One hook per call**, in `use-<thing>.query.ts`, `use-<thing>.mutation.ts` or, for several related mutations, `use-<thing>.mutations.ts`, with an annotated return type, the query's `signal` passed to the client and the result wrapped in `unwrap` (or `unwrapEmpty`), which turns a failure into `ApiError`. `features/assistant/api/use-turn.query.ts` is a complete example.
- **Keys come from the feature's factory** (`api/<feature>-keys.ts`, typed tuples), never an inline array, and everything that changes the result is in the key.
- **After a mutation, invalidate the narrowest keys that could have changed**, awaiting them in `onSuccess` when the caller must see fresh data; a family of mutations shares one helper (`invalidatePortfolio`), and a response that is the new state goes in with `setQueryData`.
- **No optimistic updates on anything touching money**: show the server's state or a skeleton, never a guess.
- **Polling is a `refetchInterval` function that returns `false` once the data settles** (`use-turn.query.ts`), never an interval that keeps running.
- **`problem.type` is the error code; `detail` is technical English, not UI copy.** A feature maps codes to keys in `lib/<feature>-error-message.ts` (`features/auth/lib/auth-error-message.ts`) with a generic fallback for unknown codes and non-`ApiError` failures; a new code adds its key in both locales and a case to that file's spec.
- **`FailureAlert` shows `detail`, and the `requestId` only for 5xx**; use it for generic load failures and a translated message for anything the person is expected to act on.
- **402 and 429 reach the UI through `setProblemListener`** (wired in `app/providers/billing-provider.tsx`); do not also handle them as a generic failure in the screen.
- **The client renews the session on a 401 once, deduplicated, and retries**; an auth endpoint that carries its own credential goes in `OWN_CREDENTIAL_PATHS` (`shared/lib/api/client.ts`), otherwise its 401 (a wrong code, a bad token) triggers a session refresh and replays the request.
- **Loading uses the skeletons in `shared/ui`** shaped like the content, not a spinner over a blank page.
