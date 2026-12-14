---
name: better-motion
description: Motion and animation, whether to animate and with what timing.
---

Copied from jakubkrehel/skills@672ae44 `skills/better-motion/` (MIT, licence in `skills/LICENSE-jakubkrehel-skills` of this repository). Changed here: this file condensed to the rules and a router, the Motion-library sections moved to `motion-library.md` and the detection table to `checklist.md`, a note on Vera added; the other sibling files are unchanged.

# Motion

The first question is whether to animate at all, and the answer is often no: add motion where the request asks for it or a rule here calls for it, and removing an animation is a valid fix. The press scale, icon cross-fade, stagger and spring values are exact (`0.96` is not `0.95`); the duration, scale and distance tables are desktop starting points, adjusted by eye for size and distance (full-screen mobile transitions run longer and farther). Keep the project's library, tokens and curves; a consistent project convention, a value included, is not a finding, while the same detail done two ways is.

Owned elsewhere: the reduced-motion requirement, pause controls, drag alternatives → `better-accessibility`; surfaces, icon weight and color, hover gating → `better-ui`; the layouts an animation moves between → `better-layout`.

**In Vera.** `vera-fe` has no motion library: motion is CSS transitions and the few keyframes in `src/index.css` (only `.balloon-in`, `.toast-in` and `.toast-out` carry a `prefers-reduced-motion: reduce` override; transitions use `motion-safe:`/`motion-reduce:` per class). Read [motion-library.md](motion-library.md) only if Motion (`motion/react`) is in use or being added. Vera has no theme switch, so the theme-switch recipe does not apply.

## Rules

- **Frequency decides whether it moves.** Keystrokes, row hovers and tab content change instantly or within `150ms` on `opacity`/`background-color` (a tab indicator may still travel). A menu opened many times a day (context, command) animates only its close. Expressive motion is for rare moments (first load, success, empty). Every animated change also leaves a static cue (color, icon, label). → [transitions.md](transitions.md#high-frequency-motion)
- **Transitions, not keyframes, for interactive state**: they retarget when the user reverses mid-flight; keyframes are for sequences that run once. → [transitions.md](transitions.md)
- **Duration follows size**: tooltip and small elements `150ms`, dropdowns and menus `250ms`, modals, drawers and panels `350–450ms`; an exit runs shorter than its enter (`250ms` open → `150ms` close).
- **Easing.** Enters, exits and state changes `ease-out`; loops `linear`; things with physical weight (a sheet, a drag settling, a slider thumb) a spring. Never a spring on color or opacity. Without a library, stand in for a spring with `cubic-bezier(0.2, 0, 0, 1)` at the same duration.
- **Scale shrinks as the element grows.** Tooltip or dropdown enters from `0.96`–`0.97`; modal or panel from `0.98`–`0.99` and exits to `0.99`.
- **Scale from the trigger**: `transform-origin` toward the opener (Radix publishes it as a CSS variable); a corner badge from its corner; a centered dialog keeps the center. → [enter-exit.md](enter-exit.md#origin-from-the-trigger)
- **Travel only far enough to show direction**: text swap `4px`, page `8px`, most elements `8–32px`, sheets up to `70%` of their own size; away from the trigger, from the side it opened.
- **Press scales to `0.96`** over `150ms` `ease-out`; a disabled control never scales; offer an opt-out through the component's variant API. → [transitions.md](transitions.md#scale-on-press)
- **Stagger only infrequent entrances**: semantic chunks `100ms` apart, each with opacity, `4px` blur and `12px` `translateY` over `300ms` `ease-out`. → [enter-exit.md](enter-exit.md)
- **Exits are shorter and smaller**: opacity, `4px` blur, a fixed `-12px` `translateY`, `150ms` `ease-out`; slide fully out only when the destination means something (a drawer closing); remove instantly when motion adds nothing. → [enter-exit.md](enter-exit.md#exit-animations)
- **Contextual icon swaps cross-fade** (play/pause, copy/copied): scale `0.25`→`1`, opacity `0`→`1`, blur `4px`→`0`; without a library keep both icons in the DOM, `300ms` `cubic-bezier(0.2, 0, 0, 1)`. → [icon-transitions.md](icon-transitions.md)
- **Animated height measures the content**: a `ResizeObserver` on an inner wrapper, the outer element animates to that number; give the first state a fixed height; skip it where content changes every keystroke. → [layout-animation.md](layout-animation.md#animated-height)
- **Reduced motion.** Movement, blur and enter/exit scale run only under `prefers-reduced-motion: no-preference`, replaced by an opacity cross-fade under reduce; the press scale stays. A global stylesheet reset counts for CSS, never for a Motion component. → [transitions.md](transitions.md#reduced-motion-fallback)
- **Transition only what changes**: name the properties, never `all`; animate `transform`, `opacity`, `filter`, `clip-path` (measured height is the one layout property worth it). `will-change` only after you have seen a stutter or a `1–2px` shift, naming the property, never `all`. → [performance.md](performance.md)
- **Slow it down before calling it done**: replay at a tenth of the speed, fix what shows, check again at full speed. → [slow-motion.md](slow-motion.md)

## Before you finish

Walk [checklist.md](checklist.md) over the change. Verify without a browser: every animated state's properties, duration, easing and origin. With one: walk each state, reverse it mid-flight and replay it slowed. Report what you could not run as `Not verified`. A standalone review takes its severity and format from [reporting.md](reporting.md).
