# Spec Delta

## ADDED Requirements

### Requirement: First frame or a reason
Every shadow DOM component SHALL have a generated first frame or a header note saying why it has none. `node tools/export-first-frames.js --check` SHALL exit 1 and name a shadow component that has neither.

#### Scenario: New shadow component without a frame
- **WHEN** a shadow component is added with no `firstFrame` and no note in its header
- **THEN** `--check` exits 1 and names it

### Requirement: Subclass frames use their own styles
A component that extends another component's class SHALL get a first frame built with its own styles, not the base component's.

#### Scenario: Toast frame
- **WHEN** `node tools/export-first-frames.js` runs
- **THEN** it writes `components/toast/toast.frame.html` with the toast's styles, and a page with a pasted toast frame and a written `<kakao-alert>` shows no alert across the page before toast.js runs; the toast appears in its corner on upgrade
