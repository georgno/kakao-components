# Tasks

## 1. Bubble

- [x] 1.1 Create `components/speech-bubble/speech-bubble.js` with the header (ATTRIBUTES incl. `force`, PROPERTIES, METHODS, EVENTS, SLOTS, CATALOG, FILES), shadow template, settings block and `firstFrame()`; verify `node tools/manifest.js --check` after `node tools/manifest.js` and that the element renders a bubble with content and `meta` slot
- [x] 1.2 Implement `side`, tail, `no-tail`, `tone`, max width and `:host([hidden])` with logical properties; verify in the browser in LTR and `dir="rtl"`, light and dark
- [x] 1.3 Pick or add theme roles for the tones in `shared/tokens.css` / `shared/themes.css`; verify `node tools/check-themes.js` passes

## 2. Typing indicator and reveal

- [x] 2.1 Add the `typing` state: dot pill, CSS jump loop with stagger, content hidden but measurable, `typing-label` exposed; verify the dots jump in turn and the accessibility tree shows only "Typing"
- [x] 2.2 Implement `reveal()` and `typing` removal: active-dot detection, size growth and circular `clip-path` from the active dot, other dots fading, cleanup, `bubble-reveal` event and trigger, promise; verify by revealing at different moments of the loop that the circle starts at the dot that was moving
- [x] 2.3 Handle interruption (re-`typing`, disconnect) and no-`typing` arrival; verify no event fires for a stopped reveal and history bubbles don't animate
- [x] 2.4 Reduced motion: opacity pulse and cross-fade reveal; verify with `node tools/visual-check.js components/speech-bubble/demo.html` (reduced-motion check) and by emulating the preference

## 3. Pages, docs and generated files

- [x] 3.1 Write `demo.html` (demo-page cards: sides, tones, run with `no-tail`, meta, typing, a "Message arrives" example with a `data-demo-only` button and `<template data-code>` showing the `reveal()` call, reduced-motion note); verify `node tools/style-check.js` and `node tools/visual-check.js components/speech-bubble/demo.html`, looking at the screenshots
- [x] 3.2 Write `construction.html` with every `--kakao-speech-bubble-*` setting and a preview that can toggle typing/reveal; verify saving through `node tools/construct-server.js` updates the settings block
- [x] 3.3 Add `side` and `tone` values to `VALUES` in `tools/style-check/helpers.js`; verify `node --test` passes
- [x] 3.4 Add the component to `components.html`, the styleguide component audit, and a small chat example to `kitchen-sink.html` if it fits; add a "which one?" row to `CATALOG.md` (speech bubble vs tooltip, popover, card) and a CHANGELOG Unreleased entry under Added with `**Upgrade:** none.`
- [x] 3.5 Regenerate: `node tools/manifest.js && node tools/loader.js && node tools/catalog.js && node tools/export-tokens.js && node tools/export-first-frames.js && node tools/count-components.js --staged` (via the pre-commit hook); verify every `--check` passes and `node tools/api.js kakao-speech-bubble` prints the API
- [x] 3.6 Run the ux-ui-designer brief review on the changed files and fix any Blocking finding

## Workflow follow-up

- Archive the change (`/opsx:archive`) once the tasks are done.
