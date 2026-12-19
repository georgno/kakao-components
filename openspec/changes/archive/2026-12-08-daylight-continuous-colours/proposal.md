# Proposal

## Why

In auto mode the daylight switch snaps between four themes at four moments a day, so it feels like four themes, not like daylight. The light outside changes all the time; the page should too, without ever losing contrast on the way.

## What Changes

- Auto mode paints continuous colours: the four phase themes become anchors on the sun's elevation axis (night ≤ −12°, twilight −4°, golden +2°, day ≥ +10°), and every `--kakao-color-*` role is blended between the two anchors around the current elevation, in OKLab, and written as inline custom properties on `<html>`.
- Anchor colours are read at run time from the page's own theme CSS (a probe element per anchor theme), so `phases` remapping, theme edits and `prefers-contrast: more` keep working, and no colour is copied into JS.
- Contrast holds at every moment: surfaces blend freely within a light or a dark band, foregrounds come from the light or dark side and are adjusted in lightness (OKLab L) until every pair `tools/check-themes.js` checks meets its target against the blended surfaces.
- `data-kakao-theme`, `data-bs-theme` and `color-scheme` name the nearest anchor on the current side, so theme-specific selectors in `themes.css` still apply and the next page paints close to the blend before the script runs.
- The colours are recomputed about once a minute while the page is visible (and on visibilitychange / pageshow); unchanged colours are not rewritten. Leaving auto still ripples through `KakaoThemeSwitch`; the inline colours are removed cleanly when auto turns off or the last auto switch leaves the page.
- New `blend` attribute: on by default; `blend="off"` keeps the snapping between the four themes.
- New static `KakaoDaylightSwitch.colorsAt(elevation, anchors)` (pure); `tools/check-themes.js` exports its pair list and colour maths; a node test samples every 0.25° from −90° to +90° with the real theme values and asserts every pair.
- Demo: a demo-only "simulate the day" slider previews the whole day.
- Phases (day, golden, twilight, night), `phase-change` and the icon stay as the discrete label of the continuous state.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
- `daylight-switch`: auto mode blends colours continuously with guaranteed contrast instead of snapping; new `blend` attribute and `colorsAt()`; updates every minute.

## Impact

- `components/daylight-switch/daylight-switch.js` (blend block, painting, timer, header), its demo and construction page, generated manifest / loader / frame / tokens / catalog.
- `tools/check-themes.js`: exports `PAIRS` and its parsing / contrast helpers (run directly it behaves as before).
- New test in `tools/tests/daylight-switch.test.js`.
- CATALOG.md row, CHANGELOG (Unreleased, not breaking: the component is new in this release).
