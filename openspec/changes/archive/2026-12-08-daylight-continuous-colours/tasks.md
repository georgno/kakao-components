# Tasks

## 1. Blend maths

- [x] 1.1 `tools/check-themes.js`: export `PAIRS`, `parseColor`, `ratio`, `lightTheme`, `namedThemes`; run `main()` only when called directly
- [x] 1.2 `@blend` block in daylight-switch.js: OKLab conversion, anchor curve, sides and bands, lightness solver, `colorsAt()`, the pairs copy
- [x] 1.3 Tests: pairs copy equals check-themes' list; every 0.25° from −90° to +90° passes every pair with the real anchors (default and a remapped night); surfaces continuous away from the flip

## 2. Component

- [x] 2.1 Probe-read anchors from the page's CSS; module-level paint / unpaint with skip-unchanged
- [x] 2.2 Auto mode paints through the nearest anchor and the blend; one-minute timer while visible; visibility / pageshow
- [x] 2.3 Clean hand-over: leaving auto ripples and unpaints in the view transition; foreign theme changes unpaint; last auto switch disconnecting unpaints
- [x] 2.4 `blend` attribute (off = snapping), `colorsAt()` static, header, `_preview()` hook

## 3. Pages and docs

- [x] 3.1 Demo: "Simulate the day" card (demo-only slider), construction unchanged unless needed
- [x] 3.2 CATALOG row, CHANGELOG entry (Unreleased)

## 4. Checks

- [x] 4.1 Regenerate manifest, loader, frame, tokens, catalog; all `--check`, check-themes, style-check, `node --test`
- [x] 4.2 Visual check of the demo with a dusk state; look at the screenshots
