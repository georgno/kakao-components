# Spec Delta

## MODIFIED Requirements

### Requirement: Danger and disabled
`tone="danger"` SHALL colour the row's label (and a link or action row's chevron) in the danger colour. `disabled` SHALL dim the row, make a link or action row inert, and set `disabled` on its control.

#### Scenario: Disabled link row
- **WHEN** a link row is disabled
- **THEN** it is not focusable and does not navigate

#### Scenario: Danger row
- **WHEN** a page writes `<kakao-setting label="Delete account" tone="danger" action>`
- **THEN** the label and chevron are in the danger colour and the style checker accepts it
