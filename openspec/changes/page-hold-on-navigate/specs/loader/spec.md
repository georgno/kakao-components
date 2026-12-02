# Spec Delta

## ADDED Requirements

### Requirement: First-screen memory
When the loader's script tag carries `data-first-screen`, `shared/kakao.js` SHALL remember, per page path and browser tab (session storage), the kakao tags that were on the page's first screen when parsing ended: outside `[hidden]` subtrees and with a top above 1.25 viewport heights. On a later load of that page in the same tab, while the head is still being parsed, it SHALL request those tags (and what they require and are enhanced by) at once, render-blocking, so the browser keeps the previous page on screen until they have run. The render block SHALL be released after at most 2 s even if a file never arrives. Elements those early scripts define SHALL NOT be defined before parsing ends: their definitions SHALL be held and made when the document stops loading, before the browser can draw a frame, so every component upgrades with its children parsed, as with `defer`. `customElements.get()` SHALL return a held class, so components that extend another still work. Without `data-first-screen`, with nothing remembered, or when storage is blocked, the loader SHALL behave as before. Tags remembered but no longer on the page SHALL only cost their download; unknown tags SHALL be ignored.

#### Scenario: Repeat visit holds the previous page
- **WHEN** a reader in a browser that supports render-blocking goes from a page back to a page with `data-first-screen` that was opened earlier in the same tab
- **THEN** the previous page stays on screen until the new page's first-screen components are defined, and no empty page is drawn in between

#### Scenario: Components upgrade with their children
- **WHEN** a remembered chip list's script runs before the parser has reached its chips
- **THEN** the chip list is defined only when parsing ends, finds all its chips at once and plays no add animation, and the page looks the same as without the memory

#### Scenario: A remembered file stalls
- **WHEN** a remembered component script never answers
- **THEN** rendering resumes after at most 2 s and the page is shown as without the memory

#### Scenario: First visit
- **WHEN** a page with `data-first-screen` opens for the first time in a tab
- **THEN** the loader loads components as before and remembers the first screen's tags for the next visit
