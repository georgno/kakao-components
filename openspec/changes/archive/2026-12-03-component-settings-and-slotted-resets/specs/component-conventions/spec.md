# Spec Delta

## ADDED Requirements

### Requirement: Size variants in the settings block
A component's per-size defaults (`--kakao-<name>-sm-*`, `--kakao-<name>-lg-*`) SHALL live in its settings block like every other default, and the size rules SHALL refer to them, so they appear on the construction page and in tokens.json.

#### Scenario: Small text input height
- **WHEN** the construction page of text-input changes the small height and saves
- **THEN** every `<kakao-text-input size="sm">` is drawn at the new height after a reload, and tokens.json carries the new value

### Requirement: Slotted text keeps the component's spacing
Headings, titles and descriptions that a shadow component lays out from slotted content SHALL keep the margins the component gives them whatever the page's own heading styles are.

#### Scenario: Card header on a page with heading margins
- **WHEN** a page styles `h3 { margin: 2rem 0 }` and has `<kakao-card><h3 slot="header">Title</h3>…</kakao-card>`
- **THEN** the card header has the same height as on a page without that rule
