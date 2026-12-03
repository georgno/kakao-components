# Tasks

## 1. Baseline

- [ ] 1.1 Run `node tools/visual-check.js` on the demo pages of the 16 components touched here and keep the screenshot folder as the "before" set (outside the repo). Verify every page reports no errors.

## 2. Size variants into the settings blocks

- [ ] 2.1 Move the sm/lg defaults of text-input, textarea, select, combobox, date-input and time-input into their settings blocks as `--_sm-*` / `--_lg-*`, and point the size rules at them. Verify each construction.html shows the new rows and the demo screenshots match the baseline.
- [ ] 2.2 Do the same for checkbox, radio-group, password-input (including sm-toggle-size), tag-input (including padding-y) and code-input. Verify as in 2.1.
- [ ] 2.3 Run `node tools/export-tokens.js` and check that tokens.json gains the size settings for the 11 components, and that `node --test` passes (token-export tests).

## 3. Slotted resets

- [ ] 3.1 Add `!important` to the margin resets in card, accordion, alert, settings-group and error-summary (and to font or colour where the component sets them), each with the same comment as dialog's. Verify with a scratch page that styles `h3 { margin: 2rem 0 }`: the card, accordion and alert headers keep their height.
- [ ] 3.2 Check every demo page that uses these components (and kitchen-sink.html, index.html) against the baseline. Only the cases where a page heading style was leaking may differ. Run the designer review.

## 4. Form reset

- [ ] 4.1 Make date-input, time-input, code-input, password-input, range-slider and tag-input record their value at first connect and restore it in `formResetCallback()`. Verify on each demo (or a scratch form) that after changing the `value` attribute from script and typing, reset returns the first value, and the form value matches.

## 5. Regenerate and record

- [ ] 5.1 Run `node tools/export-first-frames.js && node tools/manifest.js && node tools/loader.js && node tools/export-tokens.js`, then every `--check`, `node --test` and `node tools/style-check.js`. Verify everything passes.
- [ ] 5.2 Add CHANGELOG Unreleased "Fixed" entries (heading styles no longer reach card, accordion, alert, settings-group and error-summary; six fields reset to their first value; size settings editable and exported), keeping `**Upgrade:** none.`.

## Workflow follow-up

- Archive the change once its tasks are done.
