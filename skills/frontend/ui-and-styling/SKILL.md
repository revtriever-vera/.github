---
name: ui-and-styling
description: Build or style vera-fe UI, add user-facing text or a translation key, format money or dates.
---

# UI & styling — vera-fe

Vera's design system lives in `vera-fe`: the tokens in `src/index.css` and the components in `src/shared/ui/`. Where a generic `better-*` rule disagrees with it, the design system wins; a finding against the design system itself is reported, not fixed. The lint already fails a literal color in a class or `style` (`local/no-fixed-color`), a literal string in JSX (`i18next/no-literal-string`) and the `jsx-a11y` recommended rules.

## Design system

- **Light theme only.** `html` sets `color-scheme: light` and there is no `.dark` variant: do not add `dark:` classes or a second palette.
- **Tokens, never colors.** Semantic tokens (`bg-surface`, `text-content-muted`, `border-border`, `bg-critical-soft`) re-skin everything from one place; a hand-picked color drifts from the palette the first time it changes. A genuinely new color enters `@theme` as a token named for its role, and its text pairs pass `src/shared/lib/contrast.spec.ts`.
- **Reuse `src/shared/ui/` first**, imported per file (`@/shared/ui/button`; there is no barrel). Variants come from `cva` with a hand-annotated type, classes merge with `cn()`. A new primitive is generic (no domain knowledge), has its spec and appears in `routes/_dev/ui.tsx`.
- **Four states on every async view**: loading (a skeleton shaped like the content), empty (`EmptyState` with the action that fills it), error (`Alert` / `FailureAlert`, with retry when useful) and content.
- **One primary action per view.** `Button` variants: `primary` (the one next step), `secondary`, `ghost`, `danger` (destructive only).
- **Feedback.** A destructive action goes through `ConfirmDialog` naming the consequence. Toasts use `useToast().show({ tone, title })` with `positive`, `neutral`, `caution` or `critical` (critical stays until dismissed); success toasts say in the past tense what happened.
- **Accessibility the lint cannot see**: an icon-only button gets a translated `aria-label`, a decorative icon `aria-hidden="true"`.

## Text is always a translation key

Vera ships in pt-BR and en (the rule and why are in `conventions`). `i18next` + `react-i18next`, static dictionaries in `src/shared/lib/i18n/resources/{pt-BR,en}/<namespace>.json`, one namespace per feature.

- Add every key to both locales in the same PR (`parity.spec.ts` fails otherwise). Keys are type-checked against the pt-BR file.
- pt-BR copy follows the product's voice, and `tone.spec.ts` rejects the known slips (`!`, a spaced em dash, words like "jornada" or "inteligente").
- Never concatenate translated fragments: one key with interpolation (`{{name}}`) and plural forms (`_one` / `_other` with `count`).
- Text outside JSX (toast titles, helpers, error maps) is not caught by the lint: still use `t`, passing it in as `TFunction<'ns'>`.

## Money and dates

Format through the helpers with the resolved locale (`useLocale()`) and the data's own currency, never a hard-coded `'pt-BR'`, `'BRL'`, `toFixed` or a hand-built `R$`. Money is an integer in minor units: `<Money amountMinor currency />` or `formatCurrency(cents, currency, locale)`. Dates go through `shared/lib/format/date.ts`; a date-only value (`YYYY-MM-DD`) is a civil day and is formatted in UTC (`formatIsoDate`), or the browser's zone shifts it by a day.

Read [references/i18n.md](references/i18n.md) when adding a namespace, naming keys, or touching locale resolution or the lint's attribute list. Read [references/design-system.md](references/design-system.md) for the token names, the component inventory and the toast and button details.
