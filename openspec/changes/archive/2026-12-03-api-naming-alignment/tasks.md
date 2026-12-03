# Tasks

## 1. Deprecation support

- [x] 1.1 Add `KakaoComponents.deprecated(el, oldName, newName)` to `shared/component-api.js` (one console warning per page and name) and document it in the file's header. Verify in a scratch page that two old-name uses log one warning.
- [x] 1.2 Add a style-check rule module `tools/style-rules/deprecated-names.js` that warns on `variant="danger"` on kakao-setting and `stacked` on kakao-spinner, with tests. Verify `node --test` passes and the rule fires on a fixture.

## 2. Event renames

- [x] 2.1 popover: dispatch `popover-open`, `popover-close` and `popover-select`, each followed by its old `kakao-popover-*` name. Update the header (new names, plus a DEPRECATED section) and popover/demo.html. Verify the demo log shows the new names, and `node --test` (header-vs-code) passes.
- [x] 2.2 animated-number: dispatch `animated-number-complete`, then the old name. Update the header, demo.html and `tools/tests/animated-number.test.js`. Verify `node --test tools/tests/animated-number.test.js`.
- [x] 2.3 stepper: dispatch cancelable `stepper-select`, then `step-select`, cancelling when either is prevented. Add `previous` to `stepper-select` and `stepper-change`. Update the header and demo.html. Verify on the demo that cancelling either name keeps the step.
- [x] 2.4 Remove the four temporary entries from `LEGACY_EVENTS` in `tools/tests/vocabulary.test.js`. Verify `node --test` passes.

## 3. aside-sheet open/close

- [x] 3.1 Add `open()` / `close(returnValue)`, keeping `show()` / `hide()` as wrappers that call `deprecated()`. Dispatch and emit `sheet-open`, `sheet-close` (cancelable) and `sheet-closed`, each followed by the old name (cancelled when either is prevented). Update the header (with a DEPRECATED section), demo.html and construction.html. Verify on the demo: open, Escape, scrim and swipe each give the new events in order.

## 4. Attribute renames

- [x] 4.1 kakao-setting: honour `tone="danger"`, read `variant="danger"` as a fallback with `deprecated()`. Header enum `tone  danger …`. Update VALUES (add `tone`, drop `variant` for kakao-setting). Verify `node --test` (vocabulary) and the settings-group demo.
- [x] 4.2 spinner: add `layout  auto (default) · stacked`, read the `stacked` boolean as a fallback with `deprecated()`. Update the header, VALUES and the first frame (`node tools/export-first-frames.js`). Verify the spinner demo and the stacked case in `node tools/visual-check.js components/spinner/demo.html`.

## 5. Previous in change events

- [x] 5.1 Add `previous` to step-switch `step-change`, switch-group `switch-change` and slider `slider-change`, and document it in their headers. Verify with `node tools/api.js` and a demo log for each.

## 6. Site, skill and docs

- [x] 6.1 Migrate every use of an old name in the site: `grep -rn "kakao-popover-\|kakao-animated-number-complete\|step-select\|sheet-show\|sheet-hide\|\.show()\|\.hide()\|variant=\"danger\"\| stacked" --include=*.html --include=*.js .`, limited to aside-sheet, kakao-setting and spinner uses. Verify the deprecated-names style rule reports nothing and `node tools/style-check.js` passes.
- [x] 6.2 Update `skills/kakao-ui/` and CATALOG.md's hand-written parts (look-alike table, shared contract on events), run `node tools/skills.js`, and verify `node tools/skills.js --check` and `node tools/catalog.js --check`.
- [x] 6.3 Regenerate `node tools/manifest.js && node tools/catalog.js && node tools/loader.js && node tools/export-first-frames.js`. Add the CHANGELOG Unreleased `**Upgrade:**` bullets (one per rename: what to change, and that the old name works until the next minor). Verify every `--check`, `node --test` and `node tools/visual-check.js` on the changed demo pages and index.html, then run the designer review.

## Workflow follow-up

- Archive the change once its tasks are done.
- Open a follow-up change, due in the release after next, that removes the aliases, the DEPRECATED sections and the deprecated-names rule's targets.
