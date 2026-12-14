# Motion library rules

Moved from `SKILL.md` unchanged. They apply where the code animates with Motion (`motion/react`, `motion.*` or `m.*` components); `vera-fe` has no motion library today, so read this only when one is in use or being added.

## Springs take a duration and no bounce

Write a spring as `{ type: "spring", duration: 0.3, bounce: 0 }`, and bounce is always `0`. Use `0.3` for small swaps, `0.4` for a tab indicator and `0.45` for a drawer.

Where one surface shares a spring, set it once on `MotionConfig` and leave `transition` off the children. See [transitions.md](transitions.md#one-transition-for-the-surface).

## Skip state animations on first render

Set `initial={false}` on an `AnimatePresence` that wraps a state swap, so the default state does not animate in on mount. Never set it around an intentional entrance such as a staggered hero. See [transitions.md](transitions.md#skip-animation-on-page-load).

## One layoutId per shared element

Motion animates between two elements that share a `layoutId`, even when they render in different places with different sizes. Give each pair its own id. Unrelated elements that share one, such as list rows or two tab groups, animate into each other.

The two may be mounted together. Where the origin stays on the page, as a card does behind its dialog, Motion cross-fades them. Wrap the new element in `AnimatePresence` so it animates back to the origin on close.

Leave `initial` and `exit` off an element with a `layoutId`, because they run during the move. Pass a value that differs between the two states, such as `borderRadius`, through `animate` and never a class. See [layout-animation.md](layout-animation.md).

## Choose the AnimatePresence mode by where the children sit

| Mode | Use |
| --- | --- |
| `sync`, the default | The children occupy different places and can animate at once |
| `wait` | The new child may enter only after the old one has left |
| `popLayout` | The children cross-fade in the same place |

A child that swaps for another carries a `key` that changes with the state, because the key change is what runs the exit and the enter. A single child that mounts and unmounts needs none. See [layout-animation.md](layout-animation.md#presence-modes).

## A drag ends where you decide

A row that snaps open and closed sets `dragMomentum={false}`, so it lands on a snap point and never where velocity throws it. Set `dragConstraints` to the outermost snap points and `dragElastic` to `0.05`. On release, animate to the nearest snap point with a spring. The commit threshold is half the distance to that point. See [drag.md](drag.md).

Prefer Motion's gesture props over hand-wired pointer events. `whileTap` also fires on the Enter key, and `whileHover` ignores touch. The table is in [drag.md](drag.md#gesture-props).

## Load only the Motion features in use

Where the project wraps the app in `LazyMotion`, use the `m` components from `motion/react-m` and check which feature set it loads. Shared layout animation and drag need `domMax`, and do nothing under `domAnimation`. The feature sets are in [performance.md](performance.md#lazy-motion).
