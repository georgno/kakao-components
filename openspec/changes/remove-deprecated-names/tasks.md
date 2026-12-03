# Tasks

Due in the release after the one that ships `api-naming-alignment`. Not before.

## 1. Remove the aliases

- [ ] 1.1 Remove the old events, triggers and methods from popover, animated-number, stepper and aside-sheet (`grep -n "OLD\b\|OLD_\|deprecated(" components/*/*.js`), and their DEPRECATED header sections. Verify `node --test` (header-vs-code, animated-number) passes.
- [ ] 1.2 Remove the `variant="danger"` and `stacked` fallbacks (selectors, observed attribute, `deprecated()` calls) from settings-group and spinner, their DEPRECATED sections and the `variant` entry in `tools/tests/header-code.test.js`. Regenerate the frames. Verify `node tools/export-first-frames.js --check`.
- [ ] 1.3 Empty the `deprecated-names` rule's table, keeping the module; adjust its fixtures and `EXPECTED_FAILS`. Verify `node --test`.

## 2. Release notes

- [ ] 2.1 CHANGELOG Unreleased: `**Upgrade:**` with one bullet per removed name. Run every `--check`, `node tools/style-check.js` and `node tools/visual-check.js` on the six demos, then the designer review.

## Workflow follow-up

- Archive the change once its tasks are done.
