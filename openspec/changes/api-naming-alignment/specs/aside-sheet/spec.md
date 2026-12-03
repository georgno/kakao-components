# Spec Delta

## MODIFIED Requirements

### Requirement: Opening and closing
The `open` attribute SHALL reflect the state. `open()`, `close(returnValue)` and `toggle()` SHALL open and close it and `isOpen` SHALL report it; setting or removing `open` directly SHALL also open or close it. Methods called before the element is connected SHALL take effect once it connects.

#### Scenario: Opened from script
- **WHEN** a script calls `sheet.open()`
- **THEN** the sheet gets the `open` attribute and slides in

### Requirement: Events
The sheet SHALL dispatch `sheet-open` when it opens; `sheet-close`, cancelable, before a close by the user or by `close()`, with `{ reason, returnValue }` (reason `escape`, `scrim`, `button`, `swipe` or `method`); and `sheet-closed` with the same detail once it has left (reason `attribute` when `open` was removed directly). Events SHALL bubble and be composed and SHALL also be emitted as triggers.

#### Scenario: Cancelled close
- **WHEN** a `sheet-close` listener calls `preventDefault()` and the user presses Escape
- **THEN** the sheet stays open and no `sheet-closed` is dispatched
