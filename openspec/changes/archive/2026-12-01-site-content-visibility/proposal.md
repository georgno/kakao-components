# Proposal

## Why

The long site pages (style guide, changelog, demo pages) lay out and paint every section at load, although the reader sees one screen of it. On throttled mobile that work shows: a prototype with `content-visibility: auto` on their sections showed the style guide 0.2 to 0.35 s sooner and halved its long-task time, the table demo 0.28 s sooner and the components list up to 0.36 s sooner. Unthrottled desktops see no difference, and no harm.

## What Changes

- The style guide's sections, the changelog's releases and the demo pages' example cards get `content-visibility: auto`: the browser skips layout and paint of the ones far from the viewport. Each kind gets a `contain-intrinsic-size: auto <estimate>` (larger on narrow screens), so the scrollbar stays steady and the real size is remembered once drawn.
- Nothing near the top of a page and nothing in the site bar is skipped. A skipped element is drawn as usual while pointed at, focused or holding an expanded control, so popups can reach past it. Pages where it shows no gain or breaks something stay as they are: the kitchen sink (its tab panels are hidden anyway) and the components list (no gain on a cold load, and its sidebar toc scrolls smoothly to a position measured with estimated card heights, landing off target).
- Behaviour stays the same: the toc's scrollspy, anchor jumps, find in page, printing, the demo pages' code accordions, components that measure themselves, the page cloak and the accessibility tree; no layout shift while scrolling.

## Capabilities

### New Capabilities

### Modified Capabilities
- `site-pages`: long site pages skip rendering of off-screen sections.

## Impact

`styleguide.html`, `changelog.html` and `shared/demo.css` (`.demo-page` only), CHANGELOG under Site only. Site only: no component and no consumer-facing CSS (`shared/kakao.css`, component files) changes; vendoring copies nothing new.
