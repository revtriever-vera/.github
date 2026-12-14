# Data fetching patterns — vera-fe

Reached from `data-fetching/SKILL.md`. Check a name against `vera-fe` before relying on it: the code wins over this file.

## The client

`src/shared/lib/api/client.ts` exports:

- `apiClient`: `openapi-fetch` typed by `paths`, `baseUrl = env.VITE_API_URL`, `credentials: 'include'`. Its auth middleware sets the bearer from `tokenStore`; on a `401` it calls `refreshSession()` once (deduplicated across concurrent requests) and retries the original request. Auth endpoints that carry their own credential are never retried.
- `unwrap(result)` returns `data` or throws `ApiError`; `unwrapEmpty(result)` does the same for calls with no body.
- `setProblemListener(fn)`: the middleware reports the `type` of every `402`/`429` problem to it. `BillingProvider` uses it to invalidate the billing state on `billing.premium_required` and `usage.cap_reached`.

## A query hook

```ts
export function useStudyMaterials(): UseQueryResult<StudyMaterialsResponse> {
    const locale: SupportedLocale = useLocale();
    return useQuery({
        queryKey: studyKeys.materials(locale),
        queryFn: async ({ signal }): Promise<StudyMaterialsResponse> =>
            unwrap(await apiClient.GET('/study/materials', { signal }))
    });
}
```

Types come from the generated schema in the feature's `types.ts`:

```ts
export type StudyMaterialsResponse =
    paths['/study/materials']['get']['responses']['200']['content']['application/json'];
```

## A key factory

`api/<feature>-keys.ts`, with an explicit tuple type for each key:

```ts
export const studyKeys: {
    all: readonly ['study'];
    materials: (locale: SupportedLocale) => readonly ['study', 'materials', SupportedLocale];
} = {
    all: ['study'] as const,
    materials: (locale: SupportedLocale): readonly ['study', 'materials', SupportedLocale] =>
        [...studyKeys.all, 'materials', locale] as const
};
```

## Errors

`ApiError` (`shared/lib/api/api-error.ts`) carries `problem: { type, title, status, detail, requestId, meta? }`; `status` and `requestId` are also getters.

The error map (see `features/account/lib/account-error-message.ts`, which also scopes keys per action), with `AccountKey` typed from the pt-BR dictionary:

```ts
const ERROR_KEYS: Readonly<Record<string, AccountKey>> = {
    'identity.forbidden': 'errorForbidden',
    'core.too_many_attempts': 'errorTooManyAttempts'
};
```

An unknown code or a non-`ApiError` (network failure) falls back to the namespace's generic key. Its spec builds the translator with `i18n.getFixedT('pt-BR', '<ns>')` and covers every known code plus both fallbacks.

- `ApiError.fieldIssues()` returns `{ path, message }[]` from `meta.errors` for field-level mapping (see `forms`); the user still sees a translated message, never the raw API text.
- `FailureAlert` (`shared/ui`) renders `problem.detail`, plus the `requestId` for `5xx` only. It fits generic load failures; anything the user is expected to act on gets a translated message.

## Query defaults

`app/providers/query-provider.tsx`: `staleTime` 30 s; queries retry up to twice, only for `5xx` and network errors (never an `ApiError` below 500); mutations never retry. Tests build their own client with `retry: false` (see `testing`). Loading states use the skeletons in `shared/ui`.
