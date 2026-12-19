---
name: ui-and-styling
description: Design system and i18n in vera-fe: semantic tokens, shared/ui components, screen states, translation keys and namespaces, locale and money or date formatting. Use when building UI, styling, adding text the user reads or a translation key, or formatting money, numbers or dates.
---

# UI & styling — vera-fe

Tailwind 4 with tokens in `src/index.css`, Radix primitives, `lucide-react` icons, `cva` variants and `cn()` (`@/shared/lib/cn`). The lint already fails literal colours in classes, `cn()`, `cva()` and `style` (`local/no-fixed-color`), literal text in JSX and in user-facing props (`i18next/no-literal-string`), and the `jsx-a11y` recommended rules; `src/index.css.spec.ts` guards the core tokens and the absence of a dark mode, `src/shared/lib/contrast.spec.ts` the contrast of text and class tokens, and `resources/parity.spec.ts` that pt-BR and en carry the same keys. What they cannot judge:

- **A colour has a purpose before it has a value**: use the semantic token (`bg-surface`, `text-content-muted`, `text-critical`, `bg-class-3-soft`), and a genuinely new colour enters `@theme` in `index.css` as a named token, never as a one-off; in `style`, `var(--color-…)`.
- **There is one light theme and no dark mode**, on purpose (the spec forbids `.dark` and `@custom-variant`); do not branch a component on theme.
- **Look in `src/shared/ui/` before creating a component**, import it per file (`@/shared/ui/button`), and add a new one to the gallery in `features/dev/pages/ui-gallery-sections.tsx` (served at `/_dev/ui` in dev only). A component there knows no domain.
- **Variants come from `cva`, annotated by hand** like `buttonVariants` in `shared/ui/button.tsx`.
- **Every data screen has four states**: a skeleton shaped like the content, an `EmptyState` with the action that fills it, an error (`Alert` or `FailureAlert`) with a way to retry, and the content.
- **An icon-only button gets a translated `aria-label`, a decorative icon `aria-hidden`**; the lint checks that an attribute exists, not that a person understands it.
- **A destructive action goes through `ConfirmDialog` naming the consequence**; a toast (`useToast().show({ tone, title })`) says what happened in the past tense, and a `critical` toast stays until dismissed.
- **Every string a person reads is a key in both locales in the same PR**, including those outside JSX that the lint does not see (toast titles, helpers that take `t: TFunction<'<ns>'>`); never concatenate translated pieces, use interpolation and the `_one`/`_other` plurals.
- **Follow the key style of the namespace you edit**: one file, one style.
- **The locale is resolved, never assumed**: `useLocale()` gives the active one (user, then browser, fallback pt-BR, in `resolveLocale`), and `I18nProvider` keeps `<html lang>` in sync.
- **Money is an integer in the minor unit plus its currency**, shown with `<Money amountMinor currency />` or `formatCurrency(cents, currency, locale)` (`shared/lib/format/currency.ts`), never `toFixed` or a hand-written `R$`; typed money goes through `MoneyInput`.
- **Dates and numbers go through `shared/lib/format/`** (`formatDate(date, locale, timeZone)`, `formatIsoDate`, `formatNumber`) with the resolved locale; a civil date (`YYYY-MM-DD`) goes through `formatIsoDate` or `formatIsoDayMonth`, which format it in UTC, because `new Date(iso)` shown in local time is the previous day west of UTC.
- **Code vocabulary is English** (`netWorth`, `expense`, per the `conventions` glossary); the pt-BR words live only in the dictionaries.

Adding a namespace, the i18n files and their registration: `references/i18n.md`.
