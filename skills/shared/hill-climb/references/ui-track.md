# UI track: references, capture and checks

Read this when the hill-climb target is a screen, a prototype or a page someone looks at.

## References, privacy first

- Three to five clean screenshots of the target's real surfaces: the first-use or empty state, a dense state, the interactive states, a secondary panel and the 390px width. Fewer invite literal copying; more dilute the judge's attention.
- Take them from Vera itself on the local stack, from screenshots the maintainer supplies, or from official public screenshots of other products. Respect sign-in: never bypass a login or a CAPTCHA.
- Store them in a local folder outside every repository and worktree (the session's scratch folder), with a short `README.md` saying what to absorb from each capture and what not to clone. Vera keeps its own typography, palette and brand.
- A capture from a signed-in account stays local: never in a repository, an issue or a PR. The repositories are public.

## Deterministic capture

- Use the machine's browser tool in a context of its own; close the tabs you open.
- Fix the scene list at Round 0: routes, empty, dense and interactive states, desktop (`1440×900`) and mobile (`390×844`), with synthetic data and no real person in it. Vera has one light theme; don't add a dark one.
- Keep the Round 0 screenshots untouched for the final before and after comparison.

## Checks before a judge round

In the real browser, before spending judges:

- no console error or runtime exception;
- no horizontal overflow at desktop or mobile width;
- the expected fonts and design-system tokens loaded, with no hardcoded value outside the tokens;
- readable contrast;
- touch targets of at least 44px on mobile;
- the repo's `verify`, the specs of the change and the build green.

## Guard against grayscale drift

Over long UI loops, judges tend to drain color, contrast and personality until everything looks flat and generic. Declare the brand invariants (palette, primary action color, typography, radii, the "vera" wordmark) as constraints for both the builder and the judge's rubric. Ask each judge what the screen already does well and to flag when it starts to feel washed out or template-like.

## The human checkpoint

At the end, put Round 0 and the final side by side across the key scenes, with numbered callouts on the main improvements, next to the score table by round and judge, so the maintainer can judge the difference in seconds.
