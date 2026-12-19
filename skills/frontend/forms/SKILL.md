---
name: forms
description: Forms in vera-fe: react-hook-form with zod schemas that take t, submit states, API errors, accessible fields and sensitive input. Use when building or changing a form, its validation or its submit handling.
---

# Forms — vera-fe

react-hook-form with `@hookform/resolvers/zod` and zod 3. The lint already makes every label, placeholder, hint and `aria-label` a translation key (`i18next/no-literal-string`) and exempts `*.schema.ts` and `*.schemas.ts` from `typedef` on variables, because annotating would collapse `z.infer`. `features/members/lib/use-invite-form.ts` with `schemas/invite.schema.ts` is a complete small form. What the lint cannot judge:

- **A schema is a function of `t`** (`createInviteSchema(t)`) in `features/<area>/schemas/<name>.schema.ts`, memoized in the form with `useMemo`, because its messages are text the person reads; the type is `z.infer<ReturnType<typeof create…Schema>>`.
- **The schema mirrors the API's limits and invents none**: the API is the authority, and the schema only shows the same rule before the round trip; limits are named constants at the top of the file (`MAX_EMAIL_LENGTH`).
- **`mode: 'onTouched'`**: validate on blur and revalidate on change, so an untouched field never shows an error; `onChange` only where the form must react to every keystroke (the target forms in `features/portfolio/targets/lib/`, whose shares must add up).
- **Normalize in the schema, convert in a function**: trimming and empty-to-null happen in zod, and the form values become the API body in a small named function (`toFgcBody`), not inline in the submit.
- **Submit through `form.handleSubmit(async (input) => { try { await mutation.mutateAsync(...) } catch … })`** on a `<form noValidate>`, so the browser's own bubbles do not preempt the translated messages.
- **On failure, map the code to a translated message** with the feature's `lib/*-error-message.ts` (data-fetching), show it as a toast or an `Alert` above the form, and `form.setFocus` the field the person must fix. `ApiError.fieldIssues()` gives `{ path, message }` from `meta.errors` for `form.setError`, but the message shown is still a translated key, never the API's text.
- **While pending, block a second submit and say so**: `busy` joins `formState.isSubmitting` with every mutation's `isPending`; `Button loading={busy}` disables it and sets `aria-busy`.
- **A form does not navigate**: it calls a callback the page passes (`onDone`-style), and the page decides what comes next.
- **Fields come from `shared/ui`**: `Field` (label bound by id, `aria-invalid`, `aria-describedby`, error with `role="alert"`, reveal toggle for passwords), `MoneyInput`, `DateField`, `SelectMenu`, `SearchInput`, `FileDrop`, `CopyField`, `Switch`; a raw `<input>` loses that wiring.
- **A one-time code uses `inputMode="numeric"` and `autoComplete="one-time-code"`** (`features/auth/components/totp-code-form.tsx`), so phones offer the code from the SMS or the authenticator.
- **Form values never go to logs, analytics properties, query params or browser storage** when they touch credentials or money; analytics carries the kind of action (`track('member_invited', { role })`), not what was typed.
