# form Specification

## Purpose
`<kakao-form>` is a light-DOM form wrapper that enhances an existing `<form>` (or wraps its children in one) with consistent vertical field spacing, a trailing `<footer>` actions row, optional automatic `<kakao-error-summary>`, dirty-state tracking, `setErrors()` / `clearErrors()`, and a cancelable validated `form-submit` event.

## Requirements

### Requirement: Light DOM native form ownership
`<kakao-form>` SHALL be a light-DOM component (`form.js` + `form.css`) so every native control and form-associated custom element inside it belongs directly to a real `<form>` (`field.form !== null`). If `<kakao-form>` already contains a `<form>` element (for example, a server-rendered Yii2 `ActiveForm`), it SHALL enhance that `<form>` in place without creating a second `<form>`. Otherwise, on connect it SHALL create a `<form>` element and move its child nodes into it. Standard form attributes (`action`, `method`, `enctype`, `target`, `name`, `novalidate`, `autocomplete`) set on `<kakao-form>` SHALL mirror onto the inner `<form>` (when not already set on a server-rendered `<form>`).

#### Scenario: Enhancing a server-rendered form
- **WHEN** `<kakao-form><form action="/save" method="post"><kakao-text-input name="email" required></kakao-text-input></form></kakao-form>` connects
- **THEN** no second `<form>` is created and `input.form` is the existing `<form>`

#### Scenario: Wrapping plain children
- **WHEN** `<kakao-form action="/save" method="post"><kakao-text-input name="email" required></kakao-text-input></kakao-form>` connects
- **THEN** a real `<form action="/save" method="post">` is created inside `<kakao-form>` containing the field, and `input.form` points to it

### Requirement: Field rhythm and actions footer
`form.css` SHALL lay out direct children of the inner `<form>` in a vertical stack spaced by `--kakao-form-gap` (default `var(--kakao-space-gap, 1rem)`), omitting collapsed/hidden children from spacing. A `<footer>` child inside the form SHALL be styled as the form actions row: horizontal flex with wrap, spaced by `--kakao-form-actions-gap` (default `var(--kakao-space-y, 0.5rem)`), top padding `--kakao-form-actions-padding-top` (default `var(--kakao-space-y, 0.5rem)`), aligning trailing actions marked with `data-end` to the inline end while keeping secondary/back actions at the inline start.

#### Scenario: Actions footer layout
- **WHEN** a `<kakao-form>` has a `<footer>` with a Back button and a `<span data-end>` holding Skip and Continue
- **THEN** Back sits at the start and Skip + Continue sit at the end, wrapping cleanly on a 390px viewport without sideways scroll

### Requirement: Built-in error summary
`<kakao-form>` SHALL require `error-summary` so authors do not need to load or add `<kakao-error-summary>` separately. Unless `no-summary` is set or the author placed their own `<kakao-error-summary>` inside the form (which overrides the built-in one), `<kakao-form>` SHALL insert `<kakao-error-summary live>` into the footer beside the submit button (before a `data-end` submit button, or right after a start-aligned submit button; inside `<kakao-card>`'s footer when `data-card-wrap` is set, keeping the submit button first for the card glow) and set `novalidate` on `<form>`. While empty (`:not([has-errors])`), the built-in summary SHALL take no space or flex gap.

#### Scenario: Built-in summary on submit
- **WHEN** a `<kakao-form>` with a required `<kakao-text-input>` is submitted empty while `error-summary.js` is loaded
- **THEN** the inserted `<kakao-error-summary live>` opens with the invalid field linked, and the field marks itself invalid

#### Scenario: Opting out
- **WHEN** `<kakao-form no-summary>` is connected
- **THEN** no `<kakao-error-summary>` is inserted

### Requirement: Values, dirty tracking, and server errors
`<kakao-form>` SHALL expose `form`, `formData`, `values`, `dirty` (reflected as `data-dirty`, dispatching `form-dirty-change` `{ dirty }`), `setErrors(map)`, `clearErrors()`, `markClean()`, `reset()`, `checkValidity()`, `reportValidity()`, `submit()`, and `requestSubmit(submitter?)`.

#### Scenario: Mapping server errors
- **WHEN** `el.setErrors({ email: 'Already registered', _form: 'Try again later' })` is called
- **THEN** the `name="email"` field shows `error="Already registered"` and the error summary lists both errors

#### Scenario: Dirty state and reset
- **WHEN** a user types into a field in `<kakao-form>` and then calls `el.reset()`
- **THEN** `dirty` changes `false → true → false` and `form-dirty-change` fires on both transitions

### Requirement: Cancelable validated submit event
When the inner `<form>` submits and passes constraint validation, `<kakao-form>` SHALL dispatch a cancelable `form-submit` event (bubbles, composed) with `{ formData, values, submitter }`. Calling `e.preventDefault()` on `form-submit` SHALL prevent native browser form submission.

#### Scenario: Async fetch submit
- **WHEN** a listener calls `e.preventDefault()` on `form-submit` and the form is valid
- **THEN** native navigation is prevented and the listener receives `e.detail.values` and `e.detail.formData`

### Requirement: Visibility and theming
`<kakao-form>` SHALL honour `hidden` (`kakao-form[hidden] { display: none; }`). Its visual defaults SHALL live in a single `@kakao-settings` block in `components/form/form.css` with prefix `--kakao-form-` and be editable on `components/form/construction.html`.
