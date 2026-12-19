# Proposal

## Why

Pages that build forms with kakao-components repeat the same scaffolding around every `<form>`: vertical field spacing, a footer actions row with secondary/back controls at the start and the submit button pushed to the end, wiring a `<kakao-error-summary live>` right above the submit row, tracking dirty state, reading `FormData` as an object, and mapping server validation errors back onto named fields. In addition, forms commonly live inside a `<kakao-card>` (with header, body fields, and a footer submit button), where putting `<form>` inside a card's shadow root would break HTML form ownership across the shadow boundary.

Adding a light-DOM `<kakao-form>` component plus a `form` boolean attribute on `<kakao-card>` gives forms one consistent, progressive-enhancement wrapper (friendly to server-rendered forms such as Yii2 `ActiveForm`) and lets any card act as a form with one attribute.

## What Changes

- New **light DOM** component **`<kakao-form>`** (`components/form/{form.js, form.css, demo.html, construction.html}`):
  - Enhances an existing `<form>` child (progressive enhancement for server-rendered forms like Yii2 `ActiveForm`) or wraps its light-DOM children in a real `<form>` when none is present.
  - Mirrors standard form attributes (`action`, `method`, `enctype`, `target`, `name`, `novalidate`, `autocomplete`) onto the inner `<form>`.
  - Vertical field spacing (`--kakao-form-gap`, default `var(--kakao-space-gap, 1rem)`) and a styled trailing `<footer>` actions row (`--kakao-form-actions-gap`, `--kakao-form-actions-padding-top`): secondary/back controls at the start, primary/submit group pushed to the end (`[data-actions-end]` or auto-aligned when a `<footer>` holds multiple controls), wrapping cleanly on narrow screens.
  - Auto error summary (`enhanced: error-summary`): when `<kakao-error-summary>` is loaded and the author did not place one inside the form, automatically inserts `<kakao-error-summary live>` directly above the actions footer (or at the top of the form when there is no footer). Opt out with `no-summary`.
  - Properties: `form` (the inner `<form>`), `values` (plain object from `FormData`, arrays for repeated names), `formData`, `dirty` (read-only boolean, reflected as `data-dirty`).
  - Methods: `submit()`, `requestSubmit(submitter?)`, `reset()`, `checkValidity()`, `reportValidity()`, `setErrors(map)` (maps `{ fieldName: message }` onto matching fields' `error` attribute and `_form` / unmatched entries into the error summary), `clearErrors()`.
  - Events (bubble, composed): `form-submit` `{ formData, values, submitter }` (cancelable; fires only when valid, calling `preventDefault()` stops native submission so `fetch`/SPA handlers take over), `form-dirty-change` `{ dirty }`, `form-reset` `{}`.
- Modified **`<kakao-card>`** (`components/card/card.js`):
  - New boolean attribute **`form`** (plus forwarded form attributes `action`, `method`, `enctype`, `target`, `name`, `novalidate`, `autocomplete`, `no-summary`).
  - When `form` is present and the card is not already inside a `<form>`, the card wraps **itself** in a light-DOM `<kakao-form>` (when defined) or a plain `<form>` otherwise, guarding the one-time reparenting so `connectedCallback` does not double-initialize or flicker.
  - Exposes `card.form` (the enclosing `<form>` element) and declares `enhanced: form` in `card.js` `FILES` so `card.js` stays zero-dependency on its own while `shared/kakao.js` loads `form.js` automatically.
  - `slot="header"`, body fields, and `slot="footer"` (submit button, card glow, corner-fit) remain direct children of `<kakao-card>` and real descendants of the enclosing `<form>`.
- Settings block, `construction.html`, `demo.html`, registrations (`components.html`, `styleguide.html` audit, `CATALOG.md` generated line + "which one?" row, `tools/style-check/helpers.js`, `CHANGELOG.md` under Unreleased, `AGENTS.md` light-DOM list), and unit/browser tests.

Out of scope: schema validation engines, JSON-driven field generation, client-side routing, multi-step wizard orchestration (tracked separately in `kakao-requests.md`).

## Capabilities

### New Capabilities
- `form`: the `<kakao-form>` light-DOM component (progressive form wrapping, layout & actions footer, automatic `<kakao-error-summary>`, `values` / `dirty` / `setErrors()` / cancelable `form-submit`).

### Modified Capabilities
- `card`: `form` boolean attribute that auto-wraps `<kakao-card>` in a light-DOM `<kakao-form>` (or plain `<form>`), forwards form attributes, and exposes `card.form`.

## Impact

New `components/form/{form.js, form.css, demo.html, construction.html}` and `tools/tests/form.test.js`. Modified `components/card/card.js`, `components/card/demo.html`, `components.html`, `styleguide.html`, `AGENTS.md`, `CHANGELOG.md`. Generated files regenerate (`custom-elements.json`, `tokens.json`, `shared/kakao.js`, `CATALOG.md`, `components/card/card.frame.html`). No new dependencies.
