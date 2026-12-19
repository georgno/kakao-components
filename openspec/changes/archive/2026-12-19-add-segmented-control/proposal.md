# Add `<kakao-segmented-control>`

## Why

Several pages (`issue-triage.html`, `kitchen-sink.html`, `components/button/demo.html`) use `.kakao-button-segment` with `<kakao-button toggle>` to build segmented filters and compact option pickers. Because `.kakao-button-segment` is only a CSS class, every consumer has to hand-write a field label wrapper, `role="group"`, `size="sm"` overrides, exclusive selection JavaScript, and cannot participate in HTML forms, validation, or keyboard arrow navigation.

## What Changes

Add a self-contained Shadow DOM, form-associated `<kakao-segmented-control>` web component (`components/segmented-control/{segmented-control.js,demo.html,construction.html}`):

- **Two option sources:** `list-data` JSON (`[{ value, label?, icon?, tone?, ariaLabel?, disabled? }]`) for server templates, **and** child `<button value="…">` elements in light DOM so inline `<svg>` icons and no-JS fallbacks work directly in HTML without escaping SVG into JSON.
- **Single and multiple modes:** exclusive radio-like selection by default (`role="radiogroup"` / `role="radio"`, roving tabindex + Arrow/Home/End keys, animated sliding active pill), or multi-toggle mode with `multiple` (`role="group"` / `aria-pressed`, `values` array).
- **Full field contract:** `label`, `hint`, `error`, `invalid`, `required`, `disabled`, `size` (`sm` · `md` · `lg`, matching `36px` / `44px` / `52px` input heights), `full-width`, `name`, `value`, `ElementInternals` form participation, `formResetCallback()`, `checkValidity()`, `reportValidity()`, `input` / `change` / `segment-change` events, and `firstFrame()`.
- **Per-option icon tone:** `tone` / `data-tone` (`neutral` · `primary` · `success` · `warning` · `danger` · `ink`) colours the option's icon with theme tokens while keeping button label text at full ink contrast.
- **Site integration:** add to `components.html`, `styleguide.html` audit, `CATALOG.md` ("Which one?" table + generated list), `tools/style-check/helpers.js` `VALUES`, `CHANGELOG.md`, `shared/skins/glass.css`, and migrate `issue-triage.html` and `kitchen-sink.html`.

## Out of Scope

- Removing `.kakao-button-segment` from `button.css` (kept intact for backwards compatibility).
- Adding drag-to-scrub gesture physics (that remains `<kakao-step-switch>`).
