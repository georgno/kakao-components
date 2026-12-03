# Proposal

## Why

`api-naming-alignment` renamed popover, animated-number, stepper and aside-sheet events, aside-sheet's `show()` / `hide()`, kakao-setting's `variant="danger"` and spinner's `stacked`, and kept every old name working for one minor release, with console warnings. Its design promised the release after next would remove them. Do this change in that release, not before.

## What Changes

- **BREAKING** popover stops sending `kakao-popover-open`, `kakao-popover-close`, `kakao-popover-item-select`.
- **BREAKING** animated-number stops sending `kakao-animated-number-complete`.
- **BREAKING** stepper stops sending `step-select`.
- **BREAKING** aside-sheet drops `show()` / `hide()` and the `sheet-show`, `sheet-hide`, `sheet-hidden` events and triggers.
- **BREAKING** kakao-setting no longer reads `variant="danger"`; spinner no longer reads `stacked`.
- The DEPRECATED header sections, the header-vs-code allowlist entry for `variant`, and the `deprecated-names` style rule's two targets go. The rule module and `KakaoComponents.deprecated()` stay for the next rename.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `vocabulary`: the retired names are gone.

## Impact

- Components: popover, animated-number, stepper, aside-sheet, settings-group, spinner (code, headers, first frames).
- `tools/style-rules/deprecated-names.js` and its fixtures, `tools/tests/header-code.test.js`, `tools/tests/animated-number.test.js`.
- CHANGELOG `**Upgrade:**` bullets saying the old names are gone.
