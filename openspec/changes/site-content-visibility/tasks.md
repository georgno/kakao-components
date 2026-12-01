# Tasks

## 1. Pages

- [x] 1.1 Re-measure the baselines (minified site, brotli, throttled mobile, cold and warm, median of 5) for the style guide, components list, table demo, card demo, kitchen sink and changelog.
- [x] 1.2 `content-visibility: auto` with per-kind `contain-intrinsic-size: auto <estimate>` on the style guide's sections, the changelog's releases and the demo pages' example cards (the components list was tried and left out); nothing near the top, not the site bar. Verify the layout matches the old one after a full scroll (Chromium and Firefox, desktop and phone width).

## 2. Behaviour

- [x] 2.1 Verify with Playwright in Chromium and Firefox: toc scrollspy, `#fragment` on load and toc/in-page link jumps (far targets land exactly), find in page, print, demo code accordions, self-measuring components (image, list, slider, tooltip, popover) after scrolling in, page cloak reveal, CLS while scrolling, the headings in the accessibility tree.

## 3. Measure and finish

- [x] 3.1 Re-measure after; leave out any page with no gain or a regression.
- [x] 3.2 Checks (`node --test`, style check, themes, every `--check` in pages.yml), designer review, CHANGELOG under Unreleased, Site only.
