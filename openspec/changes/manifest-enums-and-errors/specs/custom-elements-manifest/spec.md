# Spec Delta

## ADDED Requirements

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
