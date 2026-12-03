# Spec Delta

## MODIFIED Requirements

### Requirement: Selecting a step
Activating a step's button by click, Enter or Space SHALL fire a cancelable, bubbling, composed `stepper-select` event with `{ index, value, label, previous, previousIndex }`; unless it is cancelled the stepper SHALL make that step current. Focus SHALL not be lost when a picked step stops being a button.

#### Scenario: Back to a done step
- **WHEN** a `clickable` stepper is on its third step and the first step is activated
- **THEN** `stepper-select` fires with index 0 and the first step becomes current

#### Scenario: Cancelled
- **WHEN** a page calls `preventDefault()` on `stepper-select`
- **THEN** the current step does not change
