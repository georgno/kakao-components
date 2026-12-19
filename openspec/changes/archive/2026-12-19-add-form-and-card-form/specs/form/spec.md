## ADDED Requirements

### Requirement: Light DOM native form ownership
`<kakao-form>` SHALL be a light-DOM component (`form.js` + `form.css`) so every native control and form-associated custom element inside it belongs directly to a real `<form>` (`field.form !== null`). If `<kakao-form>` already contains a `<form>` element (for example, a server-rendered Yii2 `ActiveForm`), it SHALL enhance that `<form>` in place without creating a second `<form>`. Otherwise, on connect it SHALL create a `<form>` element and move its child nodes into it. Standard form attributes (`action`, `method`, `enctype`, `target`, `name`, `novalidate`, `autocomplete`) set on `<kakao-form>` SHALL mirror onto the inner `<form>` (when not already set on a server-rendered `<form>`).

#### Scenario: Enhancing a server-rendered form
- **WHEN** `<kakao-form><form action="/save" method="post"><kakao-text-input name="email" required></kakao-text-input></form></kakao-form>` connects
- **THEN** no second `<form>` is created and `input.form` is the existing `<form>`

#### Scenario: Wrapping plain children
- **WHEN** `<kakao-form action="/save" method="post"><kakao-text-input name="email" required></kakao-text-input></kakao-form>` connects
- **THEN** a real `<form action="/save" method="post">` is created inside `<kakao-form>` containing the field, and `input.form` points to it

### Requirement: Field rhythm and actions footer
`form.css` SHALL lay out direct children of the inner `<form>` in a vertical flex/grid stack spaced by `--kakao-form-gap` (default `var(--kakao-space-gap, 1rem)`), omitting collapsed/hidden children from spacing. A `<footer>` child inside the form SHALL be styled as the form actions row: horizontal flex with wrap, spaced by `--kakao-form-actions-gap` (default `var(--kakao-space-y, 0.5rem)`), top padding `--kakao-form-actions-padding-top` (default `var(--kakao-space-y, 0.5rem)`), aligning trailing actions (`[data-end]` or a lone primary submit button) to the inline end while keeping secondary/back actions at the inline start.

#### Scenario: Actions footer layout
- **WHEN** a `<kakao-form>` has a `<footer>` with a Back button and a `<span data-end>` holding Skip and Continue
- **THEN** Back sits at the start and Skip + Continue sit at the end, wrapping cleanly on a 390px viewport without sideways scroll

### Requirement: Automatic error summary
When `<kakao-error-summary>` is defined (or becomes defined) and `<kakao-form>` does not have the `no-summary` attribute and does not already contain a `<kakao-error-summary>`, `<kakao-form>` SHALL insert `<kakao-error-summary live>` inside the inner `<form>` directly before `<footer>` (or at the top of `<form>` when there is no `<footer>`) and set `novalidate` on `<form>` so the summary and field badges handle validation. When `no-summary` is set or an author-placed `<kakao-error-summary>` exists, `<kakao-form>` SHALL not insert a second one.

#### Scenario: Built-in summary on submit
- **WHEN** a `<kakao-form>` with a required `<kakao-text-input>` is submitted empty while `error-summary.js` is loaded
- **THEN** the inserted `<kakao-error-summary live>` opens with the invalid field linked, and the field marks itself invalid

#### Scenario: Opting out
- **WHEN** `<kakao-form no-summary>` is connected
- **THEN** no `<kakao-error-summary>` is inserted

### Requirement: Values, dirty tracking, and server errors
`<kakao-form>` SHALL expose:
- `form`: the inner `<form>` element.
- `formData`: a fresh `FormData(form)` snapshot.
- `values`: a plain object built from `FormData` (repeated keys become arrays).
- `dirty`: read-only boolean, `false` initially, turning `true` after user `input`/`change` modifies any control value relative to the initial snapshot, returning to `false` on `reset()` or when values match the initial snapshot again; reflected as `data-dirty` on the host, dispatching `form-dirty-change` `{ dirty }` on transitions.
- `setErrors(map)`: accepts an object `{ [name]: message }`; for each key matching a form control by `name`, sets its `error` attribute (for kakao fields) or `setCustomValidity(message)` (for native controls); keys with no matching control (such as `_form`) are passed as general messages to the form's `<kakao-error-summary>` if present, and `summary.show(...)` is updated.
- `clearErrors()`: clears `error` attributes / custom validity previously set via `setErrors()` and clears the summary.
- `reset()`, `checkValidity()`, `reportValidity()`, `submit()`, `requestSubmit(submitter?)`.

#### Scenario: Mapping server errors
- **WHEN** `el.setErrors({ email: 'Already registered', _form: 'Try again later' })` is called
- **THEN** the `name="email"` field shows `error="Already registered"` and the error summary lists both errors

#### Scenario: Dirty state and reset
- **WHEN** a user types into a field in `<kakao-form>` and then calls `el.reset()`
- **THEN** `dirty` changes `false → true → false` and `form-dirty-change` fires on both transitions

### Requirement: Cancelable validated submit event
When the inner `<form>` submits and passes constraint validation, `<kakao-form>` SHALL dispatch a cancelable `form-submit` event (bubbles, composed) with `{ formData, values, submitter }`. Calling `e.preventDefault()` on `form-submit` SHALL prevent native browser form submission so scripts can submit via `fetch`. If validation fails, `form-submit` SHALL NOT fire.

#### Scenario: Async fetch submit
- **WHEN** a listener calls `e.preventDefault()` on `form-submit` and the form is valid
- **THEN** native navigation is prevented and the listener receives `e.detail.values` and `e.detail.formData`

### Requirement: Visibility and theming
`<kakao-form>` SHALL honour `hidden` (`kakao-form[hidden] { display: none; }`). Its visual defaults SHALL live in a single `@kakao-settings` block in `components/form/form.css` with prefix `--kakao-form-` and be editable on `components/form/construction.html`.
