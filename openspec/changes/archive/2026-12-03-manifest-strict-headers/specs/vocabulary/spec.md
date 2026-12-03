# Spec Delta

## MODIFIED Requirements

### Requirement: Events
Event names SHALL be kebab-case, `<component or thing>-<verb>`, without a `kakao-` prefix; the button's `kakao-button-*` events and the temporary legacy events are the listed exceptions. Every event SHALL be listed in the header's EVENTS section, plain `input` / `change` included where the component sends them.

#### Scenario: A new event with a prefix
- **WHEN** a header lists an event `kakao-foo-change`
- **THEN** `node --test` fails

## ADDED Requirements

### Requirement: Temporary legacy events
Popover's `kakao-popover-open`, `kakao-popover-close` and `kakao-popover-item-select` and animated-number's `kakao-animated-number-complete` SHALL be accepted by the vocabulary test as legacy exceptions, each listed with the reason "renamed in api-naming-alignment", until that change renames them.

#### Scenario: Popover events visible
- **WHEN** the popover header lists its events and the manifest is regenerated
- **THEN** the manifest has the three `kakao-popover-*` events and `node --test` passes
