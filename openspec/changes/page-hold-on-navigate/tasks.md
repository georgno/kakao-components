# Tasks

## 1. Cloak holds the previous page

- [ ] 1.1 In `shared/page-cloak.js`, insert `<link rel="expect" href="#kakao-cloak-parsed" blocking="render">` into the head (no element has that id, so it holds until parsing ends) and remove it after 2 s; update the header comment. Verify: on a warm click from index.html to examples.html (4x CPU, fast 4G screencast) no frame shows only the page background.
- [ ] 1.2 Drop the cloak's wait for `document.fonts.ready`; add `<link rel="preload" as="font" type="font/woff2" crossorigin>` for `shared/fonts/inter-tight/inter-tight-latin-normal.woff2` and `shared/vendor/fontawesome/webfonts/fa-solid-subset.woff2`, resolved against the script's own URL; update the header comment (fonts paragraph). Verify: the components list's first shown frame uses Inter Tight and shows its icons, and the page appears without waiting for the 1.5 s font cap.
- [ ] 1.3 Extend `tools/page-cloak/tests/page-cloak.test.js` with what can be checked in Node (export the font paths and the hold id if needed) and run `node --test tools/page-cloak/tests/`. Verify: tests pass.

## 2. Loader first-screen memory

- [ ] 2.1 In `shared/kakao.js`, read `data-first-screen` from the loader's script tag; at `DOMContentLoaded` store the first-screen tags (outside `[hidden]`, top < 1.25 viewport heights) in `sessionStorage` under `kakao-loader:<path>`, in try/catch. Verify: after one visit, `sessionStorage` holds the landing page's first-screen tags.
- [ ] 2.2 On a load with remembered tags and no `<body>` yet: hold `customElements.define` (and answer `customElements.get` from the held classes) until the first `readystatechange`, then request the tags with links and scripts inserted at once, `blocking="render"`, scripts `async = false`, in dependency order; remove `blocking` after 2 s. Update the loader's header comment and keep `node tools/loader.js --check` passing. Verify: warm clicks to index, components and examples show no blank frame; the chip list on index shows its chips in the first frame without animating; no console errors and no undefined tags on index, components, examples, kitchen-sink, styleguide, changelog and the tabs, chip-list and toast demos.
- [ ] 2.3 Add Node tests for the testable parts (first-screen selection and the definition hold, with a stubbed registry) to `tools/tests/loader.test.js` and run `node --test tools/tests/`. Verify: tests pass.
- [ ] 2.4 Check a stalled remembered script (Playwright route that never answers): the page renders after at most 2 s. Verify: the first frame arrives between 2.0 and 2.5 s.

## 3. Site pages opt in, docs

- [ ] 3.1 Add `data-first-screen` to the loader script tag of the eight top-level pages. Verify: `node tools/style-check.js` passes and `node tools/visual-check.js index.html components.html examples.html` shows no console errors and unchanged screenshots.
- [ ] 3.2 Document `data-first-screen` in CATALOG.md and the kakao-ui skill where the loader is described (`node tools/skills.js --check` passes), and the cloak change in the styleguide's page-cloak section if it describes the font wait.
- [ ] 3.3 CHANGELOG.md under Unreleased (upgrade note stays "none"): Added (loader `data-first-screen`), Site only (cloak holds the previous page, no font wait, fonts preloaded; the measurements). Verify: the changelog page renders the entry.

## 4. Integration

- [ ] 4.1 Re-run the frame-by-frame comparison (today vs. the change, three runs each) for the landing page, components list and examples, and compare the finished pages pixel by pixel. Verify: no blank frame on any run, finished pages identical.
- [ ] 4.2 Run the designer review (Agent `ux-ui-designer`, "shared/page-cloak.js, shared/kakao.js, top-level pages' head - brief review") and fix any Blocking finding.

## Workflow follow-up

- Archive the change with `/opsx:archive` once the tasks are done, then commit and push to the working branch.
