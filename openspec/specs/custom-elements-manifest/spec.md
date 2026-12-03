# custom-elements-manifest Specification

## Purpose
A machine-readable description of every component, its API and the files it needs, generated from the component headers, so tools and agents in other projects can use the library without reading its sources.

## Requirements

### Requirement: Generated manifest
`node tools/manifest.js` SHALL write `custom-elements.json` in the Custom Elements Manifest format (schema 2.1.0) with one module per component and a declaration per element it defines: attributes (allowed values and default where the header lists them), properties, methods, events (with their detail), slots, CSS custom properties (from the settings block, with defaults) and parts.

#### Scenario: A component with a tone
- **WHEN** a header lists `tone  neutral (default) · primary · success`
- **THEN** the attribute's type lists the three values and its default is neutral

#### Scenario: A file with two elements
- **WHEN** a component file defines a second element (kakao-tab beside kakao-tabs)
- **THEN** that element has its own declaration with the attributes of the section that names it

### Requirement: Files and dependencies per element
Every declaration SHALL carry a `kakao` field with its script, the light-DOM CSS a page must load, whether it renders into the light DOM, the components it requires (load first, in order) and the components it uses when they are loaded, all taken from the header's FILES section.

#### Scenario: Toast
- **WHEN** the manifest describes kakao-toast
- **THEN** it requires kakao-stack and kakao-alert, in that order

### Requirement: One header format
Every component header SHALL follow the shared format (sections between dash lines, entries indented 1-4 spaces, a CATALOG section and a FILES section). An entry naming several attributes (`name · required · disabled`) MAY put its description on the following, deeper-indented lines. A component that renders slots SHALL list them in a SLOTS section (`(default)` for the unnamed slot). A header that doesn't parse is fixed in the header; the tool reports a missing FILES or CATALOG section, a CATALOG section without its `for` or `not for` line, or an unknown component in FILES as an error.

#### Scenario: Missing FILES section
- **WHEN** a component header has no FILES section
- **THEN** `node tools/manifest.js` exits with an error naming the file

#### Scenario: Several names, description below
- **WHEN** a header lists `name · required · disabled` with its description on the next line
- **THEN** the manifest has the three attributes with that description

#### Scenario: Slots
- **WHEN** a component's shadow root has a default slot and a `footer` slot
- **THEN** its manifest entry lists both

### Requirement: Manifest kept current
`node tools/manifest.js --check` SHALL exit with code 1 when `custom-elements.json` differs from what the headers produce; the pre-commit hook and the deploy SHALL run it, and the deploy SHALL publish the file.

#### Scenario: Header edited without regenerating
- **WHEN** an attribute is renamed in a header and the manifest is not regenerated
- **THEN** `--check` fails and the commit or deploy stops

### Requirement: Catalog text per component
A header's CATALOG section SHALL hold `for` (one line: what the component is for) and `not for` (when not to use it, and what to use instead), each possibly continued on deeper-indented lines. The manifest SHALL carry `for` as the main declaration's `summary` and `not for` as `kakao.notFor`.

#### Scenario: Badge
- **WHEN** the badge header's CATALOG says `not for  Clickable, removable or filter labels: kakao-chip.`
- **THEN** kakao-badge's `kakao.notFor` is that text

### Requirement: Canonical section titles
API sections SHALL be titled ATTRIBUTES, PROPERTIES, METHODS, EVENTS or SLOTS, on one line between dash lines, optionally followed by `· kakao-x` (the element the section is for) or a parenthesised note. Older titles (`PUBLIC API`, `PUBLIC METHODS`, `API`, `PROPERTIES AND METHODS`, slash forms) are not part of the format.

#### Scenario: Methods and properties together
- **WHEN** a component has both properties and methods
- **THEN** its header has a PROPERTIES section and a METHODS section, not one combined section

### Requirement: Entry shape
An API entry SHALL be `names  description` with at least two spaces between them, several names joined with ` · ` (never `, `). A method entry names the call (`setChecked(index, checked)`); an event entry starts its description with its detail (`{ name, index }`).

#### Scenario: A method entry
- **WHEN** a METHODS section lists `requestToggle(index, checked?)  Toggles a switch the way a tap would.`
- **THEN** the manifest lists the method `requestToggle` with that description

#### Scenario: An event with its detail
- **WHEN** an EVENTS section lists `switch-drag-end  { name, index, checked, changed, cancelled }  the drag ended`
- **THEN** the manifest lists the event with that detail as its type

### Requirement: Strict header report
`node tools/manifest.js --strict` SHALL list every header problem the parser would otherwise skip, with file and line, and exit 1 when there is any: a non-canonical API section title, a section title spanning two lines, an inline `ATTRIBUTES:`-style heading outside a dashed title, an indented line in an API section that is neither an entry nor a continuation, and a name its kind rejects.

#### Scenario: Old section title
- **WHEN** a header titles a section `PUBLIC API` and the tool runs with `--strict`
- **THEN** it names the file and line, says the title is not canonical, and exits 1

#### Scenario: Entry with a single space
- **WHEN** an ATTRIBUTES section has the line `indeterminate Partial state`
- **THEN** `--strict` reports that the line is not an entry

#### Scenario: Comma-joined names
- **WHEN** an entry names `min, max`
- **THEN** `--strict` reports the names as rejected and suggests ` · `

#### Scenario: Every header clean
- **WHEN** no header has a problem
- **THEN** `--strict` prints nothing about headers and exits 0

### Requirement: Header matches the code
A test SHALL check every component against its header: every name in `observedAttributes` is a documented attribute, and every event name the component dispatches is a documented event. Native events re-sent by the component and events that never leave the shadow root are in a short allowlist in the test, each with its reason.

#### Scenario: Undocumented event
- **WHEN** a component dispatches `foo-change` and its header has no such event
- **THEN** `node --test` fails and names the component and the event

#### Scenario: Undocumented observed attribute
- **WHEN** a component observes `indeterminate` and its header does not list it
- **THEN** `node --test` fails and names the attribute

### Requirement: Header problems stop the build
`node tools/manifest.js` and `--check` SHALL exit 1, naming file and line, on every problem the strict header report finds, so the pre-commit hook and the deploy stop. Only the canonical section titles SHALL be recognised.

#### Scenario: Header with an old title
- **WHEN** a header is committed with a section titled `PUBLIC API`
- **THEN** the pre-commit hook stops and names the file and line

### Requirement: Static members and triggers
A header MAY have a STATIC section for class-level API (`KakaoToast.show(options)`) and a TRIGGERS section for the component-API triggers the component emits or handles. The manifest SHALL list static members with `static: true` and triggers in the declaration's `kakao.triggers`.

#### Scenario: Toast's show
- **WHEN** the toast header lists `KakaoToast.show(options)` under STATIC
- **THEN** kakao-toast's manifest entry has a static method `show`

#### Scenario: Toc trigger
- **WHEN** the toc header lists `section-change` under TRIGGERS
- **THEN** `kakao.triggers` of kakao-toc includes `section-change`

### Requirement: Plain attribute defaults
An attribute entry whose description says `(default X)` or `Default: X` SHALL get `X` as its `default` in the manifest, also when the attribute has no fixed set of values.

#### Scenario: Animated number duration
- **WHEN** the header says `duration  Roll time in ms (default 600)`
- **THEN** the manifest's `duration` attribute has default `600`

### Requirement: Shadow DOM through inheritance
A component whose class extends another library component's class SHALL be recorded as shadow DOM when that component renders into a shadow root, and its `kakao.lightDom` SHALL be false.

#### Scenario: Toast
- **WHEN** the manifest describes kakao-toast, which extends KakaoStack
- **THEN** its `kakao.lightDom` is false and `node tools/api.js kakao-toast` does not say light DOM
