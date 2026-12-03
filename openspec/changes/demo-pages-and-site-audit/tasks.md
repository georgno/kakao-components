# Tasks

## 1. Checks first

- [ ] 1.1 Add `tools/style-rules/demo-cards.js` (missing h3 header, unmarked layout wrapper as first child, on `body.demo-page` only; skips `data-example` and `data-no-code`) with tests. Start it as warnings. Verify `node --test` passes and `node tools/style-check.js` lists the pages from the audit (DEMO-01, DEMO-02).
- [ ] 1.2 Add `tools/tests/styleguide-audit.test.js`: every tag in custom-elements.json has a row in `styleguide.html#audit` (display name from the tag, with an explicit map for exceptions). Verify it fails naming aside-menu.

## 2. Styleguide audit

- [ ] 2.1 Add aside-menu's row to the styleguide audit (family, font token, colours, radius, focus, disabled, to do), filled in from its source like its neighbours. Verify the test from 1.2 passes and `node tools/visual-check.js styleguide.html` is clean.

## 3. Demo pages

- [ ] 3.1 Move progress, toast, tabs, error-summary, meter and stack from the h2-section layout to one card per example with `<h3 slot="header">`. Verify the demo-cards rule reports none of them, check each with `node tools/visual-check.js`, and confirm each Code tile shows only example markup.
- [ ] 3.2 grid: change the `<h4 slot="header">` titles to h3. Verify as in 3.1.
- [ ] 3.3 Fix the partial pages (alert, breadcrumb, dialog, date-input, time-input, stepper, pagination, and the 1–2-card cases on 33 others): titles into the cards, and `data-demo-wrap` or `data-demo-only` on wrappers. Mark cards that are the example as `data-example`. Verify the rule reports nothing.
- [ ] 3.4 Turn the demo-cards rule into errors. Verify `node tools/style-check.js` passes with 0 errors and the forced count unchanged, then run the designer review on the changed pages.

## 4. Kitchen sink, catalog and docs

- [ ] 4.1 Add rating, copy-button, tooltip, kbd, description-list, avatar and pagination to kitchen-sink.html where they fit its settings form, and record the not-fitting list in AGENTS.md's kitchen-sink line. Verify `node tools/visual-check.js kitchen-sink.html` and the designer review.
- [ ] 4.2 Trim CATALOG.md's hand-written parts and add the look-alike rows (switch-group / checkbox / step-switch / radio-group, slider / range-slider, table / grid-view, aside-menu / aside-sheet, text-input / textarea / tag-input). Verify `node tools/catalog.js --check` shows no size warning and `node tools/skills.js --check` passes.
- [ ] 4.3 Record in AGENTS.md that tooltip removes `hidden` once it takes over, and that recipes/ and templates/ don't load page-cloak.js. Add a "Site only" CHANGELOG entry. Verify `node --test`, every `--check` and `node tools/style-check.js` pass.

## Workflow follow-up

- Archive the change once its tasks are done.
