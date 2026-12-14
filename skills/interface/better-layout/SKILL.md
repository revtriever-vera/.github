---
name: better-layout
description: Layout grouping, alignment, reading order and responsive structure.
---

Copied from jakubkrehel/skills@672ae44 `skills/better-layout/` (MIT, licence in `skills/LICENSE-jakubkrehel-skills` of this repository). Changed here: this file condensed to the rules and a router, the detection table moved to `checklist.md`, a note on Vera added; the sibling files are unchanged.

# Layout

Sets grouping, alignment, spacing and responsive structure, then stress-tests it by resizing, translating and mirroring it. The numbers below apply only where the project has no spacing scale; otherwise use its tokens. A finding needs a failure you can show (a clip, an overlap, a broken mirror, a misread group); a value that differs from these starting points is not one.

Owned elsewhere: hit areas, focus → `better-accessibility`; radius, shadows → `better-ui`; animation → `better-motion`; line length, truncation → `better-typography`; the words → `better-writing`.

**In Vera.** Spacing comes from the Tailwind scale and the tokens `page-x`, `page-y`, `section`, `top-bar` (`vera-fe/src/index.css`); check `PageContainer`, `PageHeader` and `ResponsiveRows` (a `Table` that folds on narrow screens) in `shared/ui` before building a page frame or a responsive table. `html` already sets `scroll-padding-top` for the sticky top bar. Every string ships in pt-BR and en, so test the longer one.

## Rules

- **Group with space, not lines.** Space first, background shapes second, separators last. The gap between groups is at least 2× the gap within one (`8px` inside → `16px`+ between). → [grouping-and-alignment.md](grouping-and-alignment.md#group-with-space-not-lines)
- **Controls look like controls**: a background shape, border, underline or a consistent zone such as a toolbar. → [grouping-and-alignment.md](grouping-and-alignment.md#keep-controls-distinct-from-content)
- **Align to a few shared edges**, one spacing step per nesting level (`16px` is a useful default). → [grouping-and-alignment.md](grouping-and-alignment.md#align-to-shared-edges)
- **Logical properties for anything that mirrors** (`margin-inline-start`, `inset-inline-start`, `text-align: start`); physical left/right only for physical geometry such as safe-area insets. → [grouping-and-alignment.md](grouping-and-alignment.md#logical-properties-for-anything-that-mirrors)
- **Order by importance.** The most important content near the top and leading edge; in a row, identity leads, metadata and actions trail. Visual order matches DOM order: never reorder with `order`, `row-reverse` or grid placement. → [grouping-and-alignment.md](grouping-and-alignment.md#order-by-importance)
- **One primary action per view**; past 3 secondary actions, a menu. Prefer a short view that links deeper over one that shows everything.
- **Hint at hidden content.** Off-screen or collapsed content has a visible cue (the next item peeking `16–32px`, a disclosure). A truncated value the user needs has a keyboard-reachable way to the full text. → [spacing-and-adaptivity.md](spacing-and-adaptivity.md#hint-at-hidden-content)
- **Borderless controls need clearance.** Without a density system: `12px` between bordered or filled controls, `24px` between the visible glyphs of borderless ones; less in compact layouts as long as hit areas never overlap. → [spacing-and-adaptivity.md](spacing-and-adaptivity.md#borderless-controls-need-more-clearance)
- **Inset buttons from the edges**: full-width buttons stay inside the margins (about `16px` on mobile) unless they follow platform chrome and safe areas. → [spacing-and-adaptivity.md](spacing-and-adaptivity.md#inset-buttons-from-the-edges)
- **Content bleeds, controls float.** Backgrounds and media reach the edges; controls and text stay in margins and safe areas (`env(safe-area-inset-*)` needs `viewport-fit=cover`). Content scrolls beneath sticky chrome, with `scroll-padding-block-start` set to its height. → [spacing-and-adaptivity.md](spacing-and-adaptivity.md#content-bleeds-controls-float)
- **Hold structure until it breaks.** Breakpoints come from content, not devices; prefer container queries for components; test the smallest and largest sizes first. → [spacing-and-adaptivity.md](spacing-and-adaptivity.md#hold-structure-until-it-breaks)
- **Plan for growth and clipping.** Translated strings grow, short ones most. Text containers take `max-width` and `min-height`, never a fixed width or height; rows wrap. A critical action never sits where resize, zoom or scroll clips it. → [spacing-and-adaptivity.md](spacing-and-adaptivity.md#plan-for-growth-and-clipping)

## Before you finish

Walk [checklist.md](checklist.md) over the change. Verify without a browser: logical properties, container and media queries against the supported widths, DOM order against visual order. With one: every supported width, 320px, 200% zoom and the RTL mirror. Report what you could not run as `Not verified`. A standalone review takes its severity and format from [reporting.md](reporting.md).
