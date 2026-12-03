# Proposal

## Why

`tools/manifest.js` drops header lines it can't read without a word, so about 30 components have documented API (methods, events, attributes) that never reaches `custom-elements.json`, and with it the catalog, the loader map, `tools/api.js` and the vocabulary test. Every check passes because every check reads the same incomplete output. This change makes the losses visible and fixes the headers, without changing any component's behaviour. It is the first of five changes from the 2026-12-03 consistency audit (findings TOOL-01 report mode, HDR-01 to HDR-10, HDR-03, TOOL-07).

## What Changes

- `node tools/manifest.js --strict` reports every header problem the parser now skips: a non-canonical API section title, a two-line section title, an `ATTRIBUTES:` / `METHODS:`-style inline heading outside a dashed title, an indented line in an API section that is neither an entry nor a continuation, and a name rejected for its kind. It exits 1 when there are any. The default run and `--check` keep their current behaviour (change `manifest-enums-and-errors` makes the strict rules the default).
- A new test compares each header with its code: every name in `observedAttributes` is a documented attribute, and every event name the component dispatches is a documented event (a short allowlist covers native and internal events).
- Header fixes so `--strict` and the new test pass, with no API change:
  - switch-group: methods written as `name(args)  description`; `switch-drag-end` listed; a PROPERTIES section (HDR-01).
  - popover: one-line EVENTS title, so its three events parse (HDR-02).
  - Canonical section titles: `PUBLIC API`, `PUBLIC METHODS`, `API`, `PROPERTIES AND METHODS` and the slash forms become `PROPERTIES` and `METHODS` in 29 headers (HDR-03).
  - pagination, stepper, toc, tree-view and breadcrumb get real PROPERTIES / METHODS sections instead of inline paragraphs (HDR-04).
  - tooltip: METHODS entries that parse and a dashed EVENTS section (HDR-05).
  - Single-space, name-only and comma-joined entries rewritten in the standard form (HDR-06, HDR-07, HDR-08).
  - Event details moved to the front of the description so they are captured (HDR-09); list's `scroll-end` gets its `{ edge }`.
  - animated-number documents `kakao-animated-number-complete` in a new EVENTS section (HDR-10).
- The two `kakao-`-prefixed event families that now become visible (popover, animated-number) go on the vocabulary test's legacy list, with the reason "renamed in api-naming-alignment". That change renames them and takes them off the list again.
- The manifest.js doc comment and the custom-elements-manifest spec state the canonical titles (TOOL-07).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `custom-elements-manifest`: the header format names the canonical section titles and entry shapes; a `--strict` report lists what doesn't parse; headers are checked against the code's observed attributes and dispatched events.
- `vocabulary`: the legacy event exceptions temporarily include the popover and animated-number events, until `api-naming-alignment` renames them.

## Impact

- `tools/manifest.js`, `tools/tests/manifest.test.js`, a new header-vs-code test in `tools/tests/`, `tools/tests/vocabulary.test.js` (LEGACY_EVENTS).
- Headers of about 35 components (comments only; no runtime code changes).
- Regenerated: `custom-elements.json`, `CATALOG.md` (component list), the loader map in `shared/kakao.js`. The manifest gains members and events; nothing is removed. `tools/api.js` output grows accordingly.
- No CHANGELOG upgrade bullet (`**Upgrade:** none.`): a "Fixed" entry notes that custom-elements.json now lists the previously missing API.
