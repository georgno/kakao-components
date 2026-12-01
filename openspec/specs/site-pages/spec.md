# site-pages Specification

## Purpose
The top-level pages share one shell: the loader head and the same header bar. They navigate with ordinary page loads (page transitions were dropped).

## Requirements

### Requirement: Shared shell
The top-level pages index, components, kitchen-sink, styleguide, tokens, changelog, examples and bmi-calculator SHALL load the library through the loader head (kakao.css, kakao.js, then page-cloak.js) and share one header bar (marked `data-site-bar`) with the site links (the current one marked `aria-current="page"`), the Examples menu and the theme and settings controls. Links between them SHALL be ordinary navigations. page-cloak.js SHALL wait for `kakaoLoader.ready` when the loader is on the page.

#### Scenario: Move between site pages
- **WHEN** the user follows a header-bar link between two top-level pages
- **THEN** the browser loads the page as usual, with the same bar, and no page-transition script is loaded
