# Proposal

## Why

The site's own pages have drifted from the rules in AGENTS.md. 49 of 73 demo pages have example cards that don't start with an `<h3 slot="header">` title, and six still use the old layout with section headings outside the cards. aside-menu is missing from the styleguide's component audit. CATALOG.md is about 5k tokens against a 3k budget, and its "which one?" table lacks several look-alike pairs. Nothing checks any of this, so it drifts back. This is the last of five changes from the 2026-12-03 consistency audit (RULE-02 docs, RULE-04, RULE-05, RULE-06, TOOL-06 follow-up, DEMO-01, DEMO-02, DEMO-03).

## What Changes

- Every demo page follows the demo-page convention: each example is a `<kakao-card>` whose first child is `<h3 slot="header">`. Demo-only layout wrappers carry `data-demo-wrap`, so the generated Code tile shows the example's own markup. progress, toast, tabs, error-summary, meter, stack and grid move to that layout.
- A new style-check rule enforces it on `<body class="demo-page">` pages: a card without its h3 header, or an unmarked layout wrapper as a card's first child, is an error. Cards used as example content are exempted with `data-example`, as AGENTS.md describes.
- A test checks that every component in custom-elements.json has a row in the styleguide's component audit. aside-menu gets its row.
- kitchen-sink.html gains the components that fit a settings form and aren't there yet (decided per component in the design; the rest are recorded as not fitting).
- CATALOG.md's hand-written parts are trimmed to the budget, and the "which one?" table gets rows for switch-group / checkbox / step-switch / radio-group, slider / range-slider, table / grid-view, aside-menu / aside-sheet and text-input / textarea / tag-input.
- AGENTS.md records two decided exceptions: tooltip removes `hidden` once it takes over (as the component-conventions spec already says), and recipes/ and templates/ are consumer templates that don't load page-cloak.js.

## Capabilities

### New Capabilities

- `demo-pages`: the layout of the component demo pages (one card per example, its title, demo-only markers, the generated Code tile) and the check that keeps it.

### Modified Capabilities

- `site-pages`: the styleguide's component audit lists every component, checked by a test.
- `catalog`: the "which one?" table covers the library's look-alike groups within the token budget.

## Impact

- `components/*/demo.html` (49 pages, mostly moving titles into cards), `tools/style-rules/` (new rule plus tests), `tools/tests/` (audit-coverage test), `styleguide.html`, `kitchen-sink.html`, CATALOG.md, AGENTS.md.
- No component code and no public API changes: `**Upgrade:** none.` A "Site only" CHANGELOG entry.
- Every changed page gets `node tools/visual-check.js` and the designer review.
