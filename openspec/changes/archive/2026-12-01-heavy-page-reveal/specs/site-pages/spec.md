# Spec Delta

## MODIFIED Requirements

### Requirement: Shared shell
The top-level pages index, components, kitchen-sink, styleguide, tokens, changelog, examples and bmi-calculator SHALL load the library through the loader head (kakao.css, kakao.js, then page-cloak.js) and share one header bar (marked `data-site-bar`) with the site links (the current one marked `aria-current="page"`), the Examples menu and the theme and settings controls. Links between them SHALL be ordinary navigations. `page-cloak.js` SHALL wait for `kakaoLoader.ready` when the loader is on the page; heavy pages (`components.html`, `kitchen-sink.html`) SHALL pass `data-viewport` on the `page-cloak.js` script tag so the cloak waits for the visible, undrawn `kakao-*` tags down through the viewport (`!el.closest('[hidden]')` and `rect.top < innerHeight * 1.25`), raced with `kakaoLoader.ready`, while still waiting for `kakaoLoader.ready` when `location.hash` is set.

#### Scenario: Heavy page reveals once its viewport is ready
- **WHEN** `components.html` or `kitchen-sink.html` opens on throttled mobile without a `#fragment`
- **THEN** the page reveals before the 2.5 s safety timer once every visible component down through the viewport is defined, with 0 CLS and no undefined components visible in the viewport

#### Scenario: Fragment jump waits for full layout
- **WHEN** a top-level page opens with a `#fragment` in the URL
- **THEN** `page-cloak.js` waits for `kakaoLoader.ready` so the jump lands at the target's final position
