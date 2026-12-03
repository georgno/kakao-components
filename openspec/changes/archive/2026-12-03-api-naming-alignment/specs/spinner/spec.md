# Spec Delta

## MODIFIED Requirements

### Requirement: Label and status
The component SHALL expose a status (`role="status"`) whose text is `label`, or "Loading" when `label` is absent or empty, and SHALL hide the ring from assistive technology. With `show-label` the label SHALL also be visible beside the ring, and with `layout="stacked"` under it, centred. The label SHALL not be read twice.

#### Scenario: Default name
- **WHEN** a screen reader meets `<kakao-spinner>`
- **THEN** it reads "Loading"

#### Scenario: Visible label
- **WHEN** a spinner has `label="Saving draft"` and `show-label`
- **THEN** "Saving draft" is shown beside the ring and read once

#### Scenario: Stacked label
- **WHEN** a spinner has `show-label` and `layout="stacked"`
- **THEN** the label is under the ring, centred
