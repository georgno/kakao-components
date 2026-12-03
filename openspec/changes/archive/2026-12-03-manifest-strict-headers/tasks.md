# Tasks

## 1. Strict report in the parser

- [x] 1.1 Add a `problems` list to `tools/manifest.js` and push a problem (file, line, kind, text) at every silent skip: alias section title, unknown API-like title, two-line dashed title, inline `ATTRIBUTES:`-style heading, indented non-entry line in an API section, name rejected for its kind. Verify `node tools/manifest.js --check` still exits 0 and `custom-elements.json` is unchanged.
- [x] 1.2 Add `--strict`: print the problems grouped by file with line numbers and exit 1 if any. Verify it reports at least switch-group, popover, tooltip, pagination and meter on the current headers.
- [x] 1.3 Add tests in `tools/tests/manifest.test.js` for each problem kind, using inline header fixtures (alias title, two-line title, inline heading, single-space entry, comma names, `kakao-x-open` under METHODS). Verify `node --test tools/tests/manifest.test.js` passes.
- [x] 1.4 Update the manifest.js doc comment (canonical titles, entry shapes, `--strict`), and verify it matches the custom-elements-manifest delta spec.

## 2. Header-vs-code test

- [x] 2.1 Add `tools/tests/header-code.test.js`: for each `components/<name>/<name>.js`, compare observedAttributes and dispatched event literals with the manifest's attributes and events, with a reasoned per-component allowlist. Mark it `todo` until group 3 is done, and verify it lists the expected gaps (switch-drag-end, tooltip-show, combobox-open, …).

## 3. Header fixes (no API change)

- [x] 3.1 switch-group: rewrite METHODS entries as `name(args)  description`, add `switch-drag-end` in the standard shape, add a PROPERTIES section (disabled, orientation, thumbDrag, loadingDelay, async, colorLabels), and title it `METHODS`. Verify `node tools/api.js kakao-switch-group` lists requestToggle and the event.
- [x] 3.2 popover: one-line `EVENTS` title and standard entries for its three events; tooltip: `METHODS` with `show()` / `hide()` and a dashed `EVENTS` section with `tooltip-show` / `tooltip-hide`. Verify both in `node tools/api.js`.
- [x] 3.3 pagination, stepper, toc, tree-view, breadcrumb: replace the inline `PROPERTIES:` / `METHODS:` paragraphs with sections, one entry per line (lists in the audit, HDR-04). Verify each shows its members in `node tools/api.js <tag>`.
- [x] 3.4 Rename `PUBLIC API`, `PUBLIC METHODS`, `API`, `PROPERTIES AND METHODS`, `METHODS / PROPERTIES` and `PROPERTIES / METHODS` to `PROPERTIES` and `METHODS` (split where both kinds are mixed) in the 29 headers listed in the audit (HDR-03). Verify `--strict` reports no title problems.
- [x] 3.5 Fix single-space entries (checkbox `indeterminate`, alert `hide() · close()`, color-picker `open() · close()`, menu `toggle(anchorEl?)`, range-slider `setValue(low, high)`, password-input `password-input-requirements`), name-only entries (dialog and aside-sheet `toggle()`, combobox / select / color-picker open-close events, error-summary `show(…)`, the form-API lines in 12 field components) and comma-joined names (meter, progress, file-upload, step-switch). Verify `--strict` reports no entry or name problems.
- [x] 3.6 Move event details to the front (avatar, image, menu-select, code-complete, text-input-clear) and add list's `scroll-end  { edge }`. Verify the manifest has a `type` for each.
- [x] 3.7 animated-number: add an EVENTS section with `kakao-animated-number-complete  { value }`. Verify it appears in the manifest.

## 4. Vocabulary and regeneration

- [x] 4.1 Add `kakao-popover-open`, `kakao-popover-close`, `kakao-popover-item-select` and `kakao-animated-number-complete` to `LEGACY_EVENTS` in `tools/tests/vocabulary.test.js`, with the reason "renamed in api-naming-alignment". Verify the vocabulary test passes.
- [x] 4.2 Turn the header-vs-code test from `todo` into a real test, and verify `node --test` passes in full.
- [x] 4.3 Run `node tools/manifest.js && node tools/catalog.js && node tools/loader.js`. Check the `custom-elements.json` diff only adds members, events and types, and that `node tools/manifest.js --strict` exits 0.
- [x] 4.4 Add a CHANGELOG Unreleased "Fixed" entry (custom-elements.json and the catalog now list API that headers documented but the generator dropped), keeping `**Upgrade:** none.`. Verify `node tools/style-check.js` and all `--check` commands pass.

## Workflow follow-up

- Archive the change once its tasks are done (`/opsx:archive`), before applying `manifest-enums-and-errors`, which builds on the clean headers.
