# button Specification

## Purpose
`<kakao-button>` is a light-DOM button with variants, sizes, icons, a toggle mode and an async loading state; it is the button used by every demo and by other components.

## Requirements

### Requirement: Variants, sizes and icons
The button SHALL render an inner native `<button>` (or an `<a>` for a plain link, see Links and actions) styled by `button.css`, with `variant` primary (default), secondary, ghost or danger, `size` sm, md (default) or lg, and an optional icon placed by `icon-position` left, right or only. The icon SHALL come from a child element with `slot="icon"` (an inline SVG, an image or an icon-font element), or from the `icon` attribute, an optional shortcut whose classes are put on an `<i>` and which needs an icon font loaded on the page. A slotted icon SHALL take precedence over the `icon` attribute.

#### Scenario: Icon-only button
- **WHEN** `icon-position="only"` is set with an `aria-label`
- **THEN** only the icon is shown and the accessible name comes from `aria-label`

#### Scenario: Slotted SVG icon
- **WHEN** a `<kakao-button label="Save">` contains `<svg slot="icon">` and no icon font is loaded
- **THEN** the SVG is shown before the label, and moves after it when `icon-position="right"` is set

#### Scenario: Slotted icon survives updates
- **WHEN** the label, `icon-position` or `disabled` of a button with a slotted icon changes
- **THEN** the same icon element is still shown once, in the new position

### Requirement: Native form and data attributes
The button SHALL pass `type` (button, submit or reset), `name`, `value`, `form` and `disabled` to the inner button and SHALL mirror `data-*` attributes from the host onto it, so form submission and page-script conventions such as `data-confirm` and `data-method` (read by yii.js or rails-ujs) keep working. The button SHALL NOT act on `data-confirm` / `data-method` itself.

#### Scenario: Submit button
- **WHEN** a `<kakao-button type="submit" form="f">` is clicked
- **THEN** form `f` is submitted

#### Scenario: Reset button
- **WHEN** a `<kakao-button type="reset">` inside a form is clicked
- **THEN** the form is reset

#### Scenario: Data attributes
- **WHEN** the host has `data-method="post"`
- **THEN** the inner button carries `data-method="post"`

### Requirement: Action event
The button SHALL dispatch a bubbling, cancelable `kakao-button-action` event on click, except while disabled or loading, before a confirm was answered yes, or for a link opened in a new tab or window. Cancelling it SHALL stop the navigation, the send or the submit.

#### Scenario: Click while loading
- **WHEN** the button is clicked during `run()`
- **THEN** no `kakao-button-action` event is fired

### Requirement: Toggle mode
With `toggle` the button SHALL flip its `pressed` attribute on click and expose it as `aria-pressed`. Buttons inside a `.kakao-button-segment` container SHALL look like a segmented control without box shadows, and an icon on a pressed dark segment SHALL change to a contrasting colour on hover with a transition.

#### Scenario: Toggling
- **WHEN** a toggle button is clicked
- **THEN** `pressed` is added or removed and `aria-pressed` follows

### Requirement: Async loading state
`run(promiseOrFactory, { successHold })` SHALL show a loading animation until the promise settles, then a success or failure state, and return to idle. The button's width SHALL stay fixed during the whole sequence so neighbouring elements do not move.

#### Scenario: Neighbour stays in place
- **WHEN** one of two buttons in a row runs its loading animation
- **THEN** the other button does not move

#### Scenario: Rejected promise
- **WHEN** the promise passed to `run()` rejects
- **THEN** the failure state is shown before the button returns to idle

### Requirement: Menu form
With `list-data` (`[{ value, label?, disabled? }]`), any button variant and size SHALL become a menu button: a trailing chevron, `aria-haspopup="menu"` and `aria-expanded`, and a menu of `menuitemradio` items below the button (above it when there is no room). `selected` SHALL mark the checked item and SHALL update on pick. With `show-selected`, the button SHALL show the selected item's label, and its accessible name SHALL be "<label>: <item>". Picking SHALL fire `kakao-button-select` `{ value, label, previous, x, y }`. Opening and closing SHALL fire `kakao-button-menu` `{ open }`. A menu button SHALL NOT fire `kakao-button-action`.

#### Scenario: Picking with the keyboard
- **WHEN** the user focuses a menu button, presses Down, moves with the arrow keys and presses Enter
- **THEN** the menu opens on the checked item, disabled items are skipped, the picked item becomes `selected`, the menu closes and focus returns to the button

#### Scenario: Closing
- **WHEN** the menu is open and the user presses Escape, presses Tab or clicks outside
- **THEN** the menu closes (Escape returns focus to the button)

### Requirement: Optional chevron
A dropdown button SHALL show a chevron unless it has `no-chevron`. An icon-only dropdown SHALL stay a circle with `no-chevron` and SHALL become a pill that shows the chevron without it.

#### Scenario: Actions menu
- **WHEN** an icon-only ghost button with a ⋯ icon has `list-data` and `no-chevron`
- **THEN** it is a round icon button that opens its menu

### Requirement: Settling shadow in segments
In a `.kakao-button-segment`, a pressed item SHALL have no shadow at rest. When an item becomes pressed, its shadow SHALL fade in and out once. With reduced motion there SHALL be no shadow.

#### Scenario: Pressing a segment item
- **WHEN** the user presses another item of a segmented toggle
- **THEN** that item's shadow appears briefly and is gone once it has settled

### Requirement: Self-drawn success check
The success state of `run()` SHALL show a check mark drawn by the button itself, so it is visible without any icon font on the page.

#### Scenario: Success without Font Awesome
- **WHEN** `run()` resolves on a page that loads no icon font
- **THEN** a check mark is visible over the button until it returns to idle

### Requirement: Icon-only name as tooltip
An icon-only button SHALL show its name (its `aria-label`, else its `label`) as a hover tooltip through `title` on the inner `<button>`. An own `title` on the host SHALL win; `title=""` SHALL turn the tooltip off. When `kakao-tooltip` is defined, or becomes defined later, the tooltip text of every button that has one (an own `title` on any button, labelled or not, or the icon-only default) SHALL go to `data-tooltip` on the inner `<button>` instead of `title`, so the themed tooltip shows it; an author `data-tooltip` on the host SHALL win over both.

#### Scenario: Without the tooltip script
- **WHEN** a page loads an icon-only `<kakao-button aria-label="Delete">` but not the tooltip script
- **THEN** the inner button has `title="Delete"`

#### Scenario: With the tooltip script
- **WHEN** the same page also loads the tooltip script, before or after the button
- **THEN** the inner button has `data-tooltip="Delete"` and no `title`

#### Scenario: Labelled button with a title
- **WHEN** a page loads the tooltip script and `<kakao-button label="Save" title="Save draft (not published)">`
- **THEN** the inner button has `data-tooltip="Save draft (not published)"` and no `title`

#### Scenario: Turned off
- **WHEN** the button has `title=""`
- **THEN** the inner button has neither `title` nor `data-tooltip`

### Requirement: Links and actions
With `href`, the inner element SHALL be an `<a href>` (with `target`, `rel` and `download` passed on) when the button only navigates: no `method` other than get, no `confirm`, no `data-method` other than get, no `data-confirm`, `type` not submit or reset, and no menu. Otherwise it SHALL be a `<button>`, so an action cannot be opened in a new tab. It SHALL switch when these attributes change. A disabled link SHALL have no `href` and SHALL carry `aria-disabled="true"`. `confirm` SHALL ask its question (in a `kakao-dialog` when defined, else with the browser's `confirm()`) before the click does anything. `method` other than get SHALL send a hidden form to `href` (POST; put, patch and delete with a `_method` field), with the CSRF token of `<meta name="csrf-param">` / `<meta name="csrf-token">` when present. With `data-method` or `data-confirm` and neither `method` nor `confirm`, the click SHALL be left to the page's script.

#### Scenario: Middle-click on a link
- **WHEN** `<kakao-button href="/docs" label="Docs">` is middle-clicked
- **THEN** the browser opens `/docs` in a new tab

#### Scenario: Delete action
- **WHEN** `<kakao-button href="/items/4" method="delete" confirm="Delete it?">` is clicked and the question is answered yes
- **THEN** a POST to `/items/4` with `_method=delete` is sent, and a middle-click on it opens nothing

### Requirement: Progress on the button
`progress` (0 to 1) SHALL draw a border just outside the button along its outline (a ring around an icon-only button), `--kakao-ring-width` wide, starting at the top centre and running clockwise (counter-clockwise in right-to-left text), with round caps and nothing drawn at 0; nothing SHALL be drawn behind the label. The border SHALL fade in when progress starts and out when it ends; a value that jumps SHALL be eased to, a value driven every frame (countdown, hold) drawn as it comes, also under reduced motion. The value SHALL be announced as a percentage through `aria-describedby`. `run(factory)` SHALL call a function factory with `report(fraction)`: the first report SHALL swap the spinner for the label and the border. On success the border SHALL run to the end and fade, then a check SHALL show; on failure a cross SHALL show (with a short shake unless motion is reduced); either holds `successHold` before the label returns.

#### Scenario: Upload at 40%
- **WHEN** `<kakao-button label="Uploading" progress="0.4">` renders
- **THEN** the border runs 40% of the way round from the top centre and the description reads "40%"

### Requirement: Countdown
`countdown(seconds, { label })` SHALL turn the button off and show the label with the remaining time (default `{label} ({time})`, or the `countdown-label` attribute) until the time runs out, then turn it back on and fire `countdown-end`; it SHALL resolve true then, or false when `cancelCountdown()` stops it. The `countdown` attribute SHALL start one when set and SHALL be removed when it ends or is cancelled. The label's digits SHALL be tabular, and the width change when the countdown starts and ends SHALL glide (unless motion is reduced).

#### Scenario: Resend code
- **WHEN** `<kakao-button label="Resend code" countdown="30">` renders
- **THEN** it reads "Resend code (0:30)", cannot be clicked, and after 30 seconds reads "Resend code" and can be clicked again

### Requirement: Hold to confirm
With `hold` (seconds, default 1), a click SHALL do nothing until the button has been held down (pointer, Space or Enter) for that long; the border SHALL run round while it is held and ease back when it is let go early. The action SHALL then run once. The button SHALL be described as "Press and hold to confirm" (`KakaoButton.texts.hold`), and `hold` SHALL keep the inner element a `<button>`.

#### Scenario: Let go early
- **WHEN** a `hold="1.5"` button is pressed for half a second
- **THEN** nothing happens and the border drains

### Requirement: Shared press
The squash and bounce SHALL read `--kakao-press-scale`, `--kakao-press-duration`, `--kakao-release-duration`, `--kakao-ease-press` and `--kakao-ease-release`, the same tokens every pressable component reads.

#### Scenario: Softer press in a theme
- **WHEN** a page sets `--kakao-press-scale: .97`
- **THEN** kakao-button, the copy button and the audio player's play button all squash to 0.97
