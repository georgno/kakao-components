# Tasks

## 1. Sun math

- [x] 1.1 Write the DOM-free sun block (elevation, sunTimes, phaseAt, estimateLocation) between `@sun:start` / `@sun:end` in `components/daylight-switch/daylight-switch.js`
- [x] 1.2 Add `tools/tests/daylight-switch.test.js`: Greenwich and another mid-latitude place against published times (±3 min), polar day and polar night, phase bounds, time-zone estimate

## 2. Component

- [x] 2.1 Header in the manifest format (CATALOG, FILES with `requires theme-switch, menu`, ATTRIBUTES, PROPERTIES, METHODS, EVENTS, STATIC, force, first-frame note)
- [x] 2.2 FIRST_FRAME with the `@kakao-settings` block, `:host([hidden])`, split pill, icons, reduced motion; `static firstFrame()`
- [x] 2.3 Location resolution, mode storage, ring, applying themes through `KakaoThemeSwitch.setTheme`, timer and visibility re-checks, turning auto off on a foreign `theme-change`
- [x] 2.4 Menu through `<kakao-menu>`: items rebuilt before opening, picks, geolocation with visible / announced status, forget
- [x] 2.5 Events `phase-change`, `auto-change`, `location-change`; properties and methods

## 3. Pages

- [x] 3.1 `demo.html` (cards per example, `data-code` templates, event log) and `construction.html` (settings manifest)
- [x] 3.2 components.html entry, styleguide component audit row, kitchen-sink.html placement
- [x] 3.3 CATALOG.md "which one?" row next to the theme switch; CHANGELOG.md under Unreleased (Upgrade: none stays correct)

## 4. Generated files and checks

- [x] 4.1 `node tools/manifest.js && node tools/loader.js`, `node tools/export-first-frames.js`, `node tools/export-tokens.js`, `node tools/catalog.js`, VALUES if needed
- [x] 4.2 Run `--check` of each tool, `node tools/check-themes.js`, `node tools/style-check.js`, `node --test`
- [x] 4.3 `node tools/visual-check.js components/daylight-switch/demo.html` with a `--state` for the open menu; look at the screenshots and fix what is visibly wrong
