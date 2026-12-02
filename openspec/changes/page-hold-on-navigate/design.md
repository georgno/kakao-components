# Design

## Context

See proposal.md for why. Current state that shapes the approach:

- `shared/page-cloak.js` runs synchronously in `<head>`, after `shared/kakao.js`, and hides `body` with `opacity: 0` until `kakaoLoader.ready` (or the viewport tags with `data-viewport`), the fonts (capped at 1.5 s) and any `kakaoCloak.wait()` promises; 2.5 s safety reveal.
- The loader finds tags while the body is parsed and inserts each component's script only after its light-DOM CSS has loaded, so scripts are inserted after `<body>` exists and can never be render-blocking.
- The library's contract (CATALOG.md: component scripts with `defer`) means components upgrade after their children are parsed. Only card, menu, theme-switch, toc and tree-view handle an upgrade during parsing; the chip list, for one, treats chips parsed after its upgrade as added and animates them in.
- Chrome shows the previous page until the new document paints (paint holding); an `opacity: 0` body counts as a paint, so the previous page disappears about 0.1 s after the click.

Measurements (frame-by-frame screencast, Playwright Chromium, 4x CPU, fast 4G, warm cache, from components.html or index.html):

| variant | landing | components list | examples |
|---|---|---|---|
| today | blank ~0.2 s | blank 0.8–2.6 s, shown 1.1–3.5 s | blank ~0.1 s |
| + hold until parsed | blank ~0.15 s | blank 0–2 s, shown 2.7–3.4 s (font wait) | blank ~0.03 s |
| + no font wait | blank ~0.15 s | none, shown 0.9–2.9 s | one blank frame |
| + first-screen memory | none, shown ~0.55 s | none, shown 0.7–2 s | none, shown ~0.35 s |

Finished pages are pixel-identical between today and the last variant (index, components, examples, kitchen sink, chip-list demo); no console errors and no undefined tags on nine pages including tabs and toast demos.

## Goals / Non-Goals

**Goals:**
- The previous page stays on screen until the next one can be shown complete, on the site's pages, in Chromium-based browsers and Safari as far as they support render-blocking.
- No component changes; components keep upgrading with their children parsed.
- Nothing can leave a page frozen or hidden: every hold has a timeout.

**Non-Goals:**
- Pasting first frames into the site pages (many visible components there are light DOM and have none: button, table, tabs, aside menu, chip list, grid, flow).
- Cross-document view transitions; they animate between two frames but cannot delay the new page's first frame any further than render-blocking does.
- First visits from another site: nothing is remembered yet, so those still get the cloak (without the font wait).

## Decisions

1. **Hold the previous page with render-blocking, not by hiding the new one.** `<link rel="expect" href="#…" blocking="render">` inserted by `page-cloak.js` in the head blocks rendering until the target id is parsed or parsing ends; the id never exists, so it is "until parsed". Alternatives: removing the cloak (no blank frame, but the header bar, breadcrumb and components pop in and push content down); view transitions (see non-goals).
2. **Drop the cloak's font wait; preload the fonts instead.** `document.fonts.ready` waits for every font the layout touches, which on the components list routinely ran to the 1.5 s cap even with a warm cache, and it was the single largest delay once the blank frame was gone. Inter Tight is `font-display: swap` and cached after the first page; the icon subset is `font-display: block` (icons stay invisible, never wrong). `page-cloak.js` adds `<link rel="preload" as="font" crossorigin>` for `inter-tight-latin-normal.woff2` and `fa-solid-subset.woff2`, resolved against its own URL.
3. **Remember first-screen tags per page in `sessionStorage`.** At `DOMContentLoaded` the loader records tags outside `[hidden]` with `getBoundingClientRect().top < 1.25 * innerHeight` (the cloak's viewport rule). Remembering every tag was tried: the components list then blocks on ~60 scripts and appears at 2.9 s instead of 0.9 s. `sessionStorage` keeps it to the tab and never outlives a session, so a deploy that changes a page corrects itself on the next visit. Alternative: a hand-kept list on each page (drifts).
4. **Insert remembered scripts at once, render-blocking, in dependency order.** For remembered tags, `request()` inserts CSS links and scripts immediately (`blocking="render"`, scripts `async = false`), instead of scripts after their CSS. The CSS-first order exists so a script never runs before its CSS; here no element can upgrade before parsing ends (decision 5), and render-blocking CSS is applied before the first frame, so the order no longer matters for these files.
5. **Hold definitions until parsing ends.** While primed, `customElements.define` is wrapped: during `readyState === 'loading'` the class is kept in a map and defined on the first `readystatechange` (to `interactive`), which the parser fires in its last task, before any rendering opportunity; `customElements.get` also returns held classes (toast extends stack). This keeps the `defer` contract for every component. Tested alternative without holding: the chip list animated its chips in over ~20 frames.
6. **Every hold expires.** A `setTimeout(2000)` removes the `blocking` attribute from remembered links and scripts and removes the expect link; checked in Chromium that removing the attribute or element releases a stalled render block at once. 2 s stays under the cloak's 2.5 s safety reveal.
7. **Opt-in for the loader (`data-first-screen`), site pages opt in.** The loader is library code; storage writes and render-blocking change how a consumer's pages load, so consumers choose it. The cloak is site-only, so its changes apply to every page that loads it.

## Risks / Trade-offs

- [The previous page stays up to 2 s with no feedback beyond the browser's loading indicator on a slow repeat visit] → the timeout; on the measured setup the hold ends at 0.35–1.4 s, and the previous blank lasted as long.
- [A component defined during parsing by a script the page loads itself, while definitions are held] → held too, and defined at the same moment; `customElements.get` and `whenDefined` behave as if it were loaded with `defer`.
- [`readystatechange` listeners registered before the loader] → none on the site; the loader is the first script in the head, so its listener runs first.
- [Firefox, the reference browser, supports neither attribute] → ignored, behaviour as today without the font wait; verified by the unchanged cloak path. The visual check in Chromium covers the new path.
- [A font arrives after reveal on a cold first visit] → preload; Inter Tight swaps (metrics close to the fallback), icons appear when ready.

## Migration Plan

Site pages add `data-first-screen` to the loader's script tag. Consumers opt in the same way; nothing to change otherwise. Rollback: remove the attribute (loader) or revert `page-cloak.js`.
