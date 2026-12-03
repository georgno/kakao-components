# animated-number Specification

## Purpose
`<kakao-animated-number>` shows a number whose digits roll like an odometer when it changes.

## Requirements

### Requirement: Formatted, animated value
The component SHALL format `value` with `Intl.NumberFormat` using `locale` (default en-US), `decimals` and `sign-display`, and SHALL roll the changed digits over `duration` ms (default 600) when the value changes through the attribute or `update(n)`.

#### Scenario: Price change
- **WHEN** `update(19.99)` is called on an element showing 9.99 with `decimals="2"`
- **THEN** the digits roll to 19.99

### Requirement: Complete event
The component SHALL dispatch a bubbling, composed `animated-number-complete` event with `{ value }` when the digits have finished rolling to a new value.

#### Scenario: Roll finished
- **WHEN** `update(19.99)` is called and the roll ends
- **THEN** `animated-number-complete` fires with `{ value: 19.99 }`
