# Spec Delta

## ADDED Requirements

### Requirement: Look-alike groups
The "which one?" table SHALL have a row for each group of components a page author could mistake for one another, saying when to use which: at least the groups it has today (among them chip / badge and dialog / aside-sheet / floating-window) plus switch-group / checkbox / step-switch / radio-group, slider / range-slider, table / grid-view, aside-menu / aside-sheet and text-input / textarea / tag-input. The whole file SHALL stay within the catalog's token budget.

#### Scenario: Choosing a toggle
- **WHEN** an agent reads CATALOG.md to pick between a switch and a checkbox
- **THEN** one row of the table says when each fits

#### Scenario: Budget kept
- **WHEN** the rows are added
- **THEN** `node tools/catalog.js --check` shows no size warning
