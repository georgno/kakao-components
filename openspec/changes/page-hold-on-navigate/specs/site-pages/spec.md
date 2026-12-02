# Spec Delta

## MODIFIED Requirements

### Requirement: Shared shell
The top-level pages index, components, kitchen-sink, styleguide, tokens, changelog, examples and bmi-calculator SHALL load the library through the loader head (kakao.css, kakao.js with `data-first-screen`, then page-cloak.js) and share one header bar (marked `data-site-bar`) with the site links (the current one marked `aria-current="page"`), the Examples menu and the theme and settings controls. Links between them SHALL be ordinary navigations. `page-cloak.js` SHALL wait for `kakaoLoader.ready` when the loader is on the page; heavy pages (`components.html`, `kitchen-sink.html`) SHALL pass `data-viewport` on the `page-cloak.js` script tag so the cloak waits for the visible, undrawn `kakao-*` tags down through the viewport (`!el.closest('[hidden]')` and `rect.top < innerHeight * 1.25`), raced with `kakaoLoader.ready`, while still waiting for `kakaoLoader.ready` when `location.hash` is set. `page-cloak.js` SHALL hold rendering until the page is parsed (render-blocking, released after at most 2 s), so the browser keeps the previous page on screen instead of drawing the empty, cloaked page. It SHALL NOT wait for web fonts; it SHALL preload the Inter Tight latin file and the icon subset so they are usually there on first paint.

#### Scenario: Move between site pages
- **WHEN** the user follows a header-bar link between two top-level pages
- **THEN** the browser loads the page as usual, with the same bar, and no page-transition script is loaded

#### Scenario: No empty page between pages
- **WHEN** the user, in a browser that supports render-blocking, follows a link from one top-level page to the landing page, the components list or the examples page they opened before in the same tab (4x CPU, fast 4G)
- **THEN** the previous page stays on screen until the new page is shown complete, with no frame showing only the page background

#### Scenario: Browser without render-blocking
- **WHEN** a browser ignores `blocking="render"` and `rel="expect"`
- **THEN** the cloak works as before, without the font wait, and the page is never left hidden

#### Scenario: Heavy page reveals once its viewport is ready
- **WHEN** `components.html` or `kitchen-sink.html` opens on throttled mobile without a `#fragment`
- **THEN** the page reveals before the 2.5 s safety timer once every visible component down through the viewport is defined, with 0 CLS and no undefined components visible in the viewport

#### Scenario: Fragment jump waits for full layout
- **WHEN** a top-level page opens with a `#fragment` in the URL
- **THEN** `page-cloak.js` waits for `kakaoLoader.ready` so the jump lands at the target's final position
