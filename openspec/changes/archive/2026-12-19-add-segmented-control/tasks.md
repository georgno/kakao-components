# Tasks

1. [x] Create `components/segmented-control/segmented-control.js` (Shadow DOM, form-associated, `list-data` + child `<button>` options with inline SVG icons, single & `multiple`, sliding pill, keyboard nav, `firstFrame()`, `@kakao-settings`).
2. [x] Create `components/segmented-control/demo.html` and `components/segmented-control/construction.html`.
3. [x] Add `kakao-segmented-control` to `tools/style-check/helpers.js` (`VALUES`), `components.html`, `styleguide.html` audit table, `CATALOG.md` "Which one?" table, `shared/skins/glass.css`, and `CHANGELOG.md`.
4. [x] Migrate `issue-triage.html` (Status & Priority filters, detail triage Status & Priority, new-issue Priority) and `kitchen-sink.html` (subtitle alignment segment) to `<kakao-segmented-control>`.
5. [x] Regenerate `custom-elements.json`, `components/segmented-control/segmented-control.frame.html`, `shared/kakao.css`/`shared/kakao.js`, `CATALOG.md`, and `tokens.json`.
6. [x] Add unit tests (`tools/tests/segmented-control.test.js`), run all checks (`manifest.js --check`, `loader.js --check`, `export-first-frames.js --check`, `catalog.js --check`, `export-tokens.js --check`, `icons.js --check`, `style-check.js`, `node --test`), run brief design review, and archive the OpenSpec change.
