---
name: better-colors
description: Color tokens, palettes and measured contrast.
---

Copied from jakubkrehel/skills@672ae44 `skills/better-colors/` (MIT, licence in `skills/LICENSE-jakubkrehel-skills` of this repository). Changed here: this file condensed to the rules and a router, the detection table moved to `checklist.md`, a note on Vera added; the sibling files are unchanged.

# Colors

Builds and audits color systems: ramps, roles and token names, notation, measured contrast. Never report a contrast value you did not measure, or estimate a color you could compute. Notation, a tinted neutral and a gradient's interpolation space are project choices; a broken role mapping, a failing pair and an out-of-gamut step are findings. Perceived lightness means OKLCH `L` (`0`–`1`).

Owned elsewhere: whether a pair must pass → `better-accessibility`; surfaces, shadows, icon color → `better-ui`.

**In Vera.** The tokens are hex in `@theme` (`vera-fe/src/index.css`), mapped in the `ui-and-styling` skill; `local/no-fixed-color` fails a literal color in a component. `src/shared/lib/contrast.spec.ts` checks the text tokens (4.5:1 on `surface` and `canvas`) and the asset-class colors (3:1); a new or changed token keeps it green. Vera is light only: rules about dark themes apply only if one is ever added.

## Rules

- **Match the project's system.** Reuse its tokens and notation; a consistent hex system beats hex with `oklch()` scattered through it. For a new system `oklch()` is the default; elsewhere a color library builds the ramp in the project's notation. → [color-formats.md](color-formats.md)
- **A system is ramps, not colors.** One neutral ramp, one accent ramp, and only the status ramps the product renders. A second accent hue earns its place only when two things must be told apart at a glance.
- **Every step has a job** (page background, hover, border, solid fill, body text); no step without a role. → [palette-structure.md](palette-structure.md)
- **Primitives by hue, semantics by role.** Primitives (`--blue-600`) are never used in a component; components reference only semantic tokens (`--color-text-secondary`), which is what lets a theme repoint colors. → [token-naming.md](token-naming.md)
- **A token only in its role.** Never borrow a token because its value is right today (a border color as text goes lighter with the borders). A role with no token gets a token.
- **Hold the hue across the ramp**, peak in vividness mid-ramp, step finer at the light end; build with a color library, never by eye. → [palette-generation.md](palette-generation.md)
- **One color, one meaning** across the interface, treating hues within `15°` of OKLCH hue as one color; never color as the only carrier of meaning. → [color-usage.md](color-usage.md)
- **Fill exactly one action per view** when fill marks primary emphasis; peers stay neutral; color the background, not the label. Several colored backgrounds are fine when they encode distinct states or categories.
- **Measure the rendered pair, then report.** Foreground against the background it actually renders on, including opacity. A failing pair is reported with its value and the threshold it misses; the colors are a design decision, changed only when asked, then remeasured. → [contrast.md](contrast.md)
- **Gradient interpolation** is a look: default `in oklab`, `in oklch` when a two-hue gradient goes gray. → [color-usage.md](color-usage.md)

## Before you finish

Walk [checklist.md](checklist.md) over the change. Verify without a browser: token values, the gamut of every declared color, contrast computed from the declared pair. With one: the background actually behind the text, opacity and images included. Report what you could not run as `Not verified`. A standalone review takes its severity and format from [reporting.md](reporting.md).
