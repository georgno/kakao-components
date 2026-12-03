# Spec Delta

## ADDED Requirements

### Requirement: Retired names
The names renamed in the 2026-12-03 naming alignment SHALL no longer work: popover's `kakao-popover-*` events, `kakao-animated-number-complete`, stepper's `step-select`, aside-sheet's `show()` / `hide()` and `sheet-show` / `sheet-hide` / `sheet-hidden`, kakao-setting's `variant="danger"` and spinner's `stacked`.

#### Scenario: Old sheet event
- **WHEN** a page listens for `sheet-hidden` and the sheet closes
- **THEN** its listener does not run; `sheet-closed` does
