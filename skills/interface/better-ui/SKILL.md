---
name: better-ui
description: UI polish of radius, shadows, borders, icons and hover states.
---

Copied from jakubkrehel/skills@672ae44 `skills/better-ui/` (MIT, licence in `skills/LICENSE-jakubkrehel-skills` of this repository). Changed here: this file condensed to the rules and a router, the detection table moved to `checklist.md`, a note on Vera added; the sibling files are unchanged.

# UI polish

Polish for surfaces and icons, applied once the interaction is sound; a polish finding never outranks a broken interaction. The values are exact (`oklch(0 0 0 / 0.1)` is not `0.15`, `1.5px` is not `2px`), except the optical nudges and the concentric-padding cutoff, which are judged by eye. Keep the project's library, tokens and density: a deliberate, consistent convention (no shadows, say) is a preference; the same detail done two ways is a finding.

Owned elsewhere: wrapping, figures, text spacing → `better-typography`; hit areas, keyboard, ARIA, reduced motion → `better-accessibility`; grouping, spacing, breakpoints, spatial RTL → `better-layout` (directional icon mirroring stays here); color tokens and contrast → `better-colors`; every animation → `better-motion`.

**In Vera.** Radius, shadow and icon choices come from the design system (`ui-and-styling`): `rounded-control`, `rounded-card`, `shadow-card`, `shadow-control`, `shadow-popover`, and `lucide-react` icons. Tailwind 4's `hover:` already compiles under `@media (hover: hover)`. Light theme only, so the dark-mode values below do not apply.

## Rules

- **Outer radius = inner radius + padding** (+ border) where nested surfaces share an even inset; past `24px` of padding or with deliberate asymmetry, treat them as separate surfaces with their own radius tokens. → [surfaces.md](surfaces.md)
- **Align optically where geometry looks off**: `2px` less padding on a button's icon side, a play triangle shifted toward its point, asymmetric glyphs fixed in the SVG. → [surfaces.md](surfaces.md#optical-alignment)
- **Shadows for elevation, borders for structure.** Replace a border that only creates depth with layered transparent shadows; keep borders on dividers, table cells, selected states and form inputs (3:1 boundary under `better-accessibility`). Under a shadow ring keep `border: 1px solid transparent`, since forced-colors mode drops every shadow. → [surfaces.md](surfaces.md#shadow-recipes)
- **Outline content images** with a `1px` inset outline in pure black at `0.1` (`oklch(0 0 0 / 0.1)`; white at `0.1` on dark), never a tinted neutral or the accent; skip transparent artwork. → [surfaces.md](surfaces.md#image-outlines)
- **Hover only on hover-capable pointers** (`@media (hover: hover)`), or `:hover` latches after a tap. Where a control draws its own pressed state, `-webkit-tap-highlight-color: transparent`.
- **Contain scroll in overlays**: `overscroll-behavior: contain` on scrollable dialogs, drawers, menus and side panels.
- **Icon stroke tracks the adjacent text weight**, `1.5px` at 400 to `2.5px` at 700; one icon library per surface. → [icons.md](icons.md)
- **One SVG recolored per state**: `currentColor`, states from color and opacity, outline by default and fill for active; under RTL mirror only icons whose meaning follows reading direction. → [icons.md](icons.md#icons-in-rtl)

## Before you finish

Walk [checklist.md](checklist.md) over the change. Verify without a browser: every state the component defines (hover, pressed, selected, loading, empty). With one: walk each state. Report what you could not run as `Not verified`. A standalone review takes its severity and format from [reporting.md](reporting.md).
