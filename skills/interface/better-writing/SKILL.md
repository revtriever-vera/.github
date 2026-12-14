---
name: better-writing
description: Interface copy, from labels and errors to empty states and confirmations.
---

Copied from jakubkrehel/skills@672ae44 `skills/better-writing/` (MIT, licence in `skills/LICENSE-jakubkrehel-skills` of this repository). Changed here: this file condensed to the rules and a router, the detection table moved to `checklist.md`, a note on Vera added; the sibling files are unchanged.

# Writing

Writes and reviews interface copy (labels, errors, empty states, confirmations) and the terms that run through it, matching the product's existing voice. A deliberate brand voice is not a defect: raise a departure from plain language only when it creates inconsistency, ambiguity, translation risk or a tone the stakes don't support. Rewording to your taste is not a finding.

Owned elsewhere: rendering (case transforms, truncation, punctuation characters) → `better-typography`; error markup, announcements, accessible-name attributes → `better-accessibility`; room for longer translations → `better-layout`.

**In Vera.** The product speaks pt-BR first; every string is a key in `vera-fe/src/shared/lib/i18n/resources/{pt-BR,en}/<namespace>.json`, written in both. `tone.spec.ts` rejects known slips in pt-BR (`!`, a spaced em dash, "jornada", "inteligente", "descubra", "de verdade" and more: read the list). The examples below are English; apply the same rules to the pt-BR copy.

## First, inventory the existing strings

Before writing or reviewing, read the copy around the change: find the dictionaries the screen uses, list the noun for each object and the verb for each action ("projeto" or "carteira", "Excluir" or "Remover"), and note the case per element type. New copy uses those terms; a synonym is a finding only where one thing gets two names.

## Rules

- **One voice, one vocabulary.** A local edit does not invent a new voice; a flow keeps one verb per step ("Continue" or "Next", not both). Tone follows the stakes: warm in success, onboarding and empty states; neutral in routine actions and settings; calm and plain in errors and destructive confirmations; serious and explicit about data loss and security.
- **Address the reader directly** ("you", never "the user"); "we" in errors reads as deflection. Possessives sparingly; never mix "My" and "Your" in one flow.
- **Plain words.** A tired reader gets it on the first pass; delete every word that does no work; no idioms or humor that won't translate; no unnecessary gender; "tap", "click" or "select" to match the device.
- **Build strings whole.** Never assemble a sentence around a variable; one message with placeholders and the locale's plural rules; numbers, dates and lists through `Intl`. → [patterns.md](patterns.md#plurals-and-placeholders), [locale formatting](patterns.md#locale-formatting)
- **Verb-first buttons** naming the action ("Save draft"), never "OK"; an icon-only button's name names the action, not the glyph.
- **Links describe their destination** ("Read the billing docs", never "Click here"); suffix each "Learn more".
- **One capitalization policy** per element type; sentence case where the project has none.
- **Settings describe the ON state** ("Send read receipts"), and link straight to a referenced setting instead of describing the path.
- **Errors say how to fix it, next to where it broke**: "Choose a password with at least 8 characters", not "Too short". No blame, no "oops", no exclamation marks; hints phrased positively; known requirements shown as helper text before input; an error that keeps firing means the interaction needs redesign.
- **Undo beats confirmation** for frequent reversible actions ("Project archived. Undo"). Confirm only the irreversible, the shared or the bulk: the title names action and object ("Delete 'Q3 report'?", never "Are you sure?"), the body says what is lost with counts, buttons are verb plus object; type the name for an account or workspace. → [patterns.md](patterns.md#destructive-flows)
- **Empty states point forward**: what this place is, how to fill it, one next action; a filtered empty state names the query and offers to clear it. Never park lasting information in an empty state. Loading, saving and success copy → [patterns.md](patterns.md#status-copy)
- **Placeholders show an example** in the accepted format, never an instruction.

## Before you finish

Walk [checklist.md](checklist.md) over the change. Check every label against the action it invokes, every error for a stated fix, every term against the inventory, in the dictionaries as well as the components. Strings from the API you could not see are `Not verified`. A standalone review takes its severity and format from [reporting.md](reporting.md).
