# Design

## Context

- Settings blocks: button.css (lines 30-32) and pagination.js (line 184) show the target shape: `--_sm-height: var(--kakao-button-sm-height, 36px);` inside the block, and `:host([size="sm"]) { --_height: var(--_sm-height); }` outside. The 11 form components put `var(--kakao-<name>-sm-height, 36px)` straight into the size rule, outside the block. The construction server, the exporter and the manifest only read the block.
- Slotted resets: page rules beat `::slotted()` unless the shadow rule is `!important` (cascade order for normal declarations across the shadow boundary). dialog, aside-sheet, floating-window and description-list already use it.
- Form reset: text-input records its default once at first connect (text-input.js:336-337), while date-input re-reads the attribute at reset (date-input.js:574-578). The component-conventions "Form reset" requirement says "the value it had when it was first connected".

## Goals / Non-Goals

**Goals:**
- The default look of every component is pixel-identical before and after (except where a page heading style was leaking in, which is the bug).
- One pass over the FIRST_FRAME strings, so each frame is regenerated once.

**Non-Goals:**
- slider form association (CONS-09) and a shared `_pending` helper (CONS-06): separate changes if wanted.
- Changing the Form reset rule itself.

## Decisions

1. **Private names follow button's pattern:** `--_sm-<prop>` / `--_lg-<prop>` in the block, with the public `--kakao-<name>-sm-<prop>` as the first fallback layer. The construction pages pick the new rows up automatically from the block. Each page is checked by opening it.
2. **`!important` on margin always, and on font and colour only where the component sets them.** A blanket `font: inherit !important` would stop a page from deliberately bolding a card title. The audit lists the exact selectors (card.js:242, accordion.js:244/246, alert.js:206, settings-group.js:269-270/495, error-summary.js:203). Each gets a comment saying why, in the same words as dialog's.
3. **Form reset records `_defaultValue` at first connect** (or at the first `value` set before connect, matching text-input) and `formResetCallback()` restores it. *Alternative:* native semantics, where reset goes to the current `value` attribute. Rejected for now: the spec already decided "first connected", and four fields follow it. If native semantics is wanted, change the spec in its own change for all ten fields at once.
4. **Pixel check, not just a visual skim:** `tools/visual-check.js` before and after on every touched demo, comparing screenshots. Any difference other than the leaking-heading cases is a regression.

## Risks / Trade-offs

- [A consumer set `--kakao-text-input-sm-height` on `:root`] → Still works: the public name stays the first fallback layer.
- [`!important` blocks a consumer who styled the slotted heading's margin on purpose] → Documented in each header's prose: spacing belongs to the component; use the component's settings. Same trade-off dialog already made.
- [Reset behaviour change for six fields] → CHANGELOG "Fixed" entry naming the fields.

## Migration Plan

One PR, regenerating tokens.json, frames, manifest and loader. `**Upgrade:** none.`
