# Proposal

## Why

On throttled mobile (1.6 Mbps, 150 ms RTT, 4x CPU), `components.html` and `kitchen-sink.html` hold the page hidden until the 2.5 s safety timer in `shared/page-cloak.js` fires (or almost fires):

- `components.html` loads 72 components (374 instances, ~4.7–5.3 s cold, ~4.0 s warm), so `kakaoLoader.ready` finishes long after the 2.5 s safety reveal. The reader stares at a blank page for 3.5–4.0 s even though the visible top viewport (`header-bar`, `menu`, `button`, `breadcrumb`, `toc`, `accordion`) is ready around 2.0 s.
- `kitchen-sink.html` has 24 component types that only appear inside its three `[hidden]` tab panels, ahead of the visible summary card in document order. `shared/kakao.js` downloads and executes all 24 hidden-tab components before the summary card, and `shared/page-cloak.js` waits for all 53 tags (~2.9–3.4 s cold) before revealing Tab 1.

## What Changes

- **`shared/kakao.js`:** prioritise visible components ahead of components inside `[hidden]` subtrees. During initial HTML parsing (`readyState === 'loading'`), the `MutationObserver` requests visible tags immediately and leaves `[hidden]`-subtree tags for `DOMContentLoaded`'s `scan()`, which queues visible tags first and `[hidden]`-subtree tags right after them. After parsing, dynamically added subtrees still load immediately, visible tags first. `kakaoLoader.ready` still resolves only once every tag the parsed page uses has loaded.
- **`shared/page-cloak.js`:** add an opt-in `data-viewport` attribute on the script tag for heavy loader pages (`components.html`, `kitchen-sink.html`). When set and there is no `#fragment` hash (`location.hash`), wait for the visible, undrawn `kakao-*` tags from the top of the document down through the viewport (`!el.closest('[hidden]')` and `rect.top < innerHeight * 1.25`) to be defined — raced with `kakaoLoader.ready` so a failed script never stalls the reveal. Lighter pages (including `index.html`, whose `.portal::before` glow spans off-screen hero cards, and `changelog.html`, which renders badges asynchronously) and `#fragment` loads keep waiting for `kakaoLoader.ready`. The font wait (capped at 1.5 s), explicit `kakaoCloak.wait()` hooks, early reveal for fully framed pages, and the 2.5 s safety timer stay unchanged.

## Capabilities

### New Capabilities

### Modified Capabilities
- `loader`: visible tags are requested ahead of tags inside `[hidden]` subtrees.
- `site-pages`: `page-cloak.js` reveals once visible tags down through the viewport are defined (or `kakaoLoader.ready` when a `#fragment` is set or a script fails).

## Impact

`shared/kakao.js` (benefits consumers as well as the site; generated map unchanged), `shared/page-cloak.js` (site only), `components.html`, `kitchen-sink.html`, unit tests (`tools/page-cloak/tests/page-cloak.test.js`), and `CHANGELOG.md` under Unreleased. No component API or markup changes.
