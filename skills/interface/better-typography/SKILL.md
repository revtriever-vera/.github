---
name: better-typography
description: Typography, from type scale and line-height to figures, wrapping and truncation.
---

Copied from jakubkrehel/skills@672ae44 `skills/better-typography/` (MIT, licence in `skills/LICENSE-jakubkrehel-skills` of this repository). Changed here: this file condensed to the rules and a router, the detection table moved to `checklist.md`, a note on Vera added; the sibling files are unchanged.

# Typography

Sets and reviews how text renders, writing every fix in the project's styling system; the [cheat sheet](css-cheat-sheet.md) gives the Tailwind form of declarations with no obvious utility. Some values are exact and a miss is a finding: unitless line-height, weight `400`+ below `18px`, a 60–75 character measure, `16px` inputs on iOS, `tabular-nums` on changing values. Letter-spacing, pairing and scale ratios are heuristics, reported only where they break the project's own scale. Never propose a new typeface unless the task asks for one.

Owned elsewhere: the words → `better-writing`; heading semantics → `better-accessibility`; spatial RTL → `better-layout`; contrast is measured by `better-colors` and judged by `better-accessibility`.

**In Vera.** One family, Nunito Variable (`font-sans` and `font-display`), antialiased on the root, `<html lang="pt-BR">` with i18n keeping `lang` in sync. Money goes through `Money`, which applies the `numeric` utility (`tabular-nums`); use `numeric` on any other changing figure. `text-2xs` (11px) is a design-system token: keep it to the dense labels it already serves rather than reporting it.

## Rules

- **Fewer fonts, sizes and weights**; rarely more than three fonts. Weight and size carry hierarchy. Below `18px` use `400`+; `100`–`300` only at `28px`+. → [choosing-fonts.md](choosing-fonts.md)
- **Load every face the design uses**; synthesized weights distort. Disable synthesis only for the unwanted mode, after checking the fallback. → [variable-fonts-and-opentype.md](variable-fonts-and-opentype.md#disable-synthesis-narrowly)
- **Properties over raw tags**: `font-weight: 650`, `font-variant-numeric: tabular-nums`; leave `font-optical-sizing: auto`; raw tags only for custom axes and features with no property. → [variable-fonts-and-opentype.md](variable-fonts-and-opentype.md)
- **A small type scale**, each size paired with its line-height and weight; on a team, name sizes by use. Heading sizes descend with level and never fall below body text (except a deliberate overline). → [spacing-and-sizing.md](spacing-and-sizing.md#type-scale)
- **Line-height by role, unitless**: display `1.1`, headings `1.2`–`1.3`, body `1.5`–`1.6`; anything wrapping to three or more lines at least `1.4`. → [spacing-and-sizing.md](spacing-and-sizing.md#line-height-for-wrapping-text)
- **Letter-spacing in `em`**: headings `24px`+ take `-0.01em` to `-0.02em`, uppercase labels `≤14px` take `0.05em`, body `0`. Never `font-kerning: none`.
- **Cap the measure** at 60–75 characters for long-form text. → [wrapping-and-punctuation.md](wrapping-and-punctuation.md#measure-line-length)
- **Wrap deliberately**: `text-wrap: balance` on headings and short descriptions (never paragraphs), `pretty` on paragraphs, `overflow-wrap: break-word` where a long token could escape, `nowrap` on labels and badges. Interface text is `text-align: start`.
- **Tabular numbers on changing values** (timers, counters, prices, numeric columns); prose figures stay proportional.
- **Truncate with a way back**: `truncate` for one line, `line-clamp-*` for several; the way to the full text is `better-layout`'s.
- **Natural case, typographic punctuation.** Store text in natural case and set case with `text-transform`; render curly quotes, en dashes, `…` and non-breaking spaces (code keeps straight quotes). → [wrapping-and-punctuation.md](wrapping-and-punctuation.md#smart-punctuation)
- **Underlines from the font** (`text-underline-position` and `text-decoration-thickness: from-font`); dotted marks extra information; only underline color animates reliably. → [details-and-accessibility.md](details-and-accessibility.md#underlines)
- **Inputs at `16px` on mobile**, or iOS zooms the page: size up on mobile (`text-base sm:text-sm`) or keep `16px` and scale; ask which the design wants. → [details-and-accessibility.md](details-and-accessibility.md#forms-and-editable-text)
- **Size floors**: long-form body `16px`; inputs and menus `14px`, captions `13px`, rarely below `12px`; `font-size` in `rem`.
- **Font smoothing once on the root**, never per component.
- **Language and direction**: `lang` and `dir` set where they change; a mixed-direction value in `<bdi>`. → [wrapping-and-punctuation.md](wrapping-and-punctuation.md#internationalization)
- **Trim text boxes** in buttons and badges with `text-box: trim-both cap alphabetic` as an enhancement. → [spacing-and-sizing.md](spacing-and-sizing.md#text-trimming-with-text-box)
- **Decorative text in CSS, not images**, and text stays selectable; `user-select: none` only on drag or gesture surfaces. → [details-and-accessibility.md](details-and-accessibility.md#decorative-text)

## Before you finish

Walk [checklist.md](checklist.md) over the change. Verify without a browser: declared size and weight per heading level, line-height and units, the measure, truncation against realistic string lengths. With one: computed values, and a resize with real content for wrapping, lone last words and truncation. Report what you could not run as `Not verified`. A standalone review takes its severity and format from [reporting.md](reporting.md).
