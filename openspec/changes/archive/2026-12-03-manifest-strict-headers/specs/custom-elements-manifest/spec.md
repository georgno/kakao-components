# Spec Delta

## ADDED Requirements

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
