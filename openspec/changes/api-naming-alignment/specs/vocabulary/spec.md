# Spec Delta

## ADDED Requirements

### Requirement: Overlay and notice verbs
A component that opens over the page (dialog, aside-sheet, floating-window, popover, menu, command-palette, aside-menu) SHALL use `open()` / `close()` / `toggle()` and `<thing>-open` / `<thing>-close` events. A notice shown in the page flow (alert, toast, stack, accordion) SHALL use `show()` / `hide()`.

#### Scenario: Sheet like a dialog
- **WHEN** a page opens a kakao-aside-sheet and a kakao-dialog from script
- **THEN** both are opened with `open()` and announce it with `sheet-open` and `dialog-open`

### Requirement: Previous value in change events
A change event whose detail carries the earlier state SHALL name it `previous`. Existing keys such as `previousIndex` MAY stay beside it.

#### Scenario: Stepper change
- **WHEN** a stepper moves from step 1 to step 2
- **THEN** `stepper-change` carries `previous: 1` as well as `previousIndex: 1`

### Requirement: Deprecated names
A renamed attribute, method or event SHALL keep working for the next minor release: the old event is dispatched beside the new one, the old attribute is read and the old method is called through. Using an old attribute or method SHALL log one console warning per page naming the new one. The CHANGELOG's upgrade note SHALL list each rename.

#### Scenario: Old attribute
- **WHEN** a page in the release after the rename writes `<kakao-spinner stacked show-label>`
- **THEN** the label is under the ring and the console warns once to use `layout="stacked"`

#### Scenario: Old event
- **WHEN** a page listens for `kakao-popover-open` in the release after the rename
- **THEN** its listener still runs, together with listeners for `popover-open`

## REMOVED Requirements

### Requirement: Temporary legacy events
**Reason**: popover and animated-number events are renamed to `popover-*` and `animated-number-complete`; only the button's `kakao-button-*` events remain legacy.
**Migration**: Listen for `popover-open`, `popover-close`, `popover-select` and `animated-number-complete`. The old names are dispatched too until the next minor release.
