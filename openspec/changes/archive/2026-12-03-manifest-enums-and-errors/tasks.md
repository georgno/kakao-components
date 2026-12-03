# Tasks

## 1. Enumerations and VALUES

- [x] 1.1 Rewrite combobox `autocomplete`, plain-list `marker` and rating `step` in the enum form (`a (default) · b: note`) and add or adjust their VALUES entries in `tools/style-check/helpers.js`. Verify `node --test tools/tests/vocabulary.test.js` passes and that `node tools/style-check.js` reports `<kakao-combobox autocomplete="bogus">` in a scratch page.

## 2. Light DOM and first frames

- [x] 2.1 Make `tools/manifest.js` take lightDom from the base component when a class extends a required component's class. Add a test that kakao-toast has `lightDom: false` and `css: []`. Verify `node tools/api.js kakao-toast` no longer says light DOM and the regenerated CATALOG.md toast line is unmarked.
- [x] 2.2 Make `KakaoStack.firstFrame()` use the subclass's `stackStyles`, and teach `tools/export-first-frames.js` to load `requires` first and use inherited `firstFrame`. Verify `components/toast/toast.frame.html` is written with toast-only styles and `node tools/export-first-frames.js --check` passes.
- [x] 2.3 Make `export-first-frames.js --check` fail for a shadow component with neither a frame nor a `no first frame:` note in its header (add the note where a frame is truly not wanted, e.g. description-list's existing reason). Verify with a test fixture.
- [x] 2.4 Check a page with a pasted toast frame and a written `<kakao-alert>` with `node tools/visual-check.js` (without JS nothing half-built shows: the written alert doesn't draw across the page and then jump to the corner), and update the toast header's USAGE.

## 3. STATIC, TRIGGERS and defaults

- [x] 3.1 Add STATIC and TRIGGERS to `KIND`. Put static entries into members with `static: true` and triggers into `kakao.triggers`. Print both in `tools/api.js`. Add tests. Verify `node --test`.
- [x] 3.2 Document static API and triggers in the headers that have them: toast (`KakaoToast.show`, instance `show()` / `dismiss()` under METHODS), tooltip (`KakaoTooltip.show/hide/delays`), theme-switch (`setTheme`, `current`), the `texts` tables (table, grid-view, menu, command-palette, pagination, `KakaoTable.types`), and triggers (toc `section-change`, tooltip `tooltip-ready`, theme-switch `theme-transition-start/end`, aside-menu open/close). Find the rest with `grep -n "KakaoComponents.emit\|register(" components/*/*.js`. Verify each appears in `node tools/api.js <tag>`.
- [x] 3.3 Parse `(default X)` / `Default: X` into `default` for non-enum attributes, with tests covering animated-number `duration`, slider `min/max/step` and toast `max`. Verify the manifest diff only adds defaults.
- [x] 3.4 Drop "(all observed)" from the section titles where it isn't true (switch-group, command-palette, error-page, grid-view, and any other the header-vs-code test shows). Verify `--strict` stays clean. (Checked: every attribute under such a title is observed, styled by an attribute selector or read when used, grid-view's through its MIRRORED list; no title needed changing.)

## 4. Strict by default

- [x] 4.1 Make header problems a ManifestError in the default run and `--check`, remove the title aliases from `KIND`, and keep `--strict` as an accepted no-op. Add a test that an alias title makes `build()` throw. Verify `node tools/manifest.js --check` exits 0 on the repo.
- [x] 4.2 Add the token-budget warning to `node tools/catalog.js --check` with a test. Verify it warns on today's CATALOG.md and still exits 0.
- [x] 4.3 Update the manifest.js doc comment and AGENTS.md's header-format rule (STATIC, TRIGGERS, strict by default, frame-or-note). Run `node tools/manifest.js && node tools/catalog.js && node tools/loader.js && node tools/export-first-frames.js`, then `node --test`, `node tools/style-check.js` and every `--check`. Add a CHANGELOG Unreleased "Changed" entry for the manifest tooling and a "Fixed" entry for toast's lightDom, with `**Upgrade:** none.`

## Workflow follow-up

- Archive the change once its tasks are done, before applying `api-naming-alignment`.
