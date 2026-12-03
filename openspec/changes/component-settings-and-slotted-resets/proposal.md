# Proposal

## Why

Three conventions are kept by most components but not all. In 11 form components the small and large size settings sit outside the settings block, so they're missing from the construction pages, `tokens.json` (the Flutter mirror) and the manifest. Five shadow components reset a slotted heading's margin without `!important`, so a page's heading styles beat the reset and swell the component. That was the floating-window bug fixed in 5c26a97, and card is the most visible remaining case. Six form fields re-read the `value` attribute on form reset instead of returning to their first value as the Form reset requirement says. This is the fourth of five changes from the 2026-12-03 consistency audit (RULE-01, CONS-07, CONS-08).

## What Changes

- The size-variant custom properties (`--kakao-<name>-sm-*`, `--kakao-<name>-lg-*`) of checkbox, code-input, combobox, date-input, select, text-input, time-input, password-input, radio-group, tag-input and textarea move into each component's settings block as private defaults, as button and pagination already do. Public property names and the default look are unchanged. They become editable on the construction pages and are exported to tokens.json.
- Slotted headings, titles and descriptions in card, accordion, alert, settings-group and error-summary reset their margin with `!important` (and their font and colour where the component sets them), so page heading styles can't change a component's spacing.
- date-input, time-input, code-input, password-input, range-slider and tag-input return to the value they had when first connected on form reset, like text-input, textarea, checkbox and radio-group.
- A new decided rule in the conventions: slotted text the component lays out keeps the component's spacing whatever the page's heading styles are.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `component-conventions`: size variants are part of the settings block; slotted text keeps the component's spacing. (tokens.json picks the moved settings up through the existing token-export rule, which exports every settings block, so that spec doesn't change.)

## Impact

- Components: the 11 form components above (settings blocks, size rules, construction pages), card, accordion, alert, settings-group, error-summary (shadow styles), and the six fields' `formResetCallback()`.
- Regenerated: tokens.json, every affected `*.frame.html`, custom-elements.json (new cssProperties), kakao.css / loader.
- No public API change. A page that changed a field's `value` attribute from script and relied on reset going back to that new value sees the first value instead. That's a "Fixed" CHANGELOG entry, and the upgrade note stays `none`, since the documented behaviour doesn't change.
