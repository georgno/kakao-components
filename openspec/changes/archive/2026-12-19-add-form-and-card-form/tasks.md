# Tasks

## 1. `<kakao-form>` component

- [x] 1.1 Create `components/form/form.css` with `@kakao-settings` (`prefix=--kakao-form-`), `kakao-form[hidden] { display: none; }`, vertical field layout, and `<footer>` actions row styling (start/end alignment, mobile wrap).
- [x] 1.2 Create `components/form/form.js` (Light DOM): complete component header (CATALOG, FILES, USAGE, ATTRIBUTES, PROPERTIES, METHODS, EVENTS, CSS CUSTOM PROPERTIES, force), progressive enhancement of existing `<form>` or auto-wrap of children, attribute mirroring, automatic `<kakao-error-summary live>` insertion (respecting `no-summary` and author-placed summaries), `values` / `formData` / `dirty` (`form-dirty-change`), `setErrors()` / `clearErrors()`, `reset()`, `checkValidity()`, `reportValidity()`, `submit()`, `requestSubmit()`, and cancelable `form-submit`.
- [x] 1.3 Create `components/form/demo.html` (basic form with footer actions & validation, server-rendered `<form>` enhancement, `setErrors()` / `form-submit` async demo, dirty-state tracking) and `components/form/construction.html`.

## 2. `<kakao-card form>` auto-wrapping

- [x] 2.1 Update `components/card/card.js`: add `form` + forwarded form attributes (`action`, `method`, `enctype`, `target`, `name`, `novalidate`, `autocomplete`, `no-summary`), `enhanced: form` in header `FILES`, guarded self-wrapping into `<kakao-form>` (when defined) or `<form>`, clean unwrap on attribute removal, and `card.form` getter.
- [x] 2.2 Add a `<kakao-card form>` example card to `components/card/demo.html` showing header + fields + footer submit button with card glow and validation.

## 3. Registrations & docs

- [x] 3.1 Add `<kakao-form>` to `components.html`, `styleguide.html` component audit table, `CATALOG.md` "which one?" table (form vs flow vs card), `AGENTS.md` light-DOM component list, and `CHANGELOG.md` under `[Unreleased]`.
- [x] 3.2 Regenerate generated files: `node tools/manifest.js && node tools/loader.js && node tools/catalog.js && node tools/export-first-frames.js && node tools/export-tokens.js`.

## 4. Tests & verification

- [x] 4.1 Add `tools/tests/form.test.js` covering `<kakao-form>` (wrapping vs enhancing existing `<form>`, `values`/`formData`, `dirty`/`form-dirty-change`/`reset`, `setErrors`/`clearErrors`, cancelable `form-submit`, auto error-summary & `no-summary`) and `<kakao-card form>` (wrapping, no nested `<form>`, attribute forwarding, `card.form`, unwrap).
- [x] 4.2 Run `node --test tools/tests/`, `node tools/style-check.js`, `node tools/check-themes.js`, and the brief design review.
- [x] 4.3 Archive the OpenSpec change once verified.
