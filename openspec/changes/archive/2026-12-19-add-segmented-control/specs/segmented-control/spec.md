# Segmented Control Specification

## Purpose

`<kakao-segmented-control>` is a compact, form-associated segmented picker for 2–5 mutually exclusive options (or toggleable formatting/filter options with `multiple`), supporting both `list-data` JSON and light-DOM `<button>` children with inline SVG icons.

## Requirements

### Requirement: Option Sources (`list-data` and Light-DOM Children)

The component SHALL accept options via `list-data` JSON (`string` or `{ value, label?, icon?, tone?, ariaLabel?, disabled? }`) and via direct child `<button>` elements (reading `value`, `disabled`, `data-tone`, `aria-label`, text, and inline `<svg>` / icon children). When `list-data` is set, it takes precedence; otherwise direct `<button>` children populate the segments and stay hidden in light DOM while rendered inside the shadow track.

#### Scenario: Inline SVG options in HTML
- **WHEN** an author writes `<kakao-segmented-control label="Priority" value="medium">` with `<button value="low" data-tone="neutral"><svg>…</svg> Low</button>` children
- **THEN** each button renders inside the segmented track with its SVG icon tinted by its semantic tone and its label in full text contrast, and `value` reflects `"medium"`.

#### Scenario: JSON `list-data` options
- **WHEN** `list-data='[{"value":"day","label":"Day"},{"value":"week","label":"Week"}]'` is set
- **THEN** two segments render and `getData()` returns the parsed option objects.

### Requirement: Single and Multiple Selection + Animated Pill

In default (single) mode, picking a segment SHALL select it exclusively, emit bubbling composed `input`, `change`, and `segment-change` (`{ value, label, previous }` or `{ value, values, previous }` in multiple mode) events, and glide an active indicator pill smoothly behind the selected segment (instant under `prefers-reduced-motion`). In `multiple` mode, clicking a segment SHALL toggle its membership in `values` (`value` reflects comma-separated selected values).

#### Scenario: Single selection change
- **WHEN** the user clicks an unselected segment in single mode
- **THEN** `value` updates, the active pill moves to that segment, `aria-checked="true"` moves to it, and `input`, `change`, and `segment-change` fire with `{ value, label, previous }`.

#### Scenario: Multiple selection toggle
- **WHEN** `multiple` is present and the user clicks two segments
- **THEN** both carry `aria-pressed="true"`, `values` returns both values in order, and clicking a selected segment again toggles it off.

### Requirement: Field Contract, Sizes, and Form Participation

The component SHALL be form-associated (`static formAssociated = true`) via `ElementInternals`: participating in `FormData` under `name`, validating `required` (reporting `valueMissing` and marking `invalid`), and restoring its initial `value` in `formResetCallback()`. Sizes `sm` (`36px`), `md` (`44px`, default), and `lg` (`52px`) SHALL match the heights and label rhythm of sibling form inputs (`kakao-text-input`, `kakao-select`).

#### Scenario: Form submission and reset
- **WHEN** `<kakao-segmented-control name="priority" value="medium">` is changed to `"high"` inside a `<form>` and the form resets
- **THEN** `value` returns to `"medium"` and `FormData` submits `"medium"`.

### Requirement: Accessibility & First Frame

Single mode SHALL expose `role="radiogroup"` with `role="radio"` items and roving tabindex (`ArrowLeft` / `ArrowRight` / `ArrowUp` / `ArrowDown` / `Home` / `End`, respecting `dir="rtl"`). `multiple` mode SHALL expose `role="group"` with `aria-pressed` buttons. The host SHALL honour `[hidden]`, define `static firstFrame()`, and declare all visual custom properties in one `@kakao-settings` block.
