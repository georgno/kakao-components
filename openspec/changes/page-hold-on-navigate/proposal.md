# Proposal

## Why

Since page transitions were removed (0.12.0), moving between the site's pages shows an empty page between the two: `shared/page-cloak.js` hides the new page's body (`opacity: 0`) until its components and fonts are ready, and the browser paints that empty body over the previous page right away. Measured on a click between top-level pages (warm cache, 4x CPU, fast 4G, frame-by-frame screencast), the screen shows only the page background for about 0.2 s before the landing page, 1–2.7 s before the components list and about 0.1 s before the examples page. The 0.12 performance work (first frames, viewport reveal, content-visibility, icon subset) does not shorten it: no site page pastes frames, so every page goes through the full cloak, and the cloak's font wait alone often runs to its 1.5 s cap on the components list.

Browsers already keep the previous page on screen until the next one paints (paint holding). The cloak defeats that by painting an empty page early. The fix is to let the browser hold the previous page while the new one is not ready, instead of showing an empty one.

## What Changes

- **`shared/page-cloak.js`** (site only):
  - Holds rendering of the new page until it is parsed (`<link rel="expect" blocking="render">`), so the browser keeps the previous page on screen instead of the empty, cloaked one. Released after at most 2 s, whatever happens.
  - No longer waits for web fonts before revealing. Inter Tight swaps in (`font-display: swap`) and the icon subset blocks only its own glyphs; the cloak preloads both font files so they are there on first paint whenever possible.
- **`shared/kakao.js`** (the loader), opt-in with `data-first-screen` on its script tag:
  - Remembers, per page and browser tab (`sessionStorage`), which component tags were on the page's first screen (outside `[hidden]`, top above 1.25 viewport heights).
  - On the next visit to that page, requests those tags from `<head>` before the body is parsed, render-blocking (`blocking="render"`), so the previous page stays on screen until the first screen's components can draw. Released after at most 2 s.
  - Holds the `customElements.define()` calls these early scripts make until parsing ends, so components still upgrade with their children parsed, exactly as with `defer` (the library's loading contract). Parsing ends in the same task in which the elements upgrade, before any frame is drawn.
- **Site pages**: the eight top-level pages set `data-first-screen` on the loader script.
- Browsers without `blocking="render"` or `rel="expect"` (currently Firefox) ignore both and behave as today, minus the font wait.

Measured with the change (same setup): no blank frame before any of the three pages; the new page appears at about 0.55 s (landing), 0.9–1.4 s (components list) and 0.35 s (examples). The finished pages are pixel-identical to today's (index, components, examples, kitchen sink, chip-list demo).

## Capabilities

### New Capabilities

### Modified Capabilities
- `loader`: an opt-in first-screen memory that loads a page's first-screen components early on repeat visits, render-blocking and with definitions held until parsing ends.
- `site-pages`: the cloak holds the previous page until the new one is parsed and no longer waits for web fonts; the top-level pages opt in to the loader's first-screen memory.

## Impact

`shared/page-cloak.js` (site only), `shared/kakao.js` (library, opt-in; default behaviour unchanged), the eight top-level pages' loader script tag, `tools/page-cloak/tests/page-cloak.test.js`, a loader test, `CHANGELOG.md` (Unreleased, Added and Site only), CATALOG.md and the kakao-ui skill where the loader's attributes are listed. No component code or markup changes.
