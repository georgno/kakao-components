# Proposal

## Why

A few names break the library's own vocabulary, or collide with a sibling's, so a page author who knows one component guesses wrong on the next. Popover and animated-number send `kakao-`-prefixed events. Stepper's `step-select` shares the `step-*` prefix with step-switch's events. aside-sheet says `show()`/`hide()` where its look-alike dialog says `open()`/`close()`. kakao-setting uses `variant="danger"` where every other component says `tone`. Spinner has a `stacked` boolean where the vocabulary says `layout="stacked"`. And change events name the earlier value four different ways. This is the third of five changes from the 2026-12-03 consistency audit (CONS-01, CONS-02, CONS-03, CONS-04, CONS-10), and the only one that renames public API.

## What Changes

Every rename keeps the old name working for one minor release: old events are dispatched alongside the new ones, and old attributes and methods are still read and called, with one console warning per page. The release after next removes them.

- **BREAKING** popover events: `kakao-popover-open` → `popover-open`, `kakao-popover-close` → `popover-close`, `kakao-popover-item-select` → `popover-select`.
- **BREAKING** animated-number event: `kakao-animated-number-complete` → `animated-number-complete`.
- **BREAKING** stepper event: `step-select` → `stepper-select`. step-switch keeps its `step-*` events.
- **BREAKING** aside-sheet: methods `open()` / `close(returnValue)` (old: `show()` / `hide()`); events `sheet-open`, `sheet-close` (cancelable, before closing) and `sheet-closed` (old: `sheet-show`, `sheet-hide`, `sheet-hidden`). Details and triggers are unchanged apart from the names.
- **BREAKING** kakao-setting: `tone="danger"` (old: `variant="danger"`).
- **BREAKING** spinner: `layout="stacked"` (old: boolean `stacked`).
- New vocabulary rules: overlays (dialog, aside-sheet, floating-window, popover, menu, command-palette, aside-menu) use `open()` / `close()` and `<thing>-open` / `<thing>-close` events, while in-flow notices (alert, toast, stack, accordion) keep `show()` / `hide()`. A change event's detail names the earlier value `previous`; stepper and step-switch add `previous` beside their existing `previousIndex` / `previousValue` (additive).
- The four temporary legacy events from `manifest-strict-headers` leave the vocabulary test's legacy list.
- Not renamed, decided and recorded: aside-menu's `position` (it also drives `data-kakao-aside-open` on `<html>` and toast's clearance, so renaming it costs more than it saves), `show-label` vs `show-labels` (singular and plural are both right), the `no-*` vs `hide-*` booleans, and the other component-specific event prefixes (`window-*`, `files-*`, …), which the vocabulary's "or thing" allows.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `vocabulary`: overlay vs notice verbs, `previous` in change events, the rule for deprecating a name; the temporary legacy events are removed.
- `popover`: its events are named `popover-open`, `popover-close`, `popover-select`.
- `animated-number`: it fires `animated-number-complete`.
- `stepper`: selecting a step fires `stepper-select`.
- `aside-sheet`: open/close methods and sheet-open/close/closed events.
- `settings-group`: the danger row is `tone="danger"`.
- `spinner`: the stacked label is `layout="stacked"`.

## Impact

- Components: popover, animated-number, stepper, aside-sheet, settings-group, spinner (plus step-switch for the added `previous` key). Their headers, demos and construction pages.
- `tools/style-check/helpers.js` VALUES (kakao-setting `tone`, spinner `layout`), `tools/tests/vocabulary.test.js`, `tools/tests/animated-number.test.js`.
- Site pages that use the old names: index.html, kitchen-sink.html, the example pages and the styleguide (find them with grep).
- The consumer skill (`skills/kakao-ui/`, then `node tools/skills.js`), CATALOG.md hand-written parts, regenerated manifest, catalog and loader.
- CHANGELOG Unreleased: `**Upgrade:**` with one bullet per rename, saying what to change and that the old name works until the next minor release.
