---
name: better-accessibility
description: Accessibility of keyboard, focus, ARIA, forms, announcements and zoom.
---

Copied from jakubkrehel/skills@672ae44 `skills/better-accessibility/` (MIT, licence in `skills/LICENSE-jakubkrehel-skills` of this repository). Changed here: this file condensed to the rules and a router, the detection table moved to `checklist.md`, a note on Vera added; the sibling files are unchanged.

# Accessibility

Review with two walks: keyboard only, where every flow completes without a mouse; then screen reader, where every control announces a name, a role and its state. When unsure, take the platform default over a custom rebuild, and remove ARIA rather than add it. Write fixes in the project's styling system.

A finding cites a WCAG 2.2 A/AA criterion by number, a task an assistive-technology user cannot complete, or an escalation trigger in [reporting.md](reporting.md). Everything else (AAA, APG conventions, heading-outline purity, the 44px/40px targets) is a recommendation, never `HIGH`.

Owned elsewhere: contrast measurement → `better-colors`; text size, iOS input zoom, `lang` → `better-typography`; spacing between targets, sticky-chrome padding, RTL → `better-layout`; wording of labels, errors, alt text → `better-writing`; animation recipes → `better-motion`; hover styling, scroll containment → `better-ui`.

**In Vera.** `eslint-plugin-jsx-a11y` (recommended) already runs in `vera-fe`. `Field` binds the label, `aria-invalid` and `aria-describedby`; `Modal` sets `aria-modal`; check these primitives before hand-rolling the same. Every `aria-label` is a translation key.

## Rules

- **Native elements first.** `<button>` acts, `<a href>` navigates (Cmd/Ctrl/middle-click must work), never `<div onClick>`. → [semantics-and-aria.md](semantics-and-aria.md)
- **Disabled means unavailable.** Native `disabled`; `aria-disabled="true"` only when it must stay focusable, then block pointer, keyboard and form behavior in code and style it. → [semantics-and-aria.md](semantics-and-aria.md)
- **Visible focus.** Style `:focus-visible`, prefer the browser ring. A custom ring needs an explicit color reaching 3:1 against every adjacent color (1.4.11; a `2px` solid perimeter at a 3:1 change is the 2.4.13 AAA target); never `outline: none` without a verified replacement; keep system colors in forced-colors mode. A focused element is never fully hidden under sticky chrome (2.4.11). → [focus-and-keyboard.md](focus-and-keyboard.md)
- **Full keyboard support.** Every pointer interaction has a keyboard path, per the APG patterns: Escape closes overlays, arrows move inside composite widgets, Tab moves between widgets, Enter/Space activate. Only `tabindex` `0` and `-1`; roving tabindex in composites, `aria-activedescendant` when focus stays in an input. → [focus-and-keyboard.md](focus-and-keyboard.md)
- **Trap and restore focus.** Prefer `<dialog>` with `showModal()`; a custom overlay sets `inert` on the background plus `role="dialog"` and `aria-modal="true"`. Move focus in on open, back to the trigger on close. A client-side route change updates `document.title` and moves focus to the new view's `<h1>` or `<main>`. → [focus-and-keyboard.md](focus-and-keyboard.md)
- **Hit area.** 24×24 CSS px minimum (2.5.8) or an exception; aim for 44×44 touch and 40×40 desktop where density allows, extending with a pseudo-element. Extended areas never overlap; decorative layers get `pointer-events: none`. Every drag has a single-pointer alternative (2.5.7). → [hit-areas.md](hit-areas.md)
- **Label and type every control.** A `<label>` per input, never a placeholder as label, no dead zone between a checkbox and its text. Valid `autocomplete`, a descriptive `name`, the right `type`/`inputmode`; never block paste. → [forms.md](forms.md)
- **Errors that announce.** Validate on submit, never by disabling submit until valid (a destructive confirmation whose label states its one requirement may). Failing fields get `aria-invalid="true"` and `aria-describedby` to the inline error; focus the first invalid field. → [forms.md](forms.md)
- **Accessible names.** Icon-only buttons get a descriptive `aria-label`; the visible label text appears in the accessible name; `aria-hidden="true"` on decoration, never on something focusable.
- **Color plus a second cue** for status (1.4.1). Contrast thresholds: text 4.5:1 (1.4.3); large text (≥24px, or ≥18.67px bold) 3:1; UI boundaries, states and meaningful graphics 3:1 (1.4.11); inactive controls and logos exempt. `better-colors` measures; report a failing pair and leave the colors alone unless asked.
- **Reduced motion.** Movement, scale and blur only under `prefers-reduced-motion: no-preference`; opacity fades, spinners, instant changes and a brief press scale stay. Under reduce, slides and scales become cross-fades; parallax and autoplay stop. → [motion-and-zoom.md](motion-and-zoom.md)
- **Nothing the user needs runs on a timer.** Moving or blinking content past 5 s needs a pause control; auto-updating content always does (2.2.2). A toast with an action or an error stays until dismissed. → [motion-and-zoom.md](motion-and-zoom.md)
- **Announce dynamic content.** `aria-describedby` for field validation; a polite `role="status"` region, rendered empty before its text changes, for toasts and counts; `role="alert"` only for urgent untied errors. → [screen-readers.md](screen-readers.md)
- **Alt text by purpose**: decorative `alt=""`, informative describes the meaning, functional describes the action. → [screen-readers.md](screen-readers.md)
- **Structure is navigation.** Headings that describe their sections, one visible `<main>`, a skip link first when chrome precedes it.
- **Zoom and reflow.** Text survives 200% (1.4.4); the page reflows at 320px with no horizontal scroll (1.4.10); text containers use `min-height`. Never `maximum-scale=1` or `user-scalable=no`.

## Before you finish

Walk [checklist.md](checklist.md) over the change. Verify without a browser: names on every interactive element, keyboard handlers on non-native controls, focus styles, reduced-motion guards, labels bound to inputs. With one: tab the flow, read names and roles from the accessibility tree, confirm a visible focus indicator at every stop, run an automated audit. Report what you could not run as `Not verified`. A standalone review takes its severity and format from [reporting.md](reporting.md).
