## ADDED Requirements

### Requirement: Hydrate a declarative shadow root
A shadow DOM component SHALL adopt a shadow root that the HTML parser already attached from a `<template shadowrootmode="open">`, instead of building its shadow root again, and SHALL then behave exactly as if it had built the root itself. Without a declarative root it SHALL build its root as before.

#### Scenario: Server-rendered component
- **WHEN** a page contains a component with a declarative shadow root and its script loads later
- **THEN** the component is painted finished before the script runs, does not move or resize when the script runs, and responds to attributes and events as usual

#### Scenario: Plain markup
- **WHEN** a page contains the component without a declarative shadow root
- **THEN** it renders as it does today

### Requirement: Server-renderable first frame
A shadow DOM component SHALL be able to produce its first frame, its initial shadow markup (styles, structure, slots) for its default attributes, from the same source its browser code builds its shadow root from, so markup rendered on the server and markup built in the browser match. `tools/export-first-frames.js` SHALL write each frame as a committed generated file, `components/<name>/<name>.frame.html`, holding a `<template shadowrootmode="open">` that a server pastes inside the element; nothing runs at render time. The frame SHALL be valid without JS: it shows no broken or half-built pieces, at most reserved space.

#### Scenario: Same output
- **WHEN** the frame is generated and the component is built in the browser without a declarative root
- **THEN** both shadow roots start with the same structure and styles

#### Scenario: Stale frame
- **WHEN** a component's render source changes and its frame file is not regenerated
- **THEN** `node tools/export-first-frames.js --check` exits 1 and names the file

#### Scenario: Content built from attributes
- **WHEN** a component builds content from attributes (list-data, generated icons)
- **THEN** the frame reserves its space where it can and the content appears on upgrade, while slotted light content shows at once at its final size
