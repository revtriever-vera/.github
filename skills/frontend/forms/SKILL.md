---
name: forms
description: Build or change a vera-fe form, its zod validation and submit errors.
---

# Forms — vera-fe

react-hook-form + `@hookform/resolvers/zod` + zod 3. Reference implementations: `features/members/lib/use-invite-form.ts` with `schemas/invite.schema.ts` (form hook, submit, API failure) and `features/auth/components/totp-code-form.tsx` (small form in one component).

1. **The schema is a function of `t`.** Validation messages are user-facing text, so they are translation keys: `features/<feature>/schemas/<name>.schema.ts` exports `create<Name>Schema(t)` and `type <Name>Input = z.infer<...>`, and the form memoizes it on `[t]`. Add each message key to every locale of the feature's namespace. Limits (max length, regexes) are named constants at the top of the file.
2. **Mirror the API's rules, never invent new ones.** The API is the authority; the schema states the same limits so the user sees them before submitting.
3. **`mode: 'onTouched'`**: validate on blur, revalidate on change, never shout at an untouched field.
4. **Normalize before validating.** Money goes through `MoneyInput` (a `Controller` field holding an integer in minor units, `null` when empty); empty optional values become `null` in the schema. Convert form values to the API body in a small pure function, not inline in the submit.
5. **API errors.** The code goes through the feature's `lib/*-error-message.ts` (see `data-fetching`) and shows as a toast, an `Alert` or a `FailureAlert`; field-level mapping uses `ApiError.fieldIssues()` with a translated message, never the raw API text. On a failed submit, `form.setFocus(...)` the first relevant field.
6. **Disable submit while pending and say what is happening.** `Button loading` disables it and sets `aria-busy`; swap the label too (`busy ? t('sending') : t('send')`). `busy` is `formState.isSubmitting` or any mutation's `isPending` on the form.
7. **A form does not navigate.** It takes callbacks (`onSubmit`, `onDone`); the page decides what comes next.
8. Submit through `form.handleSubmit(async (input) => { try { await mutation.mutateAsync(...) } catch ... })` and render `<form noValidate>` so the browser does not preempt the zod messages.

**Fields.** Use `Field` from `@/shared/ui/field`: it binds the label by id, sets `aria-invalid` and `aria-describedby` to its error, and gives `type="password"` a show/hide toggle. Other controls live in `src/shared/ui/` (`MoneyInput`, `DateField`, `SelectMenu`, `SearchInput`, `Switch`, `SegmentedControl`, `FileDrop`, `CopyField`); check there before building one. One-time codes take `inputMode="numeric"`, `autoComplete="one-time-code"` and a `maxLength`.

**Sensitive values.** Never log form values, put them in query params or persist drafts that touch credentials in browser storage; a draft worth keeping is saved through the API.
