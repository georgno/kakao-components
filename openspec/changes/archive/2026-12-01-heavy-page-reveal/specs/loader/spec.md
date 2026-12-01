# Spec Delta

## MODIFIED Requirements

### Requirement: Loader
`shared/kakao.js`, loaded in the head without `defer`, SHALL apply a saved theme before the first paint, and load every kakao component the page uses on first use: shared/component-api.js before any component, then for each component the components it requires and those it is enhanced by, its light-DOM CSS (inserted where the loader script is, so page CSS after it still wins), then its script, each script after the scripts it depends on. Tags outside `[hidden]` subtrees SHALL be requested ahead of tags that only appear inside `[hidden]` subtrees (during initial HTML parsing, `[hidden]`-subtree tags are picked up at `DOMContentLoaded` after visible tags). It SHALL find tags in the parsed page and in markup added later, and a `theme-picker` control SHALL load the theme switch. It SHALL load files relative to its own URL, keeping that URL's query, and SHALL skip tags that are already defined and files the page already loads. Until a tag is defined it SHALL be hidden (visibility); it SHALL be shown when its file or a file it requires fails to load (also a script the page loads itself), and at the latest 3 s after it was found, while other tags stay hidden until ready. A saved theme SHALL set data-kakao-theme and data-bs-theme before the first paint, as theme-switch.js does. `kakaoLoader.load(...tags)` SHALL load tags on demand and resolve once they are defined; `kakaoLoader.ready` SHALL resolve once everything the parsed page uses is loaded.

#### Scenario: Visible components load before hidden tab panels
- **WHEN** a page with the loader has visible components after a `[hidden]` tab panel containing other components
- **THEN** the visible components are requested ahead of the hidden-panel components, and `kakaoLoader.ready` still resolves once both sets have loaded
