# demo-pages Specification

## Purpose

How a component's demo page shows its examples, so every page reads the same way and its generated Code tiles show only the example's own markup.

## Requirements

### Requirement: One card per example
On a page with `<body class="demo-page">`, every example SHALL be a `<kakao-card>` whose first child is its title, `<h3 slot="header">`. An example whose component is itself a box (accordion, card, settings group) MAY stand bare as a `data-example` element instead.

#### Scenario: Section title outside the card
- **WHEN** a demo page has an `<h2>` and `<p>` above a card that has no `<h3 slot="header">`
- **THEN** `node tools/style-check.js` reports an error naming the page and the card

#### Scenario: Card used as the example
- **WHEN** the card demo shows a `<kakao-card data-example>` as the example itself
- **THEN** the check accepts it

### Requirement: Demo-only wrappers are marked
A layout element inside an example card that only arranges the example (a row of buttons, a stack with a max width) SHALL carry `data-demo-wrap`, and a control that only drives the demo SHALL carry `data-demo-only`, so the Code tile leaves them out.

#### Scenario: Unmarked row
- **WHEN** a card's first element after its title is `<div class="row">` without `data-demo-wrap` or `data-demo-only`
- **THEN** the style checker reports it as an error

#### Scenario: Code tile
- **WHEN** a card wraps two buttons in `<div class="row" data-demo-wrap>`
- **THEN** the card's Code tile shows the two buttons without the wrapper
