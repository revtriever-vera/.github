# Design system details — vera-fe

Reached from `ui-and-styling/SKILL.md`. `src/index.css` and `src/shared/ui/` are the source; this file is a map of them.

## Stack

Tailwind 4 (`@tailwindcss/vite`, `@import 'tailwindcss'` in `src/index.css`), Radix primitives, `lucide-react` icons, `class-variance-authority` for variants, `cn()` (`clsx` + `tailwind-merge`) from `@/shared/lib/cn`. Font: Nunito Variable (`font-sans` and `font-display`).

## Tokens (`@theme` in `src/index.css`)

- Neutrals and text: `canvas` (page), `surface`, `surface-muted`, `border`, `border-strong`, `content`, `content-muted`, `content-subtle`.
- Accent: `accent`, `accent-strong` (filled primary button), `accent-soft`, `accent-tint`, `accent-contrast` (text on accent).
- Status: `positive`, `caution`, `critical`, `info`, each with a `*-soft` background mixed over `surface`.
- Data: `class-1` … `class-12` (asset classes, each with `*-soft`), `chart-*` (line, simulated, grid, contribution, appreciation, unclassified), `asset-*`.
- Brand and partners: `revtriever`, `partner`, `facebook`.
- Shape and space: `rounded-control`, `rounded-card`, `shadow-card`, `shadow-control`, `shadow-popover`, `text-2xs`, and the spacing tokens `page-x`, `page-y`, `section`, `top-bar` (`px-page-x`, `gap-section`).

In `style`, use `var(--color-...)`. `local/no-fixed-color` (`eslint-rules/no-fixed-color.mjs`) fails on `bg-[#...]`, `[rgb(`, `[hsl(`, `[oklch(` inside `className` / `cn()` / `cva()` and on a literal color in a `style` color property.

`src/shared/lib/contrast.spec.ts` checks that the text tokens reach AA (4.5:1) on `surface` and `canvas`, the status tokens on their soft backgrounds, and the asset-class colors 3:1 against the surface.

`index.css` also holds the few keyframe animations (toasts, balloons) and their `prefers-reduced-motion: reduce` override; there is no motion library.

## Components

`src/shared/ui/` holds the primitives, each with its spec; list the folder for the current set. The ones most screens use: `Button`, `Field`, `MoneyInput`, `DateField`, `SelectMenu`, `SearchInput`, `Switch`, `SegmentedControl`, `Modal`, `ConfirmDialog`, `DropdownMenu`, `Tooltip`, `InfoHint`, `Disclosure`, `Card`, `Kpi`, `Money`, `Badge`, `StatusDot`, `Table`, `ResponsiveRows`, `Pager`, `TabNav`, `PillNav`, `Stepper`, `PageHeader`, `PageContainer`, `EmptyState`, `Alert`, `FailureAlert`, `Skeleton`, `SkeletonForm`, `SkeletonTable`, `Toast`, plus the billing gates (`PremiumGate`, `PremiumAction`, `QuotaMeter`, `AiLimitReached`). Shared strings the primitives need come from `ui-text.ts`.

## Button

`variant`: `primary` (default; `bg-accent-strong`), `secondary` (bordered surface), `ghost` (muted text), `danger` (`bg-critical`, destructive only). `size`, `block`, and `loading` (disables the button, sets `aria-busy` and shows a spinner).

## Toasts

`useToast()` from `@/app/providers/toast-provider`. Tones from `TOAST_TONES` (`shared/ui/toast.types.ts`): `positive` (3.2 s), `neutral` (4 s), `caution` (6 s), `critical` (stays until dismissed). A toast may carry a `detail` and one `action` (label plus handler, such as Undo). At most three stack.
