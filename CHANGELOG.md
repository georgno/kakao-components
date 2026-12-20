# Changelog

All notable changes to kakao-components are listed here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/). Until 1.0.0, a minor version may
change a component's API. Entries under "Site only" change this project's
pages (landing page, settings, demos), not the components.

Every version starts with an upgrade note: **Upgrade:** none, or one line per
breaking change saying what to change. Read those lines to decide whether an
upgrade is safe; the entries below them give the detail.

## [Unreleased]

**Upgrade:** none.

### Fixed
- password-input: the show / hide icon sat 1.5px above the field's centre (the inline SVG
  rested on the text baseline); it is now exactly centred, with or without the error tag.
- date-input, time-input: with the error tag in the field, only the date / time text moves up;
  the picker icon stays centred in the field (on Android it moved up with the text).
- All fields with an in-field error tag: the tag now reaches over the field's border, so no
  light seam can show between the tag and the border at any zoom or device pixel ratio
  (seen on the time input on a phone).
- text-input: a leading icon stays centred in the field while the error tag shows; the tag
  starts after the icon, under the text, with its two top corners rounded.

## [0.18.0] - 2026-12-19

**Upgrade:**
- Required fields now draw a red asterisk after their label by themselves: drop an asterisk
  your labels already carry (`label="Name *"`), or it shows twice.
- Fields draw focus as a halo (`box-shadow`) instead of an outline. Page CSS that restyled the
  focus outline on a field's `field` part should set `box-shadow` instead; to keep the old ring,
  set `outline` back in that rule.

### Added
- `<kakao-button variant="success">` and `--kakao-color-success-hover` / `--kakao-color-on-success`
  tokens across all seven themes and `<kakao-daylight-switch>` (4.5:1 WCAG AA checked), plus card
  glow and glass skin support.
- `<kakao-segmented-control>`: a form-associated Shadow DOM segmented picker (`segmented-control.js`,
  zero dependencies) for two to five mutually exclusive choices (with an animated sliding active
  pill and roving arrow-key navigation) or independent toggles with `multiple`. Accepts options via
  `list-data` JSON or direct `<button value>` children (supporting inline `<svg>` icons and
  per-icon semantic `data-tone` colours), and matches `sm` / `md` / `lg` sibling field heights.
- `<kakao-form>`: a light-DOM form wrapper (`form.js` + `form.css`, requires `error-summary`) that
  enhances an existing `<form>` (e.g. Yii2 `ActiveForm`) or wraps its children in one, giving
  consistent vertical field spacing, a trailing `<footer>` actions row (`data-end` pushes primary
  buttons to the end), a built-in `<kakao-error-summary live>` placed in the footer beside the
  submit button by default (overridden by any author-placed `<kakao-error-summary>` or `no-summary`),
  `values` / `formData` / `dirty` (`form-dirty-change`), `setErrors()` / `clearErrors()`,
  `markClean()` and a cancelable validated `form-submit` event.
- `<kakao-card form>`: boolean attribute (with forwarded `action`, `method`, `enctype`, `target`,
  `name`, `novalidate`, `autocomplete`, `no-summary`) that auto-wraps the card in a light-DOM
  `<kakao-form>` (when loaded) or a plain `<form>`, keeping header, body fields, footer submit
  buttons, glow and corner-fit working together (`card.form` returns the enclosing `<form>`).
- `<kakao-daylight-switch>`: a split-button theme switch whose colours follow the daylight. In auto
  mode every `--kakao-color-*` role is blended in OKLab between four anchor themes on the sun's
  elevation (dark at −12° and below, umber at −4°, beige at +2°, light at +10° and above), read from
  the page's own theme CSS, recomputed about once a minute and written inline on `<html>`; every
  pair `tools/check-themes.js` checks passes at every elevation (foregrounds are adjusted in
  lightness only). The sun is computed in the browser (NOAA, no network), for the location the
  visitor shares from the menu (rounded, stored), `latitude` / `longitude`, else an estimate from
  the time zone. `phases` remaps the anchors, `blend="off"` snaps between the four themes. The main
  button cycles auto and the themes; the chevron opens a `<kakao-menu>` with today's sunrise and
  sunset, the mode, the themes and the location. Events `phase-change`, `auto-change`,
  `location-change`; static `sunTimes()`, `phaseAt()`, `colorsAt()`, `estimateLocation()`.
  Requires `theme-switch.js` and `menu.js`.
- `tools/check-themes.js` can be required: it exports its pair list (`PAIRS`) and contrast helpers.
- `<kakao-wysiwyg>`: a form-associated split-view editor with a built-in toolbar (including a
  Markdown conversion toggle and `slot="toolbar"` for custom tools) pairing a native auto-growing
  text field on the left with a 12-column responsive rendered grid on the right (`layout="auto" |
  "stacked"`, `markdown`, `no-toolbar`). Editing a rendered widget or Markdown task checkbox
  live-reflects into the matching source line, and editing a source line updates the rendered side;
  scripts control blocks via `blocks`, `insertBlock()`, `replaceBlock()`, `replaceText()`,
  `updateBlock()`, `removeBlock()`, `revertBlock()` and `applyOperations()` (including repeatable
  `add-action` "new entry" blocks), with optional `idle-delay` debouncing (`wysiwyg-idle`).
- Form fields mark themselves after a failed check. When a submit, `checkValidity()` or an
  error summary finds a field invalid, the field turns red, shows the browser's message under
  it and gets the read-only `invalid` attribute (with `aria-invalid` and the message in its
  description), until the value is valid or the form resets; an `error` attribute still wins.
  Text input, textarea, password input, select, combobox, radio group, checkbox, tag input,
  date input, time input, code input, rating and number input.
- Required fields show a red asterisk after their label (aria-hidden: the control already says
  "required"; `part="required"`, colour `--kakao-required-color`, default the danger colour).
  The fields above, plus colour picker and multi-dropdown.
- `<kakao-error-summary>`: `validate()` (and so every submit it checks) also checks each listed
  field on its own, so the fields mark themselves beside the summary.
- `<kakao-error-summary>`: fields with the same message share one row ("Full name, Work email:
  Please fill out this field."), each name still a link to its own field. `errors` stays one entry
  per field; with `live`, a fixed field leaves its row.
- `<kakao-error-summary>`: while errors from the form's checks are open, the form's kakao-button
  submit buttons get `blocked` (dimmed, still clickable). A submit while the list is open shakes
  the box slightly (`--kakao-error-summary-wobble`, 4px), and with `live` the box folds away
  smoothly once the last field is fixed (`--kakao-error-summary-duration`, the motion duration).
  Neither moves under reduced motion. Wrapped around a form's buttons, the summary opens right
  above the button that was pressed.
- `<kakao-button>`: `blocked`, dimmed (`--kakao-button-blocked-opacity`, 0.45) but still focusable
  and clickable, for a button whose click explains what stands in the way.
- Press and ring tokens: `--kakao-press-scale`, `--kakao-press-icon-scale`, `--kakao-press-duration`,
  `--kakao-release-duration`, `--kakao-ease-press`, `--kakao-ease-release` and `--kakao-ring-width`.
  kakao-button, the copy button and the audio player read them, so one change restyles every press.
- `<kakao-button>`: `progress`, drawn as a border just outside the button (a ring around an
  icon-only one) from the top centre, clockwise, with round caps: it fades in, eases to each new
  value and fades out (`--kakao-button-progress-color`, `-progress-track`, `-progress-gap`).
  `run((report) => …)` reports progress while loading, every `run()` now ends on a check
  (success) or a cross (failure), and its promise resolves with the task's value. `countdown(seconds)` / `cancelCountdown()` and the `countdown`
  and `countdown-label` attributes (off until the time runs out, then `countdown-end`; tabular
  digits, the width glides when it starts and ends), and `hold` (hold to confirm, by pointer,
  Space or Enter).
- `<kakao-copy-button>`: squashes while pressed and bounces back, like kakao-button, and keeps one
  width in every state: "Copy failed" no longer widens it.
- Visual check: a spacing check flags cards stacked with less than 8px between them.

### Changed
- `<kakao-toast>` / `<kakao-stack>`: corner stacks now detect open non-contained side
  `<kakao-aside-sheet>` panels (via `sheet-open` / `sheet-close` / `sheet-closed`, bubbling DOM
  fallback and an initial mount scan) and nudge cleanly outside the sheet when viewport room allows;
  expanded stacks keep a click-through `2rem` hover cushion (`--kakao-stack-hover-pad` /
  `--kakao-toast-hover-pad`), and `<kakao-toast>` shows a built-in **Clear all** ghost button above
  the top toast (below for top corners) whenever 2+ toasts are fanned out (`clear-all-label`,
  `no-clear-all`, `clear()`, `KakaoToast.clear()`).
- `<kakao-aside-sheet>`: `sheet-open` detail now includes physical `edge`, rendered panel `width`
  and `contained`.
- `<kakao-header-bar>`: added `title-position` (`start` default · `center` · `end`) and
  `nav-position` (`center` default · `start` · `end`) so the default (title) slot now sits
  left-bounded right beside `slot="start"` (e.g. the logo) by default, and both slots can be
  positioned in any region; empty centre regions collapse to two columns cleanly.
- `<kakao-error-summary>`: each row now shows the error message on top with its clickable field
  links directly underneath in a smaller font (`0.82em`); when multiple required fields share the
  same empty-field message, the row pluralises to `KakaoErrorSummary.texts.requiredPlural`
  (`"Please fill out these fields."`, keeping non-English browser messages untouched unless
  `texts.requiredPlural` is customised).
- Input field validation / error messages (`error` and `invalid`) now pop up as a danger-coloured
  corner badge inside the bottom-left corner of the field box (shifting the input text up to keep
  the field's height steady instead of pushing the form below it). Text input, textarea, password
  input, select, combobox, date input, time input, tag input and number input.
- `<kakao-toc>`: clicking an entry (or calling `scrollToId()`) more than eight viewports away jumps
  straight there instead of smooth-scrolling across the page; nearby entries still scroll smoothly
  (and any re-aim after an instant jump stays instant). Jumps and scrollspy now also honour each
  heading's CSS `scroll-margin-top` (falling back to 16px when unset) and land directly on generated
  `#id` hashes on initial page load.
- Field focus is a soft halo instead of the outline ring: the border keeps its width and turns the
  focus colour (danger on an error), with a 2px halo of that colour around the box and no gap.
  Text input, textarea, password input, select (trigger and search), combobox, tag input, date
  input, time input, multi dropdown, code input and number input. `-focus-width` is now the halo's
  width (2px), the new `-focus-halo` its strength (20%); the outline stays only as a transparent
  one for forced-colours mode, so `-focus-offset` no longer moves anything visible.
- `<kakao-audio-player>`: the progress (bar, thumb, heatmap and the compact widget's ring) moves
  every frame while playing instead of in the media element's quarter-second steps. The play and
  pause glyphs morph into each other (an instant swap in browsers without CSS `d` transitions), and
  the icon gets the kakao buttons' press pulse on every play and pause, from a click or a script.
  Under reduced motion the morph, pulse and squash are off; the progress still moves every frame
  (before, it stepped four times a second, which looked stuck). The compact ring's dash is set by
  the script rather than by `calc()` in an SVG stroke, which not every engine draws.
  The play button squashes while pressed and bounces back on release, as kakao-button does. The
  compact widget's ring is a stroked circle with a round end cap, and the progress no longer runs
  ahead and holds at the start of playback.

### Fixed
- `<kakao-color-picker>`, `<kakao-multi-dropdown>`, `<kakao-popover>`: an open picker, list or
  popover inside a `<kakao-card>` was cut off at the card's edge, or covered by the next card.
  They now open in the top layer (popover API), as the select, combobox and menu already did,
  open upwards when there is no room below, and follow their field while the page scrolls.

### Site only
- Site header bar (`data-site-bar`): now shared across every page on the site, including all
  component `demo.html` and `construction.html` pages (upgraded by `shared/site-nav.js` with
  root-relative links and lazy Settings dialog dependencies), using `nav-position="start"` with
  Style guide, Main variables and Changelog right-aligned beside the end tools.
- Issue triage (`issue-triage.html`): Status and Priority filters and triage controls now use
  `<kakao-segmented-control>` with colour-coded icons; the detail sheet uses explicit draft saving
  with a pending-changes `from → to` `<kakao-alert>` and a full-width green `variant="success"`
  **Save changes** button, moving Delete to the top metadata row and dropping the redundant Close
  button.
- Onboarding (`onboarding.html`), Kitchen sink (`kitchen-sink.html`) and recipes
  (`recipes/form.html`, `recipes/list-detail.html`): updated to use `<kakao-form>`,
  `<kakao-segmented-control>`, and `<kakao-button variant="success">`.
- Text input demo: a focus ring card that sets the soft halo beside the old outline ring and five
  other variants (inset, ink, tint, lift, underline), each page CSS on the fields' `field` part,
  with a picker that tries one on every field type.
- Onboarding wizard: each step's error summary wraps its buttons, so it opens above Continue.
- Examples: a new Onboarding wizard page (`onboarding.html`): a clickable stepper drives five
  steps, each its own form with an error summary (password requirements, an address suggested
  from the workspace name and checked against a stand-in server, invitations as tags that must
  be email addresses), a review with an Edit link per section, and a create button that shows
  its progress before the finished screen.
- Demo pages: example cards stacked straight in the page (outside a grid) touched; they now have
  a grid's gap between them (button, pagination, tabs, menu, table and others).

## [0.17.0] - 2026-12-19

**Upgrade:** none.

### Added
- `<kakao-audio-player>`: a compact audio player (play/pause, elapsed time, seek bar, total time)
  that shrinks with its container instead of the browser's fixed-width `<audio controls>`. As it
  narrows the total time steps aside, then it folds into a small widget: the play button in a
  progress ring and the time (arrow keys on the button seek); `layout="compact"` asks for it at
  any width. With room to spare the bar shows `chapters` (JSON `{ start, title }`, a Podcasting 2.0
  chapters file, WebVTT, or a `<track kind="chapters">`; split bar, caption, Page Up/Down jumps,
  `audio-chapter`), `markers` (dots, labelled in the hover preview) and a `heatmap` (numbers spread
  over the clip, or audiowaveform peaks). Players with the same `playlist` name, or a `next` id,
  start one another; `audio-ended` is cancelable and `playNext()` / `playPrevious()` skip.
  `preload="none"` by default, starting one player pauses the others, keyboard seeking, an error
  state, a 44px button on touch screens, and the usual settings block, first frame, demo and
  construction page.
- `<kakao-alert>`: `--kakao-alert-sheen` (an image over the tinted fill, such as a gradient) and
  `--kakao-alert-shadow`; both are off by default.
- `<kakao-card>`: `--kakao-card-corner-fit: 1` rounds a corner that holds a filled button (header,
  body or footer; not ghost) to that button's radius plus its distance to the edge, so the curves
  are concentric, as the dialog's footer corners already are. Off by default: cards keep their
  radius. Meant for buttons rounder than the default, such as capsules.
- `--kakao-color-overlay`: the surface of dialogs, aside sheets, floating windows and the action
  bar, a step above the page. They used `--kakao-color-raised` (still their fallback), which in
  the dark themes is a light chip grey that left captions at 3.0-3.9:1; on the overlay every theme
  keeps text, secondary text and captions at 4.5:1 and field borders at 3:1, and
  `tools/check-themes.js` now checks those pairs. Umber's muted text and the border colour of
  umber, dark and catppuccin are a touch lighter to meet them. In dark themes a secondary button inside one
  of these is filled a step lighter than the overlay, so it keeps its shape.

- `<kakao-button>`: `method` (get · post · put · patch · delete) and `confirm`, so a button sends
  an action by itself in any framework: with `href`, a click asks first (a kakao-dialog when one
  is loaded, else the browser's confirm), then sends a hidden form (put / patch / delete as POST
  with `_method`; the CSRF token from `<meta name="csrf-param">` / `<meta name="csrf-token">`).
  `confirm` also works without `href`: before a submit, a toggle or `kakao-button-action`.
  `target`, `rel` and `download` are passed on to the link. `kakao-button-action` is now
  cancelable: `preventDefault()` stops the navigation, the send or the submit (for a router or
  `fetch`). `KakaoButton.texts` holds the confirm dialog's words.

### Changed
- `<kakao-button href>`: a plain link (GET, no confirm) now renders a real `<a href>` that looks
  like the button, so middle-click, Ctrl/Cmd-click, "Open in new tab" and the link preview work.
  An action (`method` other than get, `confirm`, or the page-script markers `data-method` /
  `data-confirm`) stays a `<button>`: it can't be opened in a new tab by accident. `data-method`
  and `data-confirm` are still mirrored and left to the page's script (yii.js, rails-ujs); the
  button no longer depends on one. A disabled link has no `href` and says `aria-disabled`.
  A server-rendered link writes `<a class="kakao-button-inner">` in place of the `<button>`.
- `<kakao-grid-view>`: a row action with `confirm` or `method` (the built-in delete included) is
  a button, not a link, so it can't be opened in a new tab past its confirmation; view and update
  stay links. Middle-click on a server-written action link with `data-method` (not get) or
  `data-confirm` is blocked. The CSRF field is `_token` when the page has a csrf-token meta tag
  but no csrf-param.

### Fixed
- `<kakao-button href data-method="post">` did nothing on a page without yii.js; use `method="post"`
  for the button to send it itself.
- `<kakao-dialog>`, `<kakao-floating-window>`: the bottom corner that holds a footer button follows the button's radius as
  drawn. A pill button (radius 999px) gave the panel a corner of
  about 1000px, which cut a large curve into the panel; the radius is now capped at half the
  button's shorter side, as CSS draws it.

## [0.16.0] - 2026-12-11

**Upgrade:** renamed API. Every old name below still works in this release (old events are sent
right after the new ones, old attributes and methods are read and called, with one console
warning per page) and goes in the release after next. Switch all listeners of a component at
once, or a handler that listens to both names runs twice.
- `<kakao-popover>` events: `kakao-popover-open` → `popover-open`, `kakao-popover-close` →
  `popover-close`, `kakao-popover-item-select` → `popover-select`.
- `<kakao-animated-number>` event: `kakao-animated-number-complete` → `animated-number-complete`.
- `<kakao-stepper>` event: `step-select` → `stepper-select` (cancelling either keeps the step).
- `<kakao-aside-sheet>`: `show()` → `open()`, `hide(value)` → `close(value)`; events and triggers
  `sheet-show` → `sheet-open`, `sheet-hide` → `sheet-close` (cancelable, as before),
  `sheet-hidden` → `sheet-closed`.
- `<kakao-setting>`: `variant="danger"` → `tone="danger"`.
- `<kakao-spinner>`: `stacked` → `layout="stacked"`.

### Added

- Skill `kakao-ui` 1.5: pasting first frames, and fields' form reset.
- Skill `kakao-ui` 1.4: "When the library has nothing for it". An agent that has to build a
  missing component records it in `kakao-requests.md`, names it in its reply and, with the
  user's yes, files or adds to a `component-request` issue (issue template added).
- `--kakao-font-secondary` (`"Schibsted Grotesk", system-ui, -apple-system, "Segoe UI", sans-serif`)
  in `shared/tokens.css`, with self-hosted variable `.woff2` files under
  `shared/fonts/schibsted-grotesk/` loaded by `shared/font.css` and preloaded by
  `shared/page-cloak.js`. Body text, descriptions, hints, captions and muted copy use
  Schibsted Grotesk while headings, primary titles and UI controls stay in Inter Tight.
- `--kakao-card-shadow` (`0 1px 2px rgb(0 0 0 / .04), 0 4px 14px rgb(0 0 0 / .04)`) on
  `<kakao-card>` (and exposed on `components/card/construction.html`).
- `previous` in change events: `stepper-change` and `stepper-select` (the earlier step's
  index), `step-change` (the earlier value), `switch-change` (the earlier checked state) and
  `slider-change` (the earlier value). `previousIndex` / `previousValue` stay.
- `KakaoComponents.deprecated(el, oldName, newName)` in `shared/component-api.js`: one console
  warning per page and name, for components keeping a renamed attribute or method working.
  A new style-checker rule, `deprecated-names`, warns on `variant="danger"` on kakao-setting and
  `stacked` on kakao-spinner.
- `<kakao-switch-group>`: `requestToggle(index, checked?)` toggles a switch the way a tap does
  (with `async`: `switch-request`, the loader, the spring back on failure) but never moves focus
  and sends no click, so scripted demos and remote controls leave open menus and popovers alone.

### Changed

- Surfaces and overlays: removed default outer borders (`transparent`) from cards, accordions,
  settings groups, popovers, button menus, code blocks, error pages and site panels, and
  dropped the `1px` outer shadow ring from dialogs, floating windows, sheets, action bars,
  command palettes, menus, dropdown panels and tooltips. Cards separate with a subtle shadow;
  on AMOLED, cards lift onto solid `#0c0c0e` and floating overlays onto `#121215`. Borders and
  `1px` overlay rings return under `prefers-contrast: more`.
- Component tooling: a header that doesn't follow the format now stops `node tools/manifest.js`,
  its `--check` and the commit, naming file and line (`--strict` is no longer needed and does
  nothing). Headers gain STATIC (`KakaoX.texts`, `KakaoToast.show()`, …) and TRIGGERS sections,
  read into the manifest as static members and `kakao.triggers` and printed by `tools/api.js`;
  plain defaults (`(default 600)`, `Default "Close".`) become attribute defaults.
  `node tools/export-first-frames.js --check` fails for a shadow component with neither a frame
  nor a "No first frame: …" note, and `node tools/catalog.js` warns when CATALOG.md is over its
  token budget.

### Fixed

- A page's heading styles (`h3 { margin: 2rem 0 }`, a font size or colour) no longer reach the
  slotted titles of `<kakao-card>` (margin), `<kakao-accordion>`, `<kakao-alert>` and
  `<kakao-settings-group>` / `<kakao-setting>` (margin, font, colour), or the description of
  `<kakao-error-summary>` (margin): the component's own spacing holds, as in dialog, aside-sheet
  and floating-window.
- `form.reset()` returns `<kakao-date-input>`, `<kakao-time-input>`, `<kakao-code-input>`,
  `<kakao-password-input>`, `<kakao-range-slider>` and `<kakao-tag-input>` to the value they had
  when first connected (it went to whatever the `value` attribute said by then), like the other
  fields.
- The sm and lg sizes of text-input, textarea, select, combobox, date-input, time-input,
  checkbox, radio-group, password-input, tag-input and code-input are in their settings blocks:
  editable on the construction pages and exported to `tokens.json`. The defaults and the public
  `--kakao-<name>-sm-*` / `-lg-*` names are unchanged.
- `<kakao-slider>`: an arrow, Page, Home or End key sent `slider-change` twice; now once, and
  not at all when the value stays (End at the maximum).

- `custom-elements.json` (and so `tools/api.js` and the vocabulary checks) now lists API that
  component headers documented but the generator dropped without a word: switch-group's methods,
  the properties and methods of pagination, stepper, toc, tree-view and breadcrumb, popover's and
  tooltip's events, `toggle()` on dialog and aside-sheet, the form-field methods, meter's
  `min`/`max`/`low`/`high`, checkbox `indeterminate` and others (about 190 entries in all).
  Headers use the canonical section titles (PROPERTIES, METHODS instead of PUBLIC API, API, …).
  A new test checks each component's observed attributes, dispatched events and registered
  triggers against its header.
- `<kakao-toast>` is described as shadow DOM (it was listed as light DOM, with no CSS file, in
  the manifest, the catalog and `tools/api.js`), and has a generated first frame
  (`toast.frame.html`): pasted into a server-written `<kakao-toast>`, its alerts no longer draw
  across the page before the script puts them in their corner.
- `<kakao-combobox autocomplete>`, `<kakao-plain-list marker>` and `<kakao-rating step>` list
  their allowed values, so the style checker flags a misspelt one.
- `<kakao-floating-window>`: a page's heading styles (e.g. `h2 { margin: 2.75rem 0 … }`) no
  longer thicken the title bar: the slotted header's margin and block padding are reset with
  `!important`, so the title always sits on the bar's one line.

### Site only

- Landing page: the self-playing Playback switches no longer close the Examples menu (or any
  other open menu or popover) on each flip; they use `requestToggle()` instead of clicking.
- The Debug bar no longer opens on screens narrower than 640px, where its window covers the
  page: turning it on there (Examples menu or the landing page switch) shows a toast saying
  why, and the switch goes back to off.
- Demo pages: every example is one card with its title (`<h3 slot="header">`) and notes
  inside; layout wrappers are marked `data-demo-wrap` or `data-demo-only`, so the Code tiles
  show only the example. A new style-check rule, `demo-cards`, keeps it that way.
- Styleguide: aside-menu has its row in the component audit, and a test checks that every
  component has one.
- Kitchen sink: now also shows avatar, kbd, copy-button, watch history with pagination,
  a rating, a description list in the plan summary and a tooltip on Reset.
- CATALOG.md: shorter page-head notes, and new "Which one?" rows (switch-group / checkbox /
  step-switch / radio-group, slider / range-slider, table / grid-view, aside-menu /
  aside-sheet, text-input / textarea / tag-input).

## [0.15.0] - 2026-12-02

**Upgrade:** none.

### Added

- `<kakao-floating-window>`: a draggable, non-modal floating utility panel (inspector, tool
  palette, mini tool) with a subtle tinted header bar, centered horizontal 6-dot drag handle
  (pointer, touch, and keyboard arrow keys), automatic `ResizeObserver` viewport clamping,
  concentric footer corner fitting, optional `resizable` outer curved corner-arc grip,
  `minimizable` title-bar collapse, and `persist` `localStorage` position/size persistence.
- `<kakao-breakdown-bar>`: a proportional multi-part bar with a legend (storage by type,
  issues by status or priority). Supports `list-data` segments with semantic tones
  (`neutral`, `primary`, `success`, `warning`, `danger`, `ink`) or custom `color`, optional
  `max` remainder track, `format` (`value`, `percent`, `both`), `size` (`sm`, `md`, `lg`),
  hover highlighting with pill rounding, grayscale dimming of inactive slices and live value
  preview (`segment-hover`), and `interactive` clickable slices and legend items (`selected`,
  cancelable `segment-select`, Escape to clear).
- Button: labelled toggle buttons inside `.kakao-button-segment` now size to their label
  with horizontal padding instead of keeping the square icon-only width.
- Consumer skill (`skills/kakao-ui/`, 1.3): added guidance for `kakao-breakdown-bar` and
  `kakao-floating-window`.

### Fixed

- Toc: a clicked entry's smooth scroll no longer lands past (or short of) its heading when
  content above it changes height on the way (a component drawn late, a skipped section
  measured): the scroll re-aims until it rests on the heading, and stops steering once the
  reader scrolls themselves.

### Site only

- Landing page (`index.html`): added a **Recently added** spotlight section with live
  miniature previews for `kakao-breakdown-bar`, `kakao-floating-window`,
  `kakao-speech-bubble`, and the new examples (including a live Debug bar toggle).
- Changelog (`changelog.html`): component names, tag references and site page filenames now
  render as clickable links straight to each component's demo page (built dynamically from
  `custom-elements.json`).
- Examples: a toggleable **Debug bar** (`shared/debug-bar.js`), switched on or off from a
  checkbox entry in the header bar's Examples menu (or on `examples.html`) and persisted
  across pages. Shows live theme, component count, viewport, load timing and captured
  events with active-section highlighting, and opens a draggable `<kakao-floating-window>`
  inspector (persisted in `localStorage`) with Overview, Components (with page highlighting),
  live Event log and computed Theme tokens.
- Examples: a new Issue triage page (`issue-triage.html`), built with interactive breakdown
  bars, portrait avatars, a selectable table, bulk action bar, filter chips, slide-over
  detail sheet with speech-bubble comments, new-issue and delete dialogs, empty state,
  command palette and toasts.
- Toc: the marker bar no longer shoots past the clicked entry on a long jump down in Firefox.
  It moves by `top` and `height` instead of `transform` and `height`, which Firefox draws
  on different threads, so the bar's two edges drifted apart while the page scrolled.

## [0.14.0] - 2026-12-02

**Upgrade:** none.

### Added

- Consumer skill (`skills/kakao-ui/`, 1.2): how to use the speech bubble (a `role="log"`
  list, typing then reveal, sized attachment images, scrolling on `bubble-reveal`) and the
  photo pile; `tone` values are now taken from `api.js` per component instead of one list.

- Speech bubble: `slot="attachments"` for photos (`kakao-image`), a photo pile
  (`kakao-stack direction="end"`), file rows and link previews, above the text. The area
  sits 4px inside the bubble's edge and its outer corners follow the nesting rule (bubble
  corner − inset: 10px by default, 0 at the tail corner; the bottom corners too when there
  is no text); each `kakao-image` gets its corners as `--kakao-image-radius`, so its
  skeleton fits as well, and a pile can fan out to the bubble's full width
  (`--kakao-stack-room`). Attachments are hidden while typing and revealed with the text.
- Speech bubble: `slot="reactions"`, a small pill on the bottom edge at the end away from
  the tail, ringed in the surface colour, with room reserved below so the next message
  never sits under it; a group named by `reactions-label` ("Reactions"). It fades in after a
  reveal.

- Stack: `direction` (`down`, `up`, `start`, `end`) sets where the cards behind peek out.
  Without it nothing changes (down inline and in top corners, up in bottom corners).
  `start` / `end` pile sideways, following the writing direction: the pile is as tall as
  the front card, each card as wide as `--kakao-stack-width` unless it sets its own width,
  and fanned out the cards stand in a row that fits the space around the stack, overlapping
  evenly when it is narrow (a box that only wraps the stack, like a speech bubble, does not
  limit it). A `kakao-image` card takes the card radius for its frame and skeleton, so a
  pile of photos is `<kakao-stack direction="end">` of images.

## [0.13.1] - 2026-12-02

**Upgrade:** none.

### Changed

- Speech bubble: on reveal the dot that was moving no longer grows into a visible disc; all
  three dots fade away and only the circular mask, still centred on that dot, uncovers the
  message.

### Fixed

- Speech bubble: the tail now lines up with the bubble to the pixel. It was a clipped polygon,
  drawn at the bubble's exact (fractional) position while the bubble's fill snaps to whole
  pixels, so its top could sit a pixel lower or look soft; it is now drawn with backgrounds
  that snap the same way.

## [0.13.0] - 2026-12-02

**Upgrade:** none.

### Added

- `<kakao-speech-bubble>`: one chat message as a bubble, with a tail on the sender's side
  (`side` start or end, following the writing direction), `tone` (primary, muted), `no-tail`
  for a run and a `meta` slot for the time. With `typing` it shows a small pill with three dots
  that jump in turn; removing `typing` (or `reveal()`) grows the bubble to its content while
  the dot that was moving opens into a circle that uncovers the message, then
  `bubble-reveal` fires (also a trigger). Reduced motion: the dots pulse in turn and the
  message cross-fades in. Screen readers hear the typing label, then the message.
- Loader: `data-first-screen` on the `kakao.js` script tag, for sites whose pages link to
  each other. The loader remembers, per page and browser tab (sessionStorage), the
  components on the page's first screen (outside `[hidden]`, drawn, top above 1.25 viewport
  heights) and on the next visit loads them from `<head>`, before the body is parsed, as
  render-blocking files: the browser keeps the previous page on screen until they have run
  instead of drawing a page still waiting for them. Their `customElements.define()` calls
  are held until parsing ends, so every component still upgrades with its children parsed,
  as with `defer`. The hold ends after 2 s whatever happens. Without the attribute nothing
  changes.

### Site only

- No empty page between the site's pages. `shared/page-cloak.js` hid the new page's body
  and the browser drew that empty page about 0.1 s after a click, until the components and
  fonts were ready. The cloak now holds rendering until the page is parsed
  (`<link rel="expect" blocking="render">`, released after 2 s), so the browser keeps the
  previous page on screen, and the top-level pages use the loader's `data-first-screen`.
  The cloak no longer waits for the web fonts (that wait often ran to its 1.5 s cap on the
  components list, cached or not); it preloads Inter Tight and the icon subset instead.
  Measured on a cached click (4x CPU, fast 4G): the empty page lasted about 0.2 s before
  the landing page, 0.8–2.6 s before the components list and 0.1 s before the examples
  page; now the previous page goes straight to the finished new one. Finished pages look
  the same. Browsers without render-blocking (Firefox) keep the cloak, minus the font wait.

## [0.12.0] - 2026-12-01

**Upgrade:**

- Number input: the −/+ (and ▲▼) buttons send `change` once when the press ends, and the
  wheel once it rests, no longer on every step. A page that updates live from `change`
  listens to `input` instead.
- Page transitions are gone: remove the `shared/page-transition.js` script tag, the
  `data-page-transition*` attributes and any `kakaoPageTransition` calls; links load their
  page normally. Vendor again so the file is no longer copied.

### Added

- Server-rendered first frames: every shadow component except
  `<kakao-description-list>` and `<kakao-avatar-group>` (their slots are
  assigned by hand, which a declarative shadow root cannot declare) ships a
  generated `components/<name>/<name>.frame.html`, a declarative shadow root
  with its styles, structure and slots for the default attributes. Paste it
  inside the element: the browser paints the component before any script runs,
  and the component adopts the root on upgrade instead of building it again.
  Slotted content shows at once at its final size; content built from
  attributes (`list-data`, generated icons) appears on upgrade, and the frame
  reserves the row or box it can (a single-row breadcrumb no longer shifts the
  page; field labels and hints keep their rows). Without a frame nothing
  changes. Each frame keeps its own `<style>`: brotli makes the repeats nearly
  free and browsers reuse identical style text; send pages with brotli where
  possible.
- `tools/export-first-frames.js` writes the frames from each component's
  `static firstFrame()`, the same string its template is built from, so server
  and browser never drift apart. The pre-commit hook regenerates them from the
  staged sources and the deploy runs `--check`; never edit a `.frame.html` by
  hand.
- `<kakao-button>`: adopts markup the server wrote itself (the inner
  `<button>`, see the header of `button.js`) instead of building a new one, so
  a server-written button keeps its size when the script runs.
- `custom-elements.json` lists each component's frames (`kakao.frames`), and
  `tools/vendor.js` copies them with the component. CATALOG.md says how to use
  them.
- Theme switch: other windows and tabs follow a theme change the way it happened
  (BroadcastChannel). A ripple continues across the screen: a window beside the sender
  plays its part of the same circle, from the side facing the click, when the circle gets
  there (at most 600 ms later). A fade fades; hidden windows change at once. Before, only
  pages with a switch element followed, without animation.
- Site: an "Examples" menu in the page bar instead of the Kitchen sink link. It lists the
  example pages (the kitchen sink and a new BMI calculator); from the sixth on, it shows five
  and an "All examples" page.
- Number input: `label`, `hint` and `error`, in the other fields' names and look. The label is a
  `<label for>` tied to the child input (which gets an id if it has none); hint and error go
  in its `aria-describedby`, the error sets `aria-invalid`, the custom validity and a red
  border. New settings: `--kakao-number-input-label-color`, `-label-weight`, `-label-gap`,
  `-hint-color`, `-danger`, `-message-gap`. Without these attributes the markup is the same as
  before. CATALOG.md: number-input vs text-input `type="number"` vs slider.
- Meter: named bands in `list-data` (`[{"to": 18.5, "label": "Underweight", "tone": "warning"}, …]`)
  for scales with categories (BMI, air quality, credit scores). The fill takes the tone of the
  band the value is in, the bar is marked at each boundary, and the boundary values and band
  names go under it, the current name in weight. `aria-valuetext` reads "23.1, Normal" unless
  `value-text` is set; `show-value` shows the band name; new read-only `band` property. New
  settings `--kakao-meter-primary`, `-neutral`, `-mark-color`, `-mark-width`, `-scale-gap`,
  `-scale-font-size`, `-scale-color`. Without `list-data` nothing changes.
- `tools/visual-check.js --state <name>=<selector>`: also checks the page after clicks (a view
  hidden at load), with its own screenshots and sideways-scroll check in all four variants.
- kakao-ui skill: "Known gotchas" (alert auto-hide, the animated number's monospace default,
  number-input's `change`, where the vendored checkers live) and what `VERSION` holds when
  vendored from a commit that is not a tag. Animated number demo: the number in the page font.
- CATALOG.md and `tools/vendor.js` say what the counts mean: 70 components define 73 tags
  (kakao-tabs also defines kakao-tab, settings-group kakao-setting, avatar kakao-avatar-group).

### Changed

- `shared/kakao.js`: visible components are requested ahead of components that only
  appear inside `[hidden]` subtrees (such as inactive tab panels). During initial HTML
  parsing, `[hidden]`-subtree tags are picked up at `DOMContentLoaded` after visible tags;
  dynamically inserted subtrees still load immediately, visible tags first.
  `kakaoLoader.ready` still resolves once every component the parsed page uses has loaded.

### Removed

- `shared/page-transition.js` (added in 0.11.0), with its `page-transition-start`, `-swap`
  and `-end` events and `kakaoPageTransition`. `<kakao-tabs>` no longer follows
  `page-transition-swap` and `<kakao-header-bar>` no longer turns solid for a page
  transition; `tools/vendor.js` no longer copies the file, and CATALOG.md and the kakao-ui
  skill no longer describe it. The site prefers ordinary page loads.

### Fixed

- Slider: the number field takes typing. The text is no longer rewritten while the field has
  focus, so a value whose first digits are below `min` (120 on a 20–300 slider) can be typed;
  the thumb and `slider-input` follow only numbers inside min…max, and blur or Enter clamps,
  snaps and rewrites. A commit sends one `slider-change`, not two.
- Animated number: setting the value it is already rolling to (a page that updates on two
  events in a row) no longer snaps the roll to its end.
- Number input: a stepper press sends `input` per step and one `change` when it ends, like a
  native field (it sent both on every step and every repeat). A step at min or max sends nothing.
- `tools/visual-check.js`: the phone shots show touch layouts. A full-page screenshot drops
  Chromium's touch emulation, so `(pointer: coarse)` stopped matching and number-input and
  slider drew their mouse steppers; the phone is now shot screen by screen while scrolling
  (`phone-light.png`, `phone-light-2.png`, …, at most 8). Old shots of a page are cleared first.

### Site only

- Heavy pages reveal once their visible screen is ready: `shared/page-cloak.js` takes
  a `data-viewport` attribute on its script tag (set on `components.html` and
  `kitchen-sink.html`) so the cloak waits for the visible, undrawn `kakao-*` tags from
  the top of the page down through the viewport (raced with `kakaoLoader.ready` so a
  failed script never stalls it), falling back to full `kakaoLoader.ready` when a
  `#fragment` hash is set. When a page hands async rendering to `kakaoCloak.wait()`
  (such as `changelog.html`), newly inserted viewport tags are waited for too. Throttled
  to slow mobile with brotli, `components.html` paints 1.6 s sooner on a first visit
  (3.7 → 2.1 s) and 2.7 s sooner on a repeat visit (4.4 → 1.7 s), and `kitchen-sink.html`
  paints 0.8 s sooner cold (3.0 → 2.1 s) and 0.24 s sooner warm (1.1 → 0.87 s); neither
  hits the 2.5 s safety timer, with 0 CLS and no undefined visible elements at reveal.
- Long pages skip the parts the reader has not scrolled to: the styleguide's
  sections (from the third), the changelog's releases (from the second) and the demo
  pages' example cards get `content-visibility: auto`, so the browser lays out and
  paints them only when they come near the viewport. Each kind keeps its place with
  `contain-intrinsic-size: auto <estimate>` (larger below 40rem) and remembers its
  real size once drawn. A skipped element is drawn as usual while pointed at,
  focused or holding an expanded control, so a menu or popover can reach past it.
  Throttled to slow mobile, the styleguide paints 0.3 s sooner on a first visit and
  0.4 s on a repeat one (its long tasks halve), the changelog 0.14 s sooner, the
  table demo about 0.1 s sooner on a first visit (a repeat visit is unchanged).
  The kitchen sink (its tab panels are hidden anyway) and the components list stay
  as they were: the list gained nothing on a first visit, and its toc scrolls
  smoothly to a position measured with estimated card heights, so it landed off
  target.
- The site's pages load a Font Awesome subset instead of the whole icon font:
  `shared/vendor/fontawesome/css/subset.css` and `webfonts/fa-solid-subset.woff2`,
  only the solid icons the sources name (34 classes, about 2 KB of CSS and 3 KB of
  font instead of 104 KB and 153 KB; with brotli, throttled to slow mobile, the landing
  page drops from 324 to 157 KB and shows 0.5 s sooner, the card demo from 258 to 91 KB
  and 0.8 s sooner, the styleguide 0.3 s sooner). `tools/icons.js` generates them, with the icon
  list `subset.json`, from the vendored copy; the pre-commit hook regenerates them and
  the deploy runs `--check`, which also reads the font's character map, so an icon
  outside the subset stops the commit or the deploy instead of drawing nothing.
  Rebuilding the font needs `pyftsubset` (fonttools). The library is unaffected: it
  needs no icon font, and vendoring copies none.
- `shared/page-cloak.js` is a fallback only: when every `kakao-*` element on a
  page came drawn (a pasted first frame, a server-written button), the page
  shows as soon as parsing ends, without waiting for scripts or fonts. A page
  with any undrawn component stays hidden until the scripts have drawn, as
  before.
- Styleguide: a "Server-rendered first frame" section (pasting a frame, what
  it shows, generated never edited, light DOM and the page cloak, one style
  per frame).
- The top-level pages navigate with ordinary page loads again (no page transitions).
  They keep the shared shell: loader head and one header bar, marked `data-site-bar`
  for `shared/site-shell.css`.
- Landing page: the headline and lede name what the library has grown into -
  "The parts of the app people actually touch", components for forms,
  navigation, overlays and feedback - instead of forms, settings screens,
  dialogs and menus only.

## [0.11.0] - 2026-11-27

**Upgrade:**

- Button: the focus halo settings are gone. `--kakao-button-primary-ring`,
  `-secondary-ring`, `-ghost-ring`, `-danger-ring` and `-focus-ring-width`
  now do nothing; set `--kakao-button-focus`, `-focus-width` and
  `-focus-offset` instead.
- Load `stack.js` (components/stack/) before `toast.js`: the toast extends `KakaoStack`.
- CSS that targets a toast card's `[data-toast-state]`: use `[data-stack-state]`.
- `shared/kakao.css` now includes a page base (`shared/base.css`: body margin 0, page
  background, text colour and font, h1, links, header-bar nav links). Its rules have no
  specificity, so the page's own CSS still wins; a page that relied on the browser's 8px body
  margin or default h1 size from kakao.css alone sets them itself.

### Added

- `tools/api.js <tag|folder…>`: one component's API in about 1k tokens (attributes with their
  values, slots, events, methods, the example from its header), from custom-elements.json;
  `--list` names every tag, `--css` adds the CSS properties. For agents with little context,
  instead of reading the whole manifest.
- `shared/base.css`: the page base every template and recipe repeated, now part of kakao.css
  (and linkable on its own). The template and recipes no longer carry a copy.
- `tools/visual-check.js <page|url>…`: desktop and 390px phone screenshots in
  light and dark (into the OS temp folder), plus checks for console and request
  errors, sideways scroll, controls and images without an accessible name,
  missing focus rings (Tab through the page) and motion under reduced motion.
  Needs Playwright with Chromium, which stays optional: it is not a dependency,
  and the tool says how to install it. In AGENTS.md and the kakao-ui skill's checklist.
- `skills/kakao-ui/SKILL.md`: a skill for agent sessions in projects that use
  the library: vendoring and pinning a tag, the loader head and page base, the
  rules that bite most, known gotchas and a closing checklist; it points to
  CATALOG.md and the recipes. Installed here as copies in `.claude/skills/` and
  `.pi/skills/`, kept in step by `node tools/skills.js` (`--check` in the
  pre-commit hook and the deploy). `tools/vendor.js` now also copies the skill,
  `templates/` and `recipes/`; the site publishes `skills/`.
- `templates/page.html` and `recipes/`: a starting page (the two-line loader
  head, a page base from the tokens, `kakao-header-bar` with the theme switch,
  `kakao-page` and `kakao-flow`) and five copy-paste pages built on it: a
  report (summary tiles, badges, tabs, accordions, plain lists), a dashboard
  (stat tiles, progress, meter, table), a form with validation, an error
  summary and a server error, a filtered and paged `kakao-grid-view`, and a
  list whose rows open a `kakao-aside-sheet`. Published with the site, not
  minified.
- `<kakao-section-header>`: the heading row of a page section. `heading` and
  `level` (2 to 6, default 2) render a real `<h2>`–`<h6>`; `count` adds a muted
  number to the heading, or a `kakao-badge` with `count-tone`, and
  `count-label` is what a screen reader hears instead of it; `description`
  (or `slot="description"`) a muted line under it; `slot="actions"` children
  sit at the end of the row and wrap below the text on a phone. Light DOM
  (load `section-header.css`): the heading is rendered into the page, so
  `kakao-toc` lists it (by its text, without the count) and `#id` links reach
  it. Spacing from the shared tokens.
- `<kakao-plain-list>`: a plain list of short items (file:line references,
  test names, findings). Light DOM, drawn by `plain-list.css` alone: it wraps
  a `<ul>` or `<ol>` with no outer margins, one gap between items, muted
  markers (`marker="none"` hides them), `size` sm or md, and long paths that
  wrap on a phone. Items that start with a `kakao-badge`, an `<i>` icon or
  an element marked `data-lead` get their leads lined up in one column, the
  text beside it. The script only keeps the list a list (`role="list"`).
  Named apart from `kakao-list`, the 3D picker.
- Layout primitives, light DOM and drawn by their CSS alone (no script needed;
  load `page.css`, `grid.css`, `flow.css`), spaced from the tokens:
  `<kakao-page>`, the page container (centred at `width` narrow 45rem,
  normal 72rem, wide 96rem or full, side padding with the safe-area insets,
  starting `--kakao-space-below-bar` below the header bar and keeping its end
  clear of a fixed action bar); `<kakao-grid>`, a responsive grid (auto-fit
  columns of at least `min` sm 12rem, md 18rem or lg 24rem or any
  `--kakao-grid-min`, one column on a phone, `gap` sm, md or lg, `fill` to
  keep a lone item one column wide); `<kakao-flow>`, a vertical flow (one
  `gap` between its children, their own margins replaced, hidden children
  leave none). The kitchen sink's content column is a kakao-page.
- `<kakao-code-block>`: preformatted text, code or logs. Monospace in the
  theme's colours, scrolling past `max-height` (24rem) or wrapping with
  `wrap`, an optional label row (`label`, a display-only `language`) and copy
  built in through kakao-copy-button (load copy-button.js first; `no-copy`
  leaves it out). `mode="log"` follows the end unless the reader scrolled up
  (keeping their place while old lines past `max-lines` go, with a "Jump to
  latest" button and `follow-change`), `append()`, `clear()`, carriage
  returns rewrite the line and ANSI colour codes are dropped. The content is
  always text: the markup's text (indentation removed), `text` and `append()`
  never parse HTML. The scroller takes focus while it overflows. The kitchen
  sink's submitted values are a log block.
- `<kakao-code>`: inline code for file:line references, commands and names,
  in light DOM: `code.css` draws it, so it works before and without its script.
- `--kakao-font-mono`: a monospace font token, used by both.
- `<kakao-action-bar>`: a floating bar for actions on selected items - a
  summary in the default slot ("3 marked to fix"), buttons in
  `slot="actions"`. Sticky at the bottom (or `position="top"`) of its
  container, or `fixed` to the viewport; with `count` it slides in while the
  count is above 0 and away at 0 (fades when motion is reduced), and a polite
  live region announces the new count (`count-label`, else the summary).
  `hidden` hides it at once; `size="sm"` matches small buttons (height
  and radius follow the button, so the corners stay concentric). Full width on phones, flush with the screen edge
  and the safe-area inset as padding when fixed; a fixed bar writes its height
  to `--kakao-action-bar-rendered-height`. The kitchen sink uses one for its
  unsaved changes.
- `shared/kakao.js`, a loader: one script in the head (not deferred) instead
  of a list of component files. It loads each kakao component on first use,
  also ones added later: component-api.js, the components it requires and
  the ones it is enhanced by, its light-DOM CSS, then its script, in order.
  It applies the saved theme before the first paint, hides a tag until it is
  defined (shown anyway after 3 s, or when its file or one it requires fails), keeps the query of its own URL (`kakao.js?v=3`) and skips files
  the page loads itself. `kakaoLoader.ready` and `kakaoLoader.load(tag)` for
  code that calls a component. With `shared/kakao.css` (tokens, font and
  themes in one file) a page head is two lines. Both are generated from the
  sources by `node tools/loader.js`; `--check` runs in the pre-commit hook
  and the deploy. Pages that load single files work as before; the style
  checker's `page-loads-dependencies` skips a page that loads the loader.
- `node tools/vendor.js <dest> [component…]` copies the library into another
  project: exactly the files the named components need (dependencies and
  enhancers included; all without a list), the shared files, CATALOG.md and
  custom-elements.json, and writes `VERSION` with the release tag.
- `CATALOG.md`: the short guide for projects that use the library (about
  3k tokens): the page head, the shared contract (label, size, tone,
  list-data, hidden, events, escaping JSON in attributes with one-line
  helpers for Python, PHP and JS), a "which one?" table for the look-alikes
  and one line per component (what for, what to use instead, light or shadow
  DOM, CSS file, components to load first). The component lines come from
  custom-elements.json, whose `summary` and `kakao.notFor` are read from a new
  CATALOG section in every component header; `node tools/catalog.js` writes
  them, `--check` (pre-commit hook and deploy) reports a stale list or a
  component name that doesn't exist. Published on the demo site.
- `custom-elements.json`: every component in the Custom Elements Manifest
  format (schema 2.1.0) - attributes with their allowed values and defaults,
  properties, methods, events with their detail, slots, CSS custom properties
  with defaults, parts - plus the library's own `kakao` field per element:
  its script, the light-DOM CSS a page must load, the components it requires
  (in load order) and the ones it uses when loaded. Generated from the
  component headers by `node tools/manifest.js`; `--check` reports a stale
  file, and the pre-commit hook and the deploy run it. Published on the
  demo site.
- Style checker: the rule `page-loads-dependencies` checks that a page loads,
  for every kakao tag it uses, the component's script, its light-DOM CSS
  (`tabs.css`, `button.css`, …) and the components it requires, each one
  before the script that needs it (toast: `stack.js` and `alert.js` first).
  The message names the missing file. The data comes from
  custom-elements.json (the config's new `manifest` key can point at another
  copy). Files without a `<head>` (partials, Yii2 views) are skipped; in
  template files the findings are warnings.
- Every component header has a FILES section (script, css, requires,
  enhanced). The headers of button, slider, tabs, number-input,
  animated-number and list follow the shared header format now.
- `<kakao-badge>` and `<kakao-chip>`: `tone="warning"` (settings
  `--kakao-badge-warning`, `--kakao-chip-warning`), so every tone-taking
  component has the warning tone.
- One vocabulary, checked: `tools/tests/vocabulary.test.js` reads
  custom-elements.json and checks the shared names (tones, sizes,
  `<thing>-label` / `<thing>-text`, `list-data`, event names) and that every
  rendered slot is documented. The style checker's value table (VALUES) now
  covers every enumerated attribute in the manifest (alert and progress tone,
  every field's size, aside-sheet side, accordion and settings-group variant,
  …), and a test keeps the two equal. The checker now reports the old
  aliases that still work in the browser (`tone="error"` on an alert or
  progress, `layout="stack"` on a setting): write danger and stacked.
- Every component with slots lists them in a SLOTS section, so the
  manifest's `slots` is complete; enumerated values (size, tone, shape,
  layout, …) are written so the manifest lists them.

- `<kakao-stack>`: the toast's pile of cards as a component of its own. The
  newest child is in front, older ones smaller, paler (desaturated) and
  tilted back behind it, fanned out into a list on hover or focus (tap on
  touch); `max`, slide in on add, `dismiss(el)` slides out and removes.
  `position="inline"` (default) sits in the page flow; the four corners fix
  it to the viewport like the toast. Events `stack-add`, `stack-removed`,
  `stack-expand`; settings `--kakao-stack-*`. Its class `KakaoStack` is the
  scaffold for other widgets: extend it and use the documented hooks
  instead of copying the mechanics.

- `shared/page-transition.js`: pages that share a shell (a header bar, a side
  menu) swap their content instead of reloading. A generic library utility,
  vendored with the library and described in CATALOG.md and the kakao-ui skill.
  In-app links (`data-page-transition`, on the link or a container) fetch their
  page and replace the regions marked `data-page-transition-content="<key>"`
  (paired by key) inside `document.startViewTransition`; instantly under
  reduced motion or without View Transitions. The fetched page's stylesheets and
  head `<style>`s come along (loaded before the swap; the previous page's own
  are dropped, shared ones stay), its new head scripts load once and, with the
  loader, its components are loaded first. Title, URL and history follow, Back
  and Forward swap back, the region with `tabindex="-1"` takes the focus, and
  shell links get `aria-current="page"` for the new page. Page scripts
  (`data-page-transition-script`) are taken from the new page and run again;
  `kakaoPageTransition.signal` aborts when their screen is swapped out and
  `kakaoPageTransition.wait(promise)` holds the new screen until their content
  is in (capped at 1 s). Events on `document`: `page-transition-start`
  (cancelable: an ordinary navigation instead), `page-transition-swap`,
  `page-transition-end`. A link navigates normally when the fetch fails, the
  server redirects, the fetched page has a region this one lacks or none in
  common, or `kakaoPageTransition.busy` is set (work a swap would lose).
- `<kakao-tabs>` selects the tab for the new URL on `page-transition-swap`;
  `<kakao-header-bar>` stays solid from `page-transition-start` to
  `page-transition-end`, as during a theme transition.

- `kakao-aside-menu`: `effect` attribute - `push` (the default, unchanged): the
  whole `<body>` slides aside by the panel width, so the content keeps its width
  and moves out of view; `squash`: the body stays where it is and narrows by the
  panel width, so the content reflows beside the panel. Nothing new to set up on
  the page - both work on the `<body>` box (`push` keeps it a full viewport wide,
  `squash` leaves its width automatic); both animate `--kakao-aside-push`, so
  `--kakao-aside-duration` / `--kakao-aside-easing` set the timing of either, and
  `prefers-reduced-motion` still snaps both. The choice is published on `<html>`
  as `data-kakao-aside-effect="squash"` (only for squash, next to
  `data-kakao-aside-open`), and is removed with it after the closing slide and on
  disconnect. Squash defaults to the standard easing curve instead (its content
  re-wraps across line breaks, see the styleguide Easing Rule); push keeps the
  curve it had.
  Anything but `squash` means push; `position="right"` narrows from
  the right instead; the persistent sidebar ignores the attribute.

### Changed

- `tools/vendor.js` also copies `tools/api.js`, the style checker and `tools/visual-check.js`
  (without their tests), so a project runs them from its vendored copy
  (`node kakao/tools/style-check.js`).
- The kakao-ui skill (1.1) is a numbered workflow: catalog, copy a recipe, `api.js` per tag,
  style check, visual check; the `hidden` and `form.reset()` caveats are gone.
- The deploy also runs `node --test` and `node tools/check-themes.js`.
- `<kakao-toast>` extends `KakaoStack`; behaviour, API, events and its
  `--kakao-toast-*` settings are unchanged. **Load `stack.js` before
  `toast.js`.** The card state attribute is now `data-stack-state` (was
  `data-toast-state`).
- `<kakao-range-slider>`: the thumbs' names are `low-label` / `high-label`,
  like every other `<thing>-label`. `label-low` / `label-high` still work
  (deprecated).
- `<kakao-setting>`: `layout="stacked"`, the name table and
  description-list use; `layout="stack"` still works.

### Site only

- The top-level pages (home, components, kitchen sink, style guide, main
  variables, changelog) load the library through the loader head and use page
  transitions: one header bar on all six with the site links, the theme menu and
  the settings (its styles in the new `shared/site-shell.css`), and only `<main>`
  (plus the kitchen sink's section menu) swaps. `shared/page-cloak.js` waits for
  the loader; the main-variables page navigates normally while it has unsaved
  edits. Demo and construction pages navigate as before.
- `shared/demo.css`, `shared/construction.css`: the page-bar counter-move (which
  keeps `<kakao-header-bar>` on screen while an aside menu pushes the page) is
  skipped for `effect="squash"` menus, where the content narrows and the bar
  narrows with it.

### Fixed

- `hidden` now hides every component: animated-number, aside-menu, aside-sheet, button,
  dialog, file-upload, list, multi-dropdown, number-input, popover, slider, stack,
  step-switch, switch-group, tabs, tab and toast ignored it (their display won).
- `form.reset()` now resets kakao-text-input, kakao-textarea, kakao-checkbox and
  kakao-radio-group to the value they were created with.
- Number input: no border transition under reduced motion.
- Button: keyboard focus is the styleguide's 2px outline in the focus colour
  (2px offset) on every variant and segment item, instead of the soft halo,
  which failed 3:1, vanished in forced-colors mode, was missing on primary
  and danger buttons and dropped out while a segment item settled.
- Header bar: removing a page header bar while the page itself is torn down
  no longer throws in `disconnectedCallback`.
- `<kakao-button type="reset">` resets its form (it rendered a plain button).
- `tools/manifest.js`: an entry naming several attributes with its
  description on the next line is read (combobox's and password-input's
  `name`, `required`, `disabled`, … were missing), and a SLOTS or EVENTS
  title may name its tag (`<kakao-setting> SLOTS`). aside-menu's methods
  and events and stack's properties are no longer listed as attributes.
- Components with a screen-reader-only `.sr` / `.visually-hidden` span no longer
  grow the page's scrollable height when they sit in a scroll container. The span is out of
  flow (`position: absolute`, 1×1, clipped), and nothing in the component was
  positioned, so its containing block was the initial containing block: such a
  box is not clipped by the ancestor that clips its component and still counts
  towards the document's scrollable overflow, so the page scrolled into blank
  space (measured: a 931px content region with a 12320px page height in a
  consumer app, all of it from two copy buttons). `kakao-animated-number`,
  `-code-input`, `-copy-button`, `-date-input`, `-kbd`, `-password-input`,
  `-tag-input`, `-theme-switch`, `-time-input`, `-tree-view`, `-step-switch` and
  `-switch-group` now have a positioned containing block of their own
  (`position: relative` on `:host`, or on the element that already wraps the
  span). Nothing changes for a page
  author. Not a visual or API change: no attribute, setting or
  `--kakao-*` property was added.

## [0.10.0] - 2026-11-17

**Upgrade:** none.

### Added

- `tokens.json`: every design value in one machine-readable file, for
  libraries on other platforms (first user: the Flutter mirror,
  kakao-components-flutter). It holds the shared tokens, every theme with
  its more-contrast colours, and each component's settings: the default as
  written, with its references kept (`token`, `setting`, `hook`), and what it
  resolves to, per theme where it depends on one. Lengths are px (1rem =
  16), colours `#rrggbbaa`, durations ms, easings four numbers, shadows
  layers, font shorthands parts; `color-mix()` is computed per theme, and
  `calc()` / `clamp()` / `min()`, em, cap and viewport units stay typed.
  Written by `node tools/export-tokens.js`; `--check` reports a stale file,
  the deploy runs it, and the pre-commit hook regenerates it from the
  staged sources. Published on the demo site as `/tokens.json`.

## [0.9.0] - 2026-11-16

**Upgrade:**

- `--kakao-radius` is no longer read: set the scale `--kakao-radius-xs` / `-sm` / `-md` / `-lg` / `-pill` instead.

### Added

- `kakao-toc`: "On this page" for long pages, with a built-in scrollspy.
  Lists the headings of a target (`for`, `levels`, or a `headings`
  selector), nested by level, and gives headings without an id a stable
  slug; or takes hand-written entries from `list-data` or a nested list of
  links. Marks the section being read with `aria-current="location"` (the
  last one at the bottom of the page) and a rounded marker bar that
  stretches (and thins) over to the next entry and settles at its size;
  follows added or retitled headings, hash changes and back / forward. A
  click scrolls smoothly (instantly under reduced motion), pushes the hash
  and focuses the heading. `sticky` for a sidebar, `nested="active"`,
  `collapse="auto|always|never"` folds it behind a toggle that shows the
  current section. Fires `toc-change` and
  the `section-change` trigger.

- `kakao-tooltip`: a small themed label next to a control, shadow DOM, so
  the name of an icon-only control reaches sighted touch and keyboard users
  too (the native `title` never shows on iOS and rarely on Android). Any
  element opts in with `data-tooltip` (plain text; `data-tooltip=""` turns
  it off) and `data-tooltip-placement`, or a `<kakao-tooltip for="id">`
  belongs to one element; `placement` top, bottom, left or right, flipping
  and kept on screen, in the top layer. Shows after a short hover delay (at
  once when moving between anchors) and on `:focus-visible`; stays while
  the pointer is on the label; Escape dismisses it (and is consumed, so a
  dialog stays open). On touch a 500ms long-press shows it, cancelled by
  moving or scrolling; the click after it is swallowed, the context menu,
  callout and selection are suppressed, and it goes on the next tap, on
  scroll or after 3 seconds. The anchor's own `title` is put aside while it
  shows. Never the accessible name; `aria-describedby` only when the text
  adds to the name. `inline` draws a static sample. Events `tooltip-show` /
  `tooltip-hide`, the `tooltip-ready` trigger, `show()` / `hide()`,
  `KakaoTooltip.show/hide/delays`. Elevation level 3 (the overlay shadow
  with its 1px ring, as menus), the `sm` radius, a 150ms fade (the `fast`
  step).

### Changed

- Components page: the section menu (an aside menu filled by a page
  script) is now a `kakao-toc` that follows the scroll: a sticky sidebar
  from 75rem, a sticky folded bar below. The page links moved into the
  header bar's nav.

- `kakao-button`: an icon-only button shows its name (`label` or
  `aria-label`) as a hover tooltip (`title` on the inner `<button>`). Before,
  the name reached screen readers only and hovering showed nothing. An own
  `title` still wins; `title=""` turns the tooltip off. With `kakao-tooltip`
  loaded (before or after the button, through its `tooltip-ready` trigger)
  the same text goes to `data-tooltip` on the inner `<button>` instead of
  `title`, so the themed label shows it, also on focus and long-press, and
  the native one does not; a `data-tooltip` on the host wins. This applies
  to every button with a title, not only icon-only ones: an own `title` on
  a labelled button shows as the themed tooltip too.

- Radius scale decided: new main variables `--kakao-radius-xs` (4px),
  `-sm` (6px), `-md` (10px), `-lg` (14px) and `-pill` (999px) in
  `tokens.css`, editable on the main-variables page. Every component corner
  now sits on the scale and defaults to its token with the literal as
  fallback (`var(--kakao-radius-sm, 6px)`). Fixed radii that were off the
  scale moved to the nearest step (a tie goes to the larger step, a
  hairline to xs), so some corners change visibly. Button, copy button and
  pagination 11 / 13 / 15px → 10 / 14 / 14px (so a dialog corner holding a
  md button is 34px); aside menu and number input 8 → 10px, number input
  touch 12 → 14px; select and tree-view box 5 → 6px; checkbox sm 5 and lg
  7 → 6px; file-upload thumb 7 → 6px, file badge 9 → 10px, icon button
  8 → 10px, type tag 3 → 4px; colour-picker swatch 7 → 6px, area, preview
  and tool buttons 8 → 10px; slider and range-slider input 3 → 4px, track
  1 → 4px; code-input caret and separator 1 → 4px; chip and colour-code
  swatch 2 → 4px; error-summary link focus 2 → 4px. The popover's 4px is
  now the xs step (`--kakao-radius-xs`), no longer an exception.

### Changed

- `shared/kakao.js`: visible components are requested ahead of components that only
  appear inside `[hidden]` subtrees (such as inactive tab panels). During initial HTML
  parsing, `[hidden]`-subtree tags are picked up at `DOMContentLoaded` after visible tags;
  dynamically inserted subtrees still load immediately, visible tags first.
  `kakaoLoader.ready` still resolves once every component the parsed page uses has loaded.

### Removed

- `--kakao-radius` (8px) main variable: superseded by the radius scale.
  A page that still sets it breaks nothing; the value is no longer read.

### Site only

- Construction, demo and settings-dialog chrome follows the radius scale
  (8 → 10px, 12 → 14px, 5 → 6px, 3 → 4px). Styleguide: Shape no longer
  names outliers, the audit's radius column matches the code, and a new
  component rule "Button titles show as tooltips". The motion rule names
  the toc marker as an exception to the spring curve (a long track would
  make the overshoot fly past the list).

- Components page: a jump to a `#` link stops below the sticky page bar.

## [0.8.0] - 2026-11-15

**Upgrade:** none.

### Added

- `kakao-command-palette`: a search over the page's actions, shadow DOM,
  replacing the "Command palette" placeholder. Commands from `list-data` or
  `commands`: `{ id, label, group, keywords, shortcut, icon, href, target,
  value, disabled }`, `icon` as inline SVG (cleaned), `shortcut` as a
  `kakao-kbd` keycap when that is loaded. Opens on `hotkey` (default `Mod+K`,
  `none` to turn it off), `open(query)`, `toggle()` or the `open` attribute;
  Escape, the scrim or the hotkey close it and focus goes back. Case- and
  accent-blind matching on label (piece or letters in order) and keywords
  with highlighted letters, grouped results, `recent` commands in memory,
  `empty-text`. Enter or a click closes, then fires the cancelable
  `command-select` `{ id, value, command }` (also a KakaoComponents trigger);
  an `href` is followed unless cancelled. The WAI-ARIA combobox pattern
  (`aria-activedescendant` on a grouped listbox) with arrows, Home / End and
  PageUp / PageDown; a keyboard hint row; the select's panel look on the
  dialog's scrim, in the top layer; a full-width sheet at the top on a phone;
  `inline` for previews. Commands come only from `list-data`: the trigger API
  in `component-api.js` lists no components and runs no actions.

- `kakao-grid-view`: a data grid in the manner of Yii2's GridView, light DOM
  (`grid-view.css`), composed of `kakao-table` and `kakao-pagination`,
  replacing the "Grid view" placeholder. Columns from `list-data` / `columns`
  take `filter` (a search field, or a dropdown of options with "All"; drawn as
  `kakao-text-input` / `kakao-select` where loaded, else native fields) and
  `actions` (built-in `view`, `update`, `delete` or your own with `label`,
  `icon`, `url` template, `tone: "danger"`, `confirm`, `method`, `visible`;
  icon-only small ghost `kakao-button`s, or links for url actions, each named
  for its row). Confirmations (delete by default) open a `kakao-dialog` with
  Cancel and the action's own button (danger for deletes) when dialog and
  button are loaded; the browser's `confirm()` only as a fallback. Filters, sorts (by the table's column types) and pages in the
  browser with a debounced search (`filter-delay`), a summary ("Showing 1–20
  of 143", filtered count), "Clear filters" and selection kept across pages;
  or `mode="server"`: filter changes go out as GET parameters named by
  `filter-name` (`UserSearch[{key}]`) to `filter-url`, the pager takes
  `total-items` / `page` / `page-url`. Decorates a server-rendered table:
  a `tr.filters` row and a `data-type="actions"` column (Yii's
  `data-confirm` / `data-method` honoured, with a fallback without yii.js).
  Cancelable `filter-change` and `row-action`. On a phone the rows wrap into
  blocks, a "Filters" disclosure with a count opens the fields above them, and
  the actions sit at the bottom of each block with their labels.
  `KakaoGridView.texts` for the words.

- `kakao-menu`: a menu of actions, shadow DOM, replacing the "Menu & context
  menu" placeholder. Items from `list-data` or `items`: strings, `"-"`
  separators, `{ group, items }` with headings, and items with `icon`,
  `shortcut` (a `kakao-kbd` keycap when that is loaded, else text), `disabled`,
  `tone: "danger"`, `type: "checkbox" | "radio"` with `checked`, `href` links
  and `children` submenus. Opens from a trigger (`for`), as a context menu
  (`context-for`: right-click, long-press, Shift+F10, the Menu key), by script
  (`open(anchor)`, `openAt(x, y)`) or `inline`. WAI-ARIA menu keys with
  type-ahead; `placement` with flipping; submenus open under their item when
  there is no room beside (phones). Events `menu-select` (cancelable),
  `menu-open`, `menu-close`. The select's panel look (level 3 with its ring).

- `kakao-tree-view`: nested, collapsible rows (folders, permission groups),
  shadow DOM. Nodes from `list-data` (`id`, `label`, `children`, `icon` as a
  named glyph, `expanded`, `disabled`, `selected`, `lazy`), the `nodes`
  property, or a nested `<ul>` in the element that stays a readable list
  without the script. The WAI-ARIA tree pattern: one tab stop, Up / Down,
  Right to open or enter, Left to close or go to the parent, Home / End,
  type-ahead, `*`, Enter / Space. `selection` single (default), `multiple`
  (checkboxes; parents tick everything under them and show a dash when partly
  ticked) or `none`; `name` sends the selected ids with a form, `leaves-only`
  leaves the parents out. Lazy nodes: a cancelable `tree-expand`, then
  `setChildren(id, nodes)` or a `loadChildren` function, with a spinner
  meanwhile. Events `tree-select`, `tree-toggle`; methods `expand`,
  `collapse`, `toggle`, `expandAll`, `collapseAll`, `clear`, `refresh`;
  `guides` draws level lines; `KakaoTreeView.texts` for the words.
- `kakao-table`: a data table, light DOM (`table.css` with `table.js`). It
  draws a real `<table>` from `list-data` (`{ columns, rows }`; a column has
  `key`, `label`, `type` text or number, `align`, `sortable`, `width`,
  `hideLabel`), or enhances the server-rendered `<table>` it is wrapped
  around, where a heading that is a link (Yii2's sorter) stays a link.
  Sortable headings are buttons with own sort arrows and `aria-sort`; `sort`
  is "name" or "-name"; a cancelable `sort-change` fires, and
  `sort-mode="server"` leaves the rows to the page. `selectable` adds row
  checkboxes and select all with its indeterminate state, `selection-change`
  and `selected`; `selection-name` submits them with a form. `sticky-header`,
  `striped`, `dense`, `bordered`; numbers tabular at the end; an empty cell
  shows "—" read as "Not set". No rows: an empty state (`kakao-empty-state`
  where loaded, or your own `data-table-empty` child); `loading`: placeholder
  rows (`kakao-skeleton` where loaded) and `aria-busy`. Narrower than
  `--kakao-table-stack-below` (36rem, its own width) each row wraps into a
  block of label / value pairs, with "Sort by" and "Select all" above the
  blocks; `scroll` opts in to sideways scrolling in the frame with the edge
  fade. `columns` / `rows` properties with `render()` cells,
  `KakaoTable.types` for own column types, `KakaoTable.texts` for the words.
- `kakao-pagination`: page links for a long list, standing alone so a table
  or grid can put one below itself. `page` (1-based) with `total-pages`, or
  `total-items` and `page-size`; `siblings` and `boundaries` set the ellipsis
  window, which keeps the same number of slots on every page. With `url`
  ("?page={page}&per-page={page-size}") every control is a real link, for
  server-rendered pages; without it they are buttons. Both fire a composed,
  cancelable `page-change` (`{ page, previous, pageSize, source }`).
  Previous / next, optional `first-last`, a navigation landmark with a
  `label`, `aria-current="page"`. A compact form ("21–40 of 143" or "Page 2
  of 8" with previous / next) shows when the numbers do not fit the element's
  own width (`collapse` auto, always, never), and for an open-ended pager
  without a total (`last` marks the end). `summary` shows the range in the
  full form too; `page-sizes` adds a "Rows per page" select (native, or a
  `kakao-select` where it is loaded) that fires `page-size-change`. Sizes
  `sm` / `md` / `lg` at 36 / 44 / 52px, `disabled`, `hide-single`, methods
  `next()`, `previous()`, `first()`, `last()`, `goTo()`, words through
  `KakaoPagination.texts`.
- `kakao-stepper`: where someone is in a multi-step flow, as an ordered list.
  Steps from `list-data` (label, optional `description`, `value` and `state`
  error or done), the current one from `current` (index or value; the number
  of steps means finished). Done steps show a check, the current one is
  `aria-current="step"`, an error step shows an exclamation mark and is read
  as "Error". `orientation` horizontal or vertical; a horizontal stepper with
  less than `--kakao-stepper-min-step-width` per step collapses to "Step 2 of
  4" with the current label over a segmented bar (`collapse` auto, always,
  never). `clickable` (done steps) or `clickable="all"` makes steps buttons
  with arrow-key movement; they fire a cancelable `step-select`, and the
  stepper then moves and fires `stepper-change`. Methods `next()`,
  `previous()`, `goTo()`; words through `KakaoStepper.texts`. It shows
  progress and is not a form control, unlike `kakao-step-switch`.
- `kakao-image`: an image that keeps its place while it loads. Shows a
  `kakao-skeleton` block of its size (`width` and `height`, or `ratio`) until
  the file is there, then fades to the picture (no fade under reduced motion);
  a plain block where `skeleton.js` is not loaded. Loads lazily (`loading`
  lazy or eager), takes `alt` (empty for a decorative image), an optional
  `caption` or `slot="caption"` (figure and figcaption), `fit` cover or
  contain, `radius`, and passes `srcset` and `sizes` on. When the file fails
  the frame shows a muted icon and the alt text. Events `image-load` and
  `image-error`, method `reload()`, property `state`. New demo images
  (`shared/demo-images/landscape-*.svg`, `tall-1.svg`).
- `kakao-avatar`: a person as a small round picture. Shows the image (`src`,
  loaded lazily), the initials of `name` (or `initials`) while it loads, when
  there is none or when it fails, and an icon (`slot="icon"` or a built-in
  person glyph) when there is no name. Sizes xs to xl, `shape` circle or
  square, a fill `tone` picked from the name out of the theme roles, and a
  `status` dot (online, away, busy, offline) that differs by shape and is read
  out (`status-label`). Events `avatar-load` and `avatar-error`.
  `kakao-avatar-group` (same file) overlaps avatars with a ring in the surface
  colour and shows "+N" for the rest (`max`, `total`, `more-label`).
- `kakao-copy-button`: copies a text to the clipboard and confirms it. Copies
  `value` or the text of the element named by `for` (a field's current value);
  labelled (`label`) or icon only, `variant` secondary or ghost, the button's
  three sizes. Shows a check and `copied-label`, announced through a live
  region, and resets after `reset-delay`; shows a cross and `error-label` when
  there is nothing to copy or the browser refuses (falls back to a hidden
  textarea first). Events `copy-success` and `copy-error`, methods `copy()` and
  `reset()`, `slot="icon"` for an own icon.
- `kakao-description-list`: key/value rows for summary and detail screens as a
  real `<dl>`. Rows from `list-data` (`[term, value]` pairs or `{term, value}`
  objects) and/or native `<dt>` / `<dd>` children for values with badges and
  links. Term beside value, stacking by itself when a row gets narrow (a
  phone) or always with `layout="stacked"`; `columns` (2 to 4), `dividers`,
  `size="sm"`, `align="end"` for amounts, and `empty-text` (a dash, read as
  `empty-label`) for values that are not set.
- `kakao-empty-state`: the quiet block for a list, table or card with nothing
  in it: an icon (built-in tray glyph, your own in `slot="icon"`, or
  `no-icon`), `heading` with `heading-level` (default 3), `message` or the
  default slot, and `slot="actions"`, centred; `size="sm"` for tight places.
  No frame of its own: it sits on the surface around it.
- `kakao-error-page`: an error page (404, 500, 503 …) from attributes: the code
  very large and as a diagonal pattern in the background, the heading (common
  codes have a default), message, reference, time and more rows (`list-data`),
  slots for actions and details; embedded in a box or `full` viewport height.
- `kakao-kbd`: keyboard keys as keycaps, a key, a combination (`Ctrl+K`) or a
  sequence (`G I`), from `keys` or the text. `Mod` is Command on a Mac and Ctrl
  elsewhere, and a Mac gets the key symbols (`platform` forces either); sizes
  md and sm, `outline` for coloured backgrounds, `list-data` to rename keys;
  renders nested `<kbd>` with names for the symbols.
- `kakao-rating`: stars to pick a rating or to show one. `max` symbols (5),
  half steps with `step="0.5"`, `clearable` (pick the current value again, or
  Delete / Backspace), `readonly` as one image named "4 of 5" that draws any
  fraction, `show-value` and a `value-text` pattern, three sizes, `label`,
  `hint`, `error`. Radio buttons underneath: one tab stop, arrow keys, Home and
  End. Form-associated (`name`, `required`, reset and restore). Own symbol
  through `slot="symbol"` and `slot="symbol-empty"`. Events `input`, `change`,
  `rating-change` and `rating-preview` (hover).
- `kakao-spinner`: the button's loading ring on its own, for a load of unknown
  length. Sizes sm, md and lg; the text colour or a `tone` (primary, success,
  warning, danger, muted); `label` is its status text for screen readers
  ("Loading" by default) and `show-label` shows it, beside the ring or under it
  (`stacked`); `delay` keeps it invisible and silent at first so a fast load
  never flashes one. Under reduced motion it fades instead of turning.
- `kakao-skeleton`: grey placeholders in the shape of content that is still
  loading. `shape`: text lines (`lines`, the last one shorter), a circle, a
  plain block (`width`, `height`, `ratio`, `radius`), and the presets row
  (`avatar`, `count`) and card (`media`, `avatar`). `animation` is shimmer,
  pulse or none; under reduced motion the shapes stand still. Hidden from
  assistive technology; an optional `label` makes one skeleton a status.
- Style checker, `node tools/style-check.js [paths…]`: reads HTML and template
  files (`.html`, `.php`, `.twig`, …; PHP and Twig expressions count as
  dynamic values and are skipped), finds every `<kakao-*>` placement and checks
  it against the styleguide's decided rules: `dialog-main-button-corner`,
  `card-main-button-first`, `list-data-name`, `list-data-json`,
  `field-has-name`, `icon-button-has-name` and `attribute-values`. One line per
  finding (`path:line:column  level  rule-id  message`), the same output on
  every run, exit code 0 / 1 (an error) / 2 (cannot run). Rules are one small
  module each in `tools/style-rules/`; a project adds its own through
  `ruleDirs` in `kakao-style.config.json`, which also sets paths, ignores,
  extensions and each rule's level (`error`, `warning`, `off`). Tests:
  `node --test`.
- Every component accepts the boolean `force` attribute: it changes nothing
  in the browser, and turns the checker's findings for that placement into a
  "forced" list. A forced placement that breaks no rule gets a warning.
  Reasons go in `kakao-style.forced.md` (`## <id>` and the reason); with
  `forced.mandatory` every forced placement must have one.

### Changed

- `kakao-table`: setting `rows` no longer redraws the heading row, so focus
  on a sort button stays put in `sort-mode="server"`; heading rows after the
  first (a grid view's filter row) are kept.
- Components page: the component cards are in alphabetical order.
- "Not built yet": Table now wraps rows on a phone; new placeholders Grid view
  (sort, column filters, action column; built on Table) and Image (lazy load,
  skeleton, alt text, caption; uses Skeleton).
- Style guide: new rule "Data tables on small screens" (rows wrap into
  label/value pairs by default, sideways scrolling is an opt-in).
- This repo runs the style checker: the deploy stops on an error. Fixed
  unlabelled fields in size examples (components page, text input and
  textarea demos and construction pages) and a badge with the unknown tone
  `warning` (description list demo); the two shortened `list-data='…'` code
  samples on the table demo are forced. Demo code tiles leave out `force`.
- Style guide, Component rules: links the style checker.

### Fixed

- `kakao-button`: the loading spinner was drawn as a closed ring, so its
  turning could not be seen; it is now an arc (three quarters of the circle).
- `kakao-header-bar`: while a theme switch animates (ripple or colour fade) the
  scrolled bar shows its solid background instead of a translucent one without
  the blur, and the blur is applied anew once the switch is over. It reacts to
  two new triggers of `kakao-theme-switch`, `theme-transition-start` and
  `theme-transition-end` (trigger API, `shared/component-api.js`).

### Known issues

- `kakao-header-bar`: the blur lost after a theme switch is not confirmed
  fixed. Headless Firefox draws no `backdrop-filter`, so the return of the
  blur still has to be checked in a real window, in every theme.

## [0.5.0] - 2026-11-10

**Upgrade:**

- `--kakao-number-input-focus-ring-width` and `--kakao-multi-dropdown-focus-ring-width` are gone: use their `-focus-width` and `-focus-offset`.

### Changed

- `kakao-text-input`, `kakao-textarea`, `kakao-number-input`,
  `kakao-multi-dropdown`: keyboard focus is a 2px outline in the focus
  colour, 2px from the field, instead of a soft halo (WCAG 1.4.11); fields
  with an error show it in the danger colour.
- `kakao-number-input`: `--kakao-number-input-focus-ring-width` removed;
  `--kakao-number-input-focus-color` defaults to the focus colour; new
  `-focus-width` and `-focus-offset`.
- `kakao-multi-dropdown`: `--kakao-multi-dropdown-focus-ring-width` removed;
  new `-focus`, `-focus-width` and `-focus-offset`. The accent stays for the
  open box and the selected option.
- `kakao-textarea`: new `--kakao-textarea-focus-offset`.

### Fixed

- `kakao-text-input`: validity follows the inner field. `type="email"` /
  `"url"`, `pattern`, `minlength` / `maxlength` and `min` / `max` / `step`
  make it invalid with the browser's message, so forms stop and error
  summaries list it. `min`, `max` and `step` are passed through.
- `kakao-textarea`: validity follows the inner field (`required`,
  `minlength`, `maxlength`); `minlength` is passed through; a value longer
  than `maxlength` set from script counts as too long.

### Site only

- `shared/demo-images/`: three tiny SVG stand-in portraits for the demo pages
  (avatar; not part of any component).
- Demo pages: every example is a card on its own row, with its code in a
  "Code" tile at the card's foot and a Copy button in the tile's header;
  dropdown menus and popups reach past the card.
- Style guide: the 2px focus outline is the rule for fields. Wide tables
  scroll inside their frame with the edge fade; no sideways page scroll on
  phones.
- Landing page: no sideways scroll at 1280px from the portal wall.
- Components page, kitchen sink: settings groups are plain inside the
  page's cards.

## [0.4.0] - 2026-11-10

**Upgrade:**

- `kakao-card` glows in the theme's colour after a theme change only with the new `theme-glow` attribute: add it where you relied on that glow.

### Added

- `kakao-color-code`: a colour value as a badge-sized monospace label with
  a small swatch of the colour before the text. The text is the colour;
  `value` paints a different one (`<kakao-color-code
  value="var(--kakao-color-ink)">ink</kakao-color-code>`). Any CSS colour
  works: hex (3/4/6/8 digits), `rgb()`, `hsl()`, `hwb()`, `lab()`, `lch()`,
  `oklab()`, `oklch()`, `color()`, `color-mix()`, named colours,
  `transparent`, `currentColor` and `var(--…)`. The swatch has a 1px inset
  ring, so it shows on its own colour, and sits on a checkerboard, so
  transparency reads; a value that is not a colour gets an empty dashed
  swatch with a slash and `:state(invalid)`. Text and `value` changes
  repaint. Settings `--kakao-color-code-*`, construction page and demo.
- `kakao-button`: icons without an icon font. A child with `slot="icon"`
  (an inline `<svg>`, an `<img>` or an icon-font `<i>`) is moved into the
  icon position and follows `icon-position` (left, right, only); it stays
  one element across updates and is picked up when added later. Slotted
  SVGs are 1em square by default. The `icon` attribute stays as an optional
  shortcut for icon-font classes; a slotted icon wins over it.
- `kakao-text-input`: an `icon` slot in front of the field. Slotted content
  stays in the page's DOM, so page CSS (an icon font too) reaches it; an
  inline `<svg slot="icon">` needs nothing else.
- `kakao-password-input`: a password field with the text input's look, a
  show / hide button in the field and a Caps Lock warning while typing.
  With `requirements`, a list of rules (defaults, `minlength` or
  `list-data` patterns) whose progress is a segmented `kakao-progress`,
  one segment per rule met; `required-strength` (all, or at least N) makes
  unmet rules block the form. The value never lands in the DOM.
  Form-associated. Settings `--kakao-password-input-*`, construction page
  and demo.
- `kakao-code-input`: a one-time code or PIN, one box per character (4 to
  8). The boxes are drawn over one real field, so SMS autofill
  (`one-time-code`), paste and screen readers get a single input.
  `type="alphanumeric"`, `pattern` for the character set, `mask` for PINs,
  `separator` for groups. Form-associated. Settings `--kakao-code-input-*`,
  construction page and demo.
- `kakao-tag-input`: typed text becomes a `kakao-chip` on Enter or a
  delimiter (comma by default); the chips wrap inside the field. Paste
  splits, duplicates are refused (or allowed), `max-tags` limits, and
  `list-data` suggestions open in the select's panel. Form-associated, one
  entry per tag. Needs chip.js. Settings `--kakao-tag-input-*`,
  construction page and demo.
- `kakao-range-slider`: the slider with two thumbs on one track, picking a
  span; `value="low,high"`, `min-gap` keeps them apart. Same friction
  points, number fields, unit badges and touch steppers as `kakao-slider`,
  whose settings it falls back to. Form-associated, two entries under one
  `name`. Settings `--kakao-range-slider-*`, construction page and demo.
- `kakao-settings-group` and `kakao-setting`: the settings-screen layout.
  A titled group of rows, label and hint on one side, the control on the
  other, hairlines between; the row names its control, and on a narrow row
  the control drops below the label. Rows can be links (`href`), whole-row
  buttons (`action`), `variant="danger"` or disabled. A box on its own,
  plain inside a card, accordion, dialog or aside sheet. Settings
  `--kakao-settings-group-*`, construction page and demo.
- `kakao-time-input`: the browser's time field and picker dressed as the
  library's fields, the sibling of `kakao-date-input`. The value is always
  ISO 24-hour; `step` in seconds, `min` after `max` runs over midnight,
  and `now` adds a tag that sets the current time. Form-associated.
  Settings `--kakao-time-input-*`, construction page and demo.
- `kakao-error-summary`: a form's errors at the top of the form, each a
  link to its field, drawn as a danger `kakao-alert`. On submit it replaces
  the browser's bubbles, lists every invalid field (kakao and native),
  takes focus, and a link focuses and scrolls to the field. Heading "There
  is a problem with the following fields"; errors in two columns, field |
  issue (stacked on narrow boxes), in a danger text colour that reaches
  5.3:1 or more in every theme. `live` drops
  fixed fields as you type; `show()` lists errors from a server reply.
  Works with `novalidate` forms. Needs alert.js. Settings
  `--kakao-error-summary-*`, construction page and demo.
- `kakao-text-input`, `kakao-textarea`, `kakao-checkbox`,
  `kakao-radio-group`: `validity`, `validationMessage`, `checkValidity()`,
  `reportValidity()` and `form`, as on native fields, so an error summary
  (or any script) can check them. `kakao-switch-group`: a switch with an
  empty label is named after the group, so a lone switch in a settings row
  needs no visible text.

### Changed

- `kakao-accordion`: an `actions` slot for controls in the header row, before
  the chevron (a small `kakao-button`, for example). They sit outside the
  header's disclosure button, so clicking them doesn't open or close the
  accordion, and they stay visible while it is closed. Part `actions`.
- `kakao-card`: the glow in the theme's colour after a theme switch is now
  opt-in with the new `theme-glow` attribute. Before, every card without a
  footer button started glowing as soon as the theme changed.
- `kakao-card`: no height glide while the page loads (until two frames after
  the load event), and none for content that animates its own size, such
  as an opening `kakao-accordion`: the card follows it frame by frame
  instead of running a second, lagging glide.

### Fixed

- `kakao-button`: the `run()` success check is drawn by the button (inline
  SVG, the menu check's shape at the spinner's size). It was a Font Awesome
  `fa-check` and showed nothing on pages without Font Awesome.
- `kakao-text-input`: the `icon` attribute drew nothing, even with Font
  Awesome on the page (its class sat inside the shadow root, out of reach
  of page CSS, on a box hidden while empty). It now adds an
  `<i slot="icon" data-kakao-icon>` with those classes to the element, so a
  page icon font draws it; it steps aside while the page slots its own
  icon. The slot is the recommended way.

### Site only

- Demo pages: every example has a collapsed "Code" block under it with its
  markup as written in the page (read before the components draw), lightly
  highlighted in theme colours, with a Copy button. Examples driven by
  script show the real API call next to the markup (`KakaoToast.show()`,
  opening a dialog, `run()`, the playground methods). `shared/demo.js`
  builds the blocks; `data-demo-only`, `data-demo-wrap`, `data-no-code`,
  `data-code-with` and `<template data-code>` tune what a snippet shows
  (see AGENTS.md).
- Demo pages (trial on the button demo, `<body data-demo-code="accordion">`):
  every example is a `kakao-card` on a row of its own, its code in a
  `kakao-accordion` tile in the card's footer, Copy a small `kakao-button` in
  the accordion's header.
- Style guide: rule "Icons without an icon font". Button and text input demos show inline
  SVG icons next to Font Awesome ones.
- Components page, style guide audit and kitchen sink: password input,
  code input, tag input, range slider, settings group, time input and error
  summary. The kitchen sink's settings form gets an error summary at the
  top; a link to a field on another tab opens that tab.

## [0.3.0] - 2026-11-10

**Upgrade:**

- `--kakao-alert-border-mix` is gone (alerts have no border): drop it.

### Added

- `kakao-header-bar`: the page's sticky top bar, a `<header>` (banner
  landmark) with `start`, title (default), `nav` and `end` slots; the `nav`
  slot is wrapped in a `<nav>` named by `nav-label`. Transparent at the top of
  the page; once the window is scrolled it sets `scrolled` and turns
  translucent in the page colour with a backdrop blur and a hairline. Solid
  under `prefers-reduced-transparency` and without backdrop-filter support,
  no transition under reduced motion. `no-scroll-watch` lets the page set
  `scrolled` itself. Settings `--kakao-header-bar-*`, construction page and
  demo. Links that don't fit scroll sideways and fade out at each edge with
  more to scroll (`--kakao-header-bar-nav-fade`). A bar that is a direct
  child of `<body>` publishes its rendered height as
  `--kakao-header-bar-rendered-height` on the root element. Side padding
  1.25rem, the page content's gutter.
- Main variable `--kakao-space-below-bar` (8px): the gap between the page
  bar and the first line of content.
- Main variable `--kakao-scroll-fade` (1.5rem): the width of the edge fade
  on sideways scrollers. `kakao-tabs`, `kakao-step-switch` and
  `kakao-switch-group` now fade out at each edge where there is more to
  scroll, none when everything fits (`--kakao-tabs-scroll-fade`,
  `--kakao-step-switch-scroll-fade`, `--kakao-switch-scroll-fade`; the
  header bar's `--kakao-header-bar-nav-fade` follows the same variable).
- `kakao-alert`: an inline message with an icon, an optional title
  (`heading` or `slot="title"`) and the message. `tone` is `info` (default),
  `success`, `warning` or `danger` (alias `error`) and can change at runtime;
  warning and danger get `role="alert"`, info and success `role="status"`,
  unless the page set a role. `dismissible` adds a close button
  (`close-label`). Info and success alerts fade out and hide after 8 seconds
  (`--kakao-alert-duration`); warning and danger stay. `duration` sets the
  time in ms for any tone, `duration="0"` turns it off. The timer pauses on
  hover, while focus is inside and while the tab is hidden; reduced motion
  hides without the fade. Methods `show()`, `hide()` / `close()`; events
  `alert-show`, `alert-hide` (cancelable, with a reason) and `alert-hidden`.
  Settings `--kakao-alert-*`, construction page and demo.
- Main variable `--kakao-color-warning` (light `#b45309`), set in every theme
  and checked by `tools/check-themes.js` for 4.5:1 on the surface.
- `kakao-toast`: a notification region fixed to a corner of the viewport
  (`position`: bottom-right by default, bottom-left, top-right, top-left).
  Its toasts are `kakao-alert` cards, stacked like the yii2-base toast: the
  newest in front, older ones behind it, smaller, paler and tilted back; the
  stack fans out while the pointer or focus is on it (a tap on touch).
  `max` (default 3) limits how many are visible; older ones wait hidden with
  their timers stopped. Timers follow the alert's rule and pause for the
  whole stack while it is fanned out or the tab is hidden. `KakaoToast.show({
  tone, heading, message, duration, dismissible, action })` and the element's
  `show()` return a handle with `close()` and a `closed` promise; written
  `kakao-alert` children are adopted. Polite live region, never takes focus;
  Escape closes the focused toast. Keeps the safe-area insets, sits below the
  header bar in top corners, spans the screen below 30rem and moves beside an
  aside menu opening on its side. Events `toast-show` and `toast-hidden`
  (with a reason). Settings `--kakao-toast-*`, construction page and demo.
- `kakao-progress`: a segmented progress bar. `value` and `max` as on native
  `<progress>` (max defaults to 1); without a value it is indeterminate and
  a highlight sweeps through the segments. `segments` (default 4, `1` = one
  plain bar) splits the bar; the value fills them in order, the last one
  partly. The fill moves smoothly between values, and each segment it
  completes gives a short squash-and-stretch pop (standard easing),
  staggered when a jump completes several. A segment pops once per fill and
  only again after it has emptied; nothing pops on load or going down.
  Reduced motion: no pop, no fill animation, a fade instead of the sweep.
  `role="progressbar"` with `aria-valuenow/min/max`, `value-text` as
  `aria-valuetext`; `label` is shown above the bar and names it,
  `show-value` adds the percentage in tabular figures. `size` sm / md / lg,
  `tone` primary / success / warning / danger. Event
  `progress-segment-complete`. Settings `--kakao-progress-*`, construction
  page and demo. The kitchen sink's plan card shows profile completeness
  with it.
- `kakao-meter`: a gauge, like native `<meter>`, built as a one-piece
  sibling of `kakao-progress` (same track, sizes and label row). `value`,
  `min` (default 0), `max` (default 1), `low`, `high` and `optimum` with
  the native clamping and regions: the fill is green in the optimum region,
  amber in a suboptimal one and red in the even-less-good one (success /
  warning / danger roles). A new value slides the fill length
  (`--kakao-motion-duration`, standard easing) while the colour switches
  at once; no motion under reduced motion or on first render. `role="meter"` with `aria-valuenow/min/max`,
  `value-text` as `aria-valuetext`; `label` names it, `show-value` adds the
  percentage in tabular figures. `size` sm / md / lg; read-only `position`
  and `region`. Settings `--kakao-meter-*`, construction page and demo. The
  kitchen sink's plan card shows the download space with it.
- `kakao-accordion`: a card that opens and closes to show any content,
  built on native `<details>` / `<summary>` (one tab stop, Enter and Space,
  expanded state, closed content not focusable). Header with `heading` or a
  `title` slot, `description`, a `meta` slot and a turning chevron; the body
  takes anything. `open`, `show()` / `hide()` / `toggle(force)` and a
  bubbling `accordion-toggle` event (also a trigger). A shared `name` keeps
  one open per group, like `<details name>`. The height glides open and
  closed (`--kakao-motion-duration`, standard easing); none under reduced
  motion, with `no-animate` or on first render. Nesting steps down instead
  of stacking cards: a card at the top, a borderless tile on the subtle
  fill inside it, flat rows with a hairline from the third level (indented
  from the fourth); `variant` (card, tile, row) forces a look. Settings
  `--kakao-accordion-*`, construction page and demo. The overview replaces
  its placeholder; the kitchen sink's plan card lists what's included in a
  tile accordion.
- `kakao-aside-sheet`: a card that slides in from an edge of the viewport,
  over the page. `side` is `bottom` (default), `top`, `start` or `end`
  (follows the writing direction; `left` / `right` are physical aliases).
  Only the corners facing into the page are rounded. Built like the dialog
  (a plain fixed overlay): modal by default with a scrim, focus moved in,
  trapped (also through nested shadow roots) and returned, Escape and a
  scrim click to close, the page scroll locked; `modal="false"` drops the
  scrim, trap and lock. `open`, `show()` / `hide(returnValue)` /
  `toggle()`, `for` (ids of elements that toggle it, with `aria-expanded`),
  `data-close`, a close button in the header (`close-label`,
  `no-close-button`), `no-dismiss`, `contained`. Slots `header`, body
  (scrolls, with hairlines at the edges while content runs past) and
  `footer`. Bottom / top sheets are at most 85dvh tall and 42rem wide,
  start / end sheets 24rem wide, never wider than the viewport; safe-area
  insets kept. `handle` adds a drag handle to bottom sheets; dragging it or
  the header down closes the sheet. Slides in on the spring curve, leaves on
  the standard one; a fade only under reduced motion. Events `sheet-show`,
  `sheet-hide` (cancelable) and `sheet-hidden`, also triggers. z-index 50:
  over the aside menu, under the dialog and toasts. Settings
  `--kakao-aside-sheet-*`, construction page and demo. Listed on the
  components page and in the style guide audit; the kitchen sink explains
  the ID upload in a bottom sheet.
- `kakao-select`: pick one value, or several with `multiple`, from a list
  with a search field on top. The field looks like the text input (`label`,
  `hint`, `error`, `placeholder`, sizes `sm` / `md` / `lg`, `disabled`,
  `required`); the panel is the dropdown of the button menu and the multi
  dropdown, in the top layer so a clipping card can't cut it off: below the
  field, or above when there is no room below, lined up with the field's
  right edge or shifted in at the side, its height capped by the room on
  screen, following the field while the page scrolls. Typing in the search
  filters live, ignoring case and accents and matching anywhere in the label,
  with "No matches" (`empty-text`) when nothing fits; the search field shows
  focus with the 2px outline. Options come from child
  `<option>` / `<optgroup>` elements (a top-level `<option value="">` is the
  placeholder), `list-data` or the `options` property; groups and disabled
  options are supported. `multiple` gives each row a checkbox in the
  checkbox's look, keeps the panel open while picking, adds a tri-state
  "Select all" row (with a filter: "Select all N matches", acting on the
  shown matches only) and shows the first label plus "+N" in the field.
  Keyboard: Enter / Space / arrows open, a letter opens with it in the
  search, arrows and PageUp / PageDown move, Enter picks, Escape closes and
  returns focus, Tab closes and moves on. Search field as combobox with
  `aria-activedescendant` over a listbox (`aria-multiselectable` for
  multiple). Form-associated: `value` (multiple: comma list or JSON array),
  `values`, one form entry per value, `required`, reset, state restore;
  events `input`, `change`, `select-change`, `select-open`, `select-close`.
  Settings `--kakao-select-*`, construction page and demo. The components
  page replaces its Select placeholder; the style guide audits it; the
  kitchen sink asks for the country with it.
- `kakao-combobox`: a text field with suggestions, where the typed text may
  also be the value (an editable combobox with list autocomplete). Typing
  filters the list like the select (case and accents ignored, anywhere in
  the label); picking a suggestion sets the value to its value and the field
  to its label, other text is kept as the value on Enter, Tab or leaving the
  field. While the text names no option, a "Use “…”" row sits at the top
  (`create-label`, hidden with `no-create`); `strict` allows only listed
  values. `autocomplete="both"` completes the first match in the field,
  `"none"` turns filtering off. Keyboard per the APG pattern: arrows,
  PageUp / PageDown, Enter picks or commits, Escape closes the list and on a
  closed list clears the field, Tab commits and moves on. Options, groups,
  panel, placement and row look are the select's (copied, so each file stays
  inlineable). Form-associated: `value`, `required`, `pattern`, `minlength`,
  `maxlength`, reset, state restore; events `input`, `change`,
  `combobox-change`, `combobox-create` (a new free-text value),
  `combobox-open`, `combobox-close`. Settings `--kakao-combobox-*`,
  construction page and demo. The components page replaces its Combobox
  placeholder; the style guide audits it; the kitchen sink asks for the city
  with it.
- `kakao-date-input`: the browser's own date, time, date-and-time, month and
  week field (`type`) and picker, dressed as the library's other fields:
  `label`, `hint`, `error`, sizes, `disabled`, `readonly`, the 2px focus
  outline, tabular figures. The picker icon stays the browser's: Chromium
  draws it muted with our calendar / clock glyph, Firefox in the text colour;
  both are centred where the select's chevron is. A type the browser has no
  field for (month and week in Firefox and desktop Safari) becomes a typed
  ISO field with a placeholder and a pattern. The inner field gets the
  `locale` attribute or the nearest `lang`, and `locale` reports it; the
  browser still draws the field in its own language and format (no browser
  reads `lang`), documented on the demo. Form-associated: ISO `value`,
  `min`, `max`, `step`, `required`, validity mirrored from the native field,
  reset, state restore, disabled fieldset; `showPicker()`; events `input`
  and `change`. Settings `--kakao-date-input-*`, construction page and demo.
  The components page replaces its "Date & time picker" placeholder; the
  style guide audits it; the kitchen sink asks when to pause the membership.
  The `today` attribute adds a tag at the right of the hint row that sets the
  field to today, now, this month or this week (Intl label, `today-label`
  overrides it); it is disabled when today is outside `min`/`max`.

### Changed

- `kakao-checkbox` and `kakao-radio-group`: the box and the dot sit centred on
  the first line of their label at every size, also with a hint or a wrapped
  label (the checkbox row is top-aligned in its host, so centring the box
  adds no gap under it). Radio options are closer together (8px between
  rows, as between stacked checkboxes): `--kakao-radio-group-option-gap` is
  now 4px and `--kakao-radio-group-option-padding` 2px 8px.

- `kakao-alert`: no border or outline any more; the tone shows through the
  tinted fill and the icon. The `--kakao-alert-border-mix` setting is gone.
  Under forced colours a 1px line remains, since the tint is dropped there.

- `kakao-toast`: no outline. The region's shadow drops the overlay's 1px ring
  and keeps only the soft drop shadow, so toasts match the borderless alert.

- `kakao-toast`, `kakao-alert`: in the light and beige themes toasts stand
  apart from the page without a border: a contact shadow alongside the soft
  one, a fill from the raised colour, and a 16% tone tint (inline alerts get
  the tint too). Dark themes keep the defaults.

### Fixed

- `kakao-aside-sheet`, `kakao-dialog`: placed where page CSS gives them a
  margin (e.g. inside a card), the scrim no longer starts below the top of the
  viewport and leaves a strip over the header bar uncovered. The host resets
  its own margin.

- `kakao-toast`: the region resets its own margin, so page spacing rules
  can't shift it (as dialog and aside sheet do). The style guide records this
  as a rule for every component fixed to the viewport.

- `kakao-date-input`: the today tag uses the hint's text size, and when it is
  disabled screen readers announce why (`aria-describedby`), not only the
  hover title.

### Site only

- The component count on the landing page (hero fact and lede) is written by
  `tools/count-components.js` from the components folder, run by a pre-commit
  hook in `.githooks/`; it now reads thirty-four.
- Every page's top controls live in a `kakao-header-bar` instead of fixed
  corners: theme menu and settings gear (landing page, components), the theme
  switch (style guide, kitchen sink, main variables, changelog, every demo and
  construction page). On the components page and the kitchen sink the side
  menu's hamburger sits at the bar's left. Anchor jumps stop below the bar.
- Components page: an Alert section replaces the "Toast / alert" placeholder;
  a Toast placeholder stays. The kitchen sink shows a success alert after
  saving; the style guide lists the warning role and audits the alert.
- Components page: a Toast section replaces the Toast placeholder. The kitchen
  sink confirms a save with a success toast instead of the inline alert; the
  style guide audits the toast.

## [0.2.2] - 2026-11-09

**Upgrade:** none.

### Changed

- `kakao-button` menus stay on screen sideways: a menu that would run off the
  right edge opens from the button's right edge instead, and one too wide for
  either edge is shifted in.

### Site only

- Settings are a dialog instead of a page: the gear (landing page and
  component list) and any link to `#settings` open it
  (`shared/settings-dialog.js`). It previews the seven themes, like the style
  guide, and links to the construction pages. `settings.html` is gone.
- Landing page and component list: a theme menu in the corner instead of the
  theme switch.
- Landing page wall: a file upload (Subtitles), a chip list with a count
  badge (Library), and async Playback switches whose demo starts on load and
  holds while a menu is open. The Plan card moved to the bottom row, a blank
  card runs into the fade, and the "Open the component list" link is gone.
- Headings: a `<u>` is drawn as a highlighter stroke in the main colour (a
  brush-like stroke that swings back at the end), used on the landing page's
  "actually touch". Forced colours keep a plain underline.
- Landing page on phones: one call to action, and the corner tools and cards
  sit on the page's gutter; the wall's glow no longer makes the page scroll
  sideways.

## [0.2.1] - 2026-11-09

**Upgrade:** none.

### Added

- `changelog.html`: this file, read and rendered as a page (the landing page
  and the site menu link to it).
- `kakaoCloak.wait(promise)`: a page can keep itself hidden until its own
  content has loaded.

### Changed

- Inter Tight and the Font Awesome icons are served from the repo
  (`shared/fonts/`, `shared/vendor/fontawesome/`): no font CDN, works offline.
- The kitchen sink's header matches the other pages: the menu button top left
  and a breadcrumb; the made-up app's own breadcrumb sits in the settings card.
- Page breadcrumbs call the house "Home"; the colour picker is "Color picker".
- The published site is minified on deploy (`tools/minify-site.mjs`): no
  comments or extra whitespace, about 30% smaller. The repo stays readable.
- Dialogs: with more than one footer button, the main button always sits in
  the corner (first when the buttons sit left). The styleguide says so, and
  the left-aligned demo follows it.

### Fixed

- Animated number: no error when the page loads with a value already set
  (it updated before it was built), and no roll from 0 on load.
- The changelog page was missing from the published site.

## [0.2.0] - 2026-11-09

**Upgrade:** none.

### Added

- Breadcrumb component: title/url pairs or objects, a house icon (or start
  text from a constant) first, the current page last, cancelable
  `breadcrumb-navigate` for single-page apps.
- Demo pages and the component list start with a breadcrumb back to the list.
- `shared/page-cloak.js`: pages appear once their components and fonts are
  ready, instead of flickering in on reload.
- The landing page shows the version and links to this changelog.

### Changed

- The site menu's open button sits fixed in the top-left corner, so every
  page's header lines up; it hides while the menu is open.

### Fixed

- The aside menu no longer flashes its raw links before it has loaded.
- The landing page's component count (24, not 20).

## [0.1.0] - 2026-11-09

**Upgrade:** none.

The first tagged version: everything built so far.

### Components

Vanilla web components, no dependencies and no build step. Each one has a
demo page and a construction page.

- **Actions:** button (variants, sizes, toggle, segment, menu form, async
  run), theme switch.
- **Choice:** switch group, step switch, checkbox, radio group, tabs.
- **Input:** text input, textarea, number input, slider, colour picker, multi
  dropdown (date with unknown parts), file upload.
- **Display:** card (footer-button glow, height glide), animated number, list,
  popover, badge, chip, chip list.
- **Overlay and layout:** dialog (modal, footer layouts, corners that follow
  the footer buttons), aside menu.

### Design system

- Main variables in `shared/tokens.css`: colour roles (including success),
  spacing, radius, font, motion duration, standard and spring easing.
- Seven themes in `shared/themes.css` (light, beige, umber, dark, amoled,
  catppuccin, forest), all checked for WCAG AA by `node tools/check-themes.js`.
- Trigger API (`shared/component-api.js`) for components that react to each
  other without knowing each other.
- `styleguide.html`: the rules, a component audit and the proposed scales.

### Tooling and pages

- Construction pages with live preview and settings, saved into each
  component's settings block by `node tools/construct-server.js`.
- `components.html` (the component list), `kitchen-sink.html` (every
  component in one realistic form), `tokens.html` (main variables) and
  `index.html` (the hero page).
- Specs and change history in `openspec/`.

[Unreleased]: https://github.com/georgno/kakao-components/compare/v0.17.0...HEAD
[0.17.0]: https://github.com/georgno/kakao-components/compare/v0.16.0...v0.17.0
[0.16.0]: https://github.com/georgno/kakao-components/compare/v0.15.0...v0.16.0
[0.15.0]: https://github.com/georgno/kakao-components/compare/v0.14.0...v0.15.0
[0.14.0]: https://github.com/georgno/kakao-components/compare/v0.13.1...v0.14.0
[0.13.1]: https://github.com/georgno/kakao-components/compare/v0.13.0...v0.13.1
[0.13.0]: https://github.com/georgno/kakao-components/compare/v0.12.0...v0.13.0
[0.12.0]: https://github.com/georgno/kakao-components/compare/v0.11.0...v0.12.0
[0.11.0]: https://github.com/georgno/kakao-components/compare/v0.10.0...v0.11.0
[0.10.0]: https://github.com/georgno/kakao-components/compare/v0.9.0...v0.10.0
[0.9.0]: https://github.com/georgno/kakao-components/compare/v0.8.0...v0.9.0
[0.8.0]: https://github.com/georgno/kakao-components/compare/v0.5.0...v0.8.0
[0.5.0]: https://github.com/georgno/kakao-components/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/georgno/kakao-components/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/georgno/kakao-components/compare/v0.2.2...v0.3.0
[0.2.2]: https://github.com/georgno/kakao-components/compare/v0.2.1...v0.2.2
[0.2.1]: https://github.com/georgno/kakao-components/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/georgno/kakao-components/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/georgno/kakao-components/releases/tag/v0.1.0
