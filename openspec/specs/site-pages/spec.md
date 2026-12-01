# site-pages Specification

## Purpose
The top-level pages share one shell: the loader head and the same header bar. They navigate with ordinary page loads (page transitions were dropped).

## Requirements

### Requirement: Shared shell
The top-level pages index, components, kitchen-sink, styleguide, tokens, changelog, examples and bmi-calculator SHALL load the library through the loader head (kakao.css, kakao.js, then page-cloak.js) and share one header bar (marked `data-site-bar`) with the site links (the current one marked `aria-current="page"`), the Examples menu and the theme and settings controls. Links between them SHALL be ordinary navigations. page-cloak.js SHALL wait for `kakaoLoader.ready` when the loader is on the page.

#### Scenario: Move between site pages
- **WHEN** the user follows a header-bar link between two top-level pages
- **THEN** the browser loads the page as usual, with the same bar, and no page-transition script is loaded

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
