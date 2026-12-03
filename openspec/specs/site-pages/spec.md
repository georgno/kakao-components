# site-pages Specification

## Purpose
The top-level pages share one shell: the loader head and the same header bar. They navigate with ordinary page loads (page transitions were dropped).

## Requirements

### Requirement: Shared shell
The top-level pages index, components, kitchen-sink, styleguide, tokens, changelog, examples and bmi-calculator SHALL load the library through the loader head (kakao.css, kakao.js, then page-cloak.js) and share one header bar (marked `data-site-bar`) with the site links (the current one marked `aria-current="page"`), the Examples menu and the theme and settings controls. Links between them SHALL be ordinary navigations. `page-cloak.js` SHALL wait for `kakaoLoader.ready` when the loader is on the page; heavy pages (`components.html`, `kitchen-sink.html`) SHALL pass `data-viewport` on the `page-cloak.js` script tag so the cloak waits for the visible, undrawn `kakao-*` tags down through the viewport (`!el.closest('[hidden]')` and `rect.top < innerHeight * 1.25`), raced with `kakaoLoader.ready`, while still waiting for `kakaoLoader.ready` when `location.hash` is set.

#### Scenario: Move between site pages
- **WHEN** the user follows a header-bar link between two top-level pages
- **THEN** the browser loads the page as usual, with the same bar, and no page-transition script is loaded

#### Scenario: Heavy page reveals once its viewport is ready
- **WHEN** `components.html` or `kitchen-sink.html` opens on throttled mobile without a `#fragment`
- **THEN** the page reveals before the 2.5 s safety timer once every visible component down through the viewport is defined, with 0 CLS and no undefined components visible in the viewport

#### Scenario: Fragment jump waits for full layout
- **WHEN** a top-level page opens with a `#fragment` in the URL
- **THEN** `page-cloak.js` waits for `kakaoLoader.ready` so the jump lands at the target's final position

### Requirement: Long pages skip off-screen sections
The style guide's sections, the changelog's releases and the demo pages' example cards SHALL use `content-visibility: auto` with a `contain-intrinsic-size: auto <estimate>` per kind of element, and SHALL be drawn as usual while pointed at, focused or holding an expanded control. Content at the top of a page and the site bar SHALL NOT be skipped. A page SHALL only get it where it shows the page sooner on throttled mobile without changing its behaviour. The rule SHALL stay in the site's page CSS, never in a component or in the CSS consumers load.

#### Scenario: Scrolling a long page
- **WHEN** the reader scrolls through the style guide, the changelog or a demo page
- **THEN** each section draws before it enters the viewport, components inside lay out as without skipping, and nothing visible shifts

#### Scenario: Jumping to a section
- **WHEN** the page opens with a `#fragment`, or the reader follows a toc or in-page link to a section far down
- **THEN** the page lands at the target as it did before

#### Scenario: Finding, printing, assistive technology
- **WHEN** the reader searches the page, prints it, or a screen reader lists its headings
- **THEN** skipped sections are found, printed and listed like the rest

### Requirement: Component audit lists every component
The styleguide's component audit (`<section id="audit">`) SHALL have one row per component in custom-elements.json, and a test SHALL fail when a component has no row.

#### Scenario: New component without a row
- **WHEN** a component is added and the styleguide's audit has no row for it
- **THEN** `node --test` fails and names the component
