# Spec Delta

## ADDED Requirements

### Requirement: Complete event
The component SHALL dispatch a bubbling, composed `animated-number-complete` event with `{ value }` when the digits have finished rolling to a new value.

#### Scenario: Roll finished
- **WHEN** `update(19.99)` is called and the roll ends
- **THEN** `animated-number-complete` fires with `{ value: 19.99 }`
