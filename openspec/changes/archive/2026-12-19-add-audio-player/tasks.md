# Tasks

## 1. Component

- [x] 1.1 `components/audio-player/audio-player.js`: header (all sections), settings block, first frame, behaviour from the spec. Verify `node tools/manifest.js --check` after regenerating.
- [x] 1.2 `demo.html` (cards: one clip, preload metadata, in a table, narrow, loop, disabled, broken file, script API) and a short synthesized sample clip under `components/audio-player/`.
- [x] 1.3 `construction.html` with every `--kakao-audio-player-*` property.

## 2. Registrations

- [x] 2.1 `components.html` entry, `styleguide.html` audit row, `VALUES` for `preload` in `tools/style-check/helpers.js`, CHANGELOG under Unreleased (Added, `**Upgrade:** none.`).
- [x] 2.2 Regenerate: `node tools/manifest.js && node tools/loader.js && node tools/catalog.js && node tools/export-first-frames.js && node tools/export-tokens.js`.

## 3. Verify

- [x] 3.1 `node tools/style-check.js` 0 errors, `node --test` passes, `node tools/check-themes.js` passes.
- [x] 3.2 `node tools/visual-check.js components/audio-player/demo.html`: light, dark, 390px phone, no sideways scroll, focus rings, reduced motion; open the screenshots.
- [x] 3.3 Designer review (ux-ui-designer brief, run through a general agent): disabled opacity set to the proposed 0.45; ink seek fill kept (styleguide: slider fill follows ink, a later decision).

## 4. Compact widget, chapters, markers, heatmap, playlist

- [x] 4.1 Layout steps by width (full → narrow → compact → bare) and `layout`; progress ring; keyboard seeking on the compact button.
- [x] 4.2 `chapters` (JSON, Podcasting 2.0, WebVTT, URL, `<track>`), `markers`, `heatmap` (array, audiowaveform); split bar, caption, hover preview, chapter keys and `audio-chapter`.
- [x] 4.3 `playlist` / `next`, cancelable `audio-ended`, `playNext()` / `playPrevious()`.
- [x] 4.4 Demo cards (tiny, chapters, WebVTT, heatmap, playlist), a 48 s `episode.mp3` and its `.vtt`; construction page properties; `VALUES` for `layout`; CHANGELOG.
