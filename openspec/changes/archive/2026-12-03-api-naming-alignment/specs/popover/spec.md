# Spec Delta

## ADDED Requirements

### Requirement: Events
The popover SHALL dispatch bubbling, composed `popover-open` when it opens, `popover-close` when it closes and `popover-select` when an item in it is picked, with the details its header lists.

#### Scenario: Item picked
- **WHEN** a user picks an item in an open popover menu
- **THEN** `popover-select` fires with `{ name, index, label, value }` for that item
