# component-conventions Specification

## Purpose
Shared rules every kakao component follows, so components behave alike and can be combined on one page or in a form.

## Requirements

### Requirement: Naming and theming
Every component SHALL be a custom element named `kakao-<generic name>` and SHALL expose its theming hooks as CSS custom properties named `--kakao-<component>-*`. Every visual value its construction page controls SHALL be such a custom property rather than a hard-coded value.

#### Scenario: Element registration
- **WHEN** a component script is loaded twice on the same page
- **THEN** it registers its element only once (guarded by `customElements.get`) and no error is thrown

#### Scenario: Theming from the page
- **WHEN** a page sets a documented `--kakao-<component>-*` property on the element or an ancestor
- **THEN** the component uses that value instead of its default

### Requirement: JSON configuration attribute
Components that take structured configuration SHALL read it from a `list-data` attribute containing JSON and SHALL never use an attribute named `data`.

#### Scenario: Invalid JSON
- **WHEN** `list-data` contains invalid JSON
- **THEN** the component keeps working with no items instead of throwing

### Requirement: Composed events
Custom events dispatched by a shadow-DOM component SHALL bubble and be composed, so a listener on `document` receives them.

#### Scenario: Listening on an ancestor
- **WHEN** a user changes a component's state
- **THEN** a listener on `document` receives the component's change event with the documented `detail`

### Requirement: Calls before upgrade
Public methods called before the element is connected SHALL be queued and applied once it connects.

#### Scenario: Early method call
- **WHEN** a script calls `setData()` on an element that is not yet connected
- **THEN** the data is applied when the element connects

### Requirement: No dependencies and inlineable source
Component sources SHALL be plain JavaScript without external dependencies or a build step, and SHALL NOT contain a literal closing script tag, so they can be inlined into a `<script>` element.

#### Scenario: Inlining a component
- **WHEN** a component file is pasted inside a `<script>` element of an HTML page
- **THEN** the page parses and the component works

### Requirement: Accessible interaction
Interactive components SHALL be fully usable from the keyboard, SHALL show a visible `:focus-visible` outline, and SHALL expose matching ARIA roles and states.

#### Scenario: Keyboard only
- **WHEN** a user operates a component with only the keyboard
- **THEN** every action available to pointer users is reachable

### Requirement: Settings block
Each component's default custom property values SHALL live in exactly one marked settings block in its source: the `.js` file for shadow DOM components, the `.css` file for light DOM components. A default in that block MAY refer to a main variable as `var(--kakao-<token>, <fallback>)`. Values outside the block SHALL refer to the custom properties instead of repeating them.

#### Scenario: Saved defaults apply everywhere
- **WHEN** the settings block of a component is changed
- **THEN** every page using that component shows the new defaults after a reload, with no other file changed

#### Scenario: Existing look unchanged
- **WHEN** a component is moved to a settings block without saving anything
- **THEN** it looks exactly as before

### Requirement: Themed colours
Every colour setting of a component SHALL default to a theme colour role (`var(--kakao-color-<role>, <literal>)`) or to an expression of other settings. The only exceptions are fixed, theme-independent colours such as white switch thumbs and file-type tags. Hard-coded colours outside the settings block SHALL NOT be used for anything the theme should change.

#### Scenario: Dark page
- **WHEN** a page selects the dark theme
- **THEN** every component on it uses dark colours without any component-specific setting

### Requirement: Own glyphs as inline SVG
A component SHALL draw every glyph it shows on its own (checks, chevrons, spinners, close marks, status icons) as inline SVG coloured with `currentColor`, and SHALL NOT need an icon font or any other stylesheet beyond its own. Icons supplied by the page SHALL come through a slot (or, where offered, an optional icon-class shortcut that is documented as needing an icon font).

#### Scenario: Page without an icon font
- **WHEN** a page loads a component without loading Font Awesome or any other icon font
- **THEN** every glyph the component draws itself is visible

### Requirement: Data tables on small screens
A data table component (table, grid view) SHALL by default, on a phone-width screen, show each row as a block of label/value pairs with the column heading as the label, hiding no column. Scrolling sideways inside the frame, with the edge fade, SHALL be an opt-in for tables that need their columns side by side. Sorting, filters and the action column SHALL stay usable in the wrapped form. In the wrapped form the heading row SHALL be hidden (no sticky header) and a row's selection checkbox SHALL sit at the top of its block.

#### Scenario: Phone width
- **WHEN** a data table is shown on a phone-width screen without the opt-in
- **THEN** each row is a block of heading/value pairs and every column's value is visible

#### Scenario: Selection when wrapped
- **WHEN** a table with row selection is wrapped on a phone
- **THEN** no heading row is shown and each block starts with its selection checkbox

#### Scenario: Opt-in scrolling
- **WHEN** the table opts in to sideways scrolling and is too wide
- **THEN** it scrolls inside its frame with the edge fade on each side that has more to scroll

### Requirement: Force attribute
Every component SHALL accept a boolean `force` attribute that marks a placement as a deliberate exception to the style rules. It SHALL have no effect in the browser: no change in rendering, behaviour, events or accessibility. Each component's documentation SHALL list it.

#### Scenario: No runtime effect
- **WHEN** `force` is added to a dialog
- **THEN** the dialog looks and behaves exactly as without it, and only the style checker treats it differently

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

### Requirement: Hidden attribute
Every component SHALL be hidden while it has the `hidden` attribute (shadow DOM: `:host([hidden]) { display: none; }`; light DOM: `kakao-x[hidden] { display: none; }` in its CSS), except kakao-tooltip, whose script removes `hidden` once it takes over showing the text.

#### Scenario: A hidden button
- **WHEN** a page has `<kakao-button hidden label="Save">`
- **THEN** it takes no space and is not shown

### Requirement: Form reset
Every form-associated field SHALL implement `formResetCallback()` and return to the value (or checked state) it had when it was first connected.

#### Scenario: Reset after typing
- **WHEN** a user types into a kakao-text-input created with value="a" and the form is reset
- **THEN** its value and its form value are "a" again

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

### Requirement: Size variants in the settings block
A component's per-size defaults (`--kakao-<name>-sm-*`, `--kakao-<name>-lg-*`) SHALL live in its settings block like every other default, and the size rules SHALL refer to them, so they appear on the construction page and in tokens.json.

#### Scenario: Small text input height
- **WHEN** the construction page of text-input changes the small height and saves
- **THEN** every `<kakao-text-input size="sm">` is drawn at the new height after a reload, and tokens.json carries the new value

### Requirement: Slotted text keeps the component's spacing
Headings, titles and descriptions that a shadow component lays out from slotted content SHALL keep the margins the component gives them whatever the page's own heading styles are.

#### Scenario: Card header on a page with heading margins
- **WHEN** a page styles `h3 { margin: 2rem 0 }` and has `<kakao-card><h3 slot="header">Title</h3>…</kakao-card>`
- **THEN** the card header has the same height as on a page without that rule
