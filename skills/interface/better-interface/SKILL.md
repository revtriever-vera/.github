---
name: better-interface
description: Review a whole screen or flow across every better-* domain.
---

Copied from jakubkrehel/skills@672ae44 `skills/better-interface/` (MIT, licence in `skills/LICENSE-jakubkrehel-skills` of this repository). Changed here: a change review is run by the agent, not handed to the user; this file condensed, the detection table moved to `checklist.md`, a note on Vera added.

# Interface review

Orchestration is all this skill owns: it routes the interface to each `better-*` skill, collects their evidence and consolidates one ranked verdict. A change (branch, PR, commit range, uncommitted work) goes to `interface-review`, which resolves the scope and hands the review back here; never guess a diff yourself. On a change review, the cap and the verdict cover only `Introduced` and `Regression` findings, so a change whose findings are all `Pre-existing` is an `Approve`.

Evidence, not taste: press hard on the escalation triggers and leave deliberate project choices alone. A density, radius or voice you merely disagree with is not a finding. `Approve` means you inspected what you claim to have inspected.

**In Vera.** The working contract has the agent run `interface-review` before the PR of any change a person sees and fix the `HIGH` findings that change introduced. The design system in `vera-fe` (`ui-and-styling`) wins over generic advice; a finding against the design system itself is reported, not fixed. Preview with `npm run dev`; `routes/_dev/ui.tsx` shows the primitives.

## Steps

1. **Resolve the scope** (screen, flow, feature or repository) and state it. Cover it in every domain, including its empty, loading, error and narrow-width states. Too large to inspect credibly: narrow to one complete flow (the one the request centers on, else the entry path every user passes), state the boundary and what it excluded.
2. **Recon.** Identify the framework, styling system, component library, tokens, viewports and preview or test commands; write every fix in that idiom. Read what the project wrote about its interface (`AGENTS.md`, `CLAUDE.md`, design-system docs) and name what you found. A documented convention settles taste but never excuses a trigger; when a guideline or shared token causes a finding, report it once against that source.
3. **Load every domain skill and review in this order**, so foundations are not hidden by polish: `better-accessibility`, `better-layout`, `better-writing`, `better-typography`, `better-colors`, `better-ui`, `better-motion`. Take each one's principles, references and verification checks; its severity ladder and format are replaced by this file's. A skill that cannot load makes its domain `Not reviewed`, never recreated from memory. An issue two skills seem to cover goes to the owner of the underlying rule.
4. **Verify what can be verified.** Run the safe checks the project offers; inspect the rendered interface when runtime or visual judgment matters, and report the command or interaction and its result. A check you cannot run is `Not verified`, never a finding.
5. **Report** in [review-format.md](review-format.md), after walking [checklist.md](checklist.md).

## Evidence and severity

Every finding cites `path/to/file:line` and shows the current code. A result that follows from declared values (a fixed `384px` panel at 320px) is a source finding; a runtime-dependent visual claim needs the render; a screenshot alone cannot support a code finding.

- `HIGH`: blocks a task, misleads, hides content or controls, risks data loss, or is a repeated systemic failure.
- `MEDIUM`: meaningfully harms comprehension, efficiency, adaptability or consistency.
- `LOW`: isolated polish.

Within a severity, rank by reach and by how much one fix buys: a token or shared-component fix outranks the same symptom in one leaf.

**Escalation triggers**, `HIGH` on sight once the owning skill confirms them, ranked above every other finding and exempt from the cap (list every one: a cap may shorten a report, never hide a blocker):

- an interactive control with no accessible name;
- a keyboard-reachable control with no visible focus indicator;
- a control or path reachable by pointer but not by keyboard;
- motion or autoplay that ignores `prefers-reduced-motion`;
- content or a control clipped, overlapped or unreachable at 320px width or 200% zoom;
- body or control text failing its contrast ratio;
- state or meaning carried by color alone;
- a destructive action with no confirmation, undo or distinct treatment;
- truncated content with no way to the full value;
- content past a scroll edge or behind a disclosure with no visible cue;
- an error that names no way to recover;
- a semantic color used against its meaning (danger hue on a safe action);
- a state change carried by motion alone.

If an owning skill is unavailable, mark that domain `Not reviewed`, name it and go on; recreating its rules from memory or claiming holistic coverage hides the gap.

## Prefer the cheaper fix

Take the earliest that works: **delete** (a separator space could carry, an animation on a frequent interaction, redundant ARIA), **use the platform** (native element or focus ring), **reuse** an existing token or step, **correct the value** the owning skill gives, and only then **add**. Code under review that adds what a deletion would fix is itself a finding.

One root cause is one finding with every location in its row; at most 15 findings, never padded. A review is read-only unless the user also asks for the fixes; then the report is the change scope and verification reruns after.
