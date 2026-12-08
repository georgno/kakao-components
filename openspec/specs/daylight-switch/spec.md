# daylight-switch Specification

## Purpose
`<kakao-daylight-switch>` is a split-button theme control that follows the local daylight: it paints the page's colours from the sun's elevation at the visitor's place, computed locally, and lets the visitor take over by hand.

## Requirements

### Requirement: Daylight phases
The switch SHALL derive one of four phases from the sun's elevation h at the current time and place: day (h ≥ +6°), golden (−0.833° ≤ h < +6°), twilight (−6° ≤ h < −0.833°), night (h < −6°). The phases SHALL be the discrete label of the state (icon, menu, `phase-change`). By default they SHALL map to the themes light, beige, umber and dark, the anchors of the blend; a JSON object in `phases` SHALL override any of those mappings.

#### Scenario: Golden hour
- **WHEN** the sun stands 3° above the horizon and auto mode is on
- **THEN** the phase is golden, the icon shows the golden hour, and the page's colours lie between the beige and the light theme

#### Scenario: Remapped night
- **WHEN** the page writes `phases='{"night":"amoled"}'` and the sun is 15° below the horizon
- **THEN** the page shows the AMOLED theme's colours with `data-kakao-theme="amoled"`, and the other phases keep their default themes

### Requirement: Local sun computation
Sun position, sunrise and sunset SHALL be computed in the browser without any network request. Sunrise and sunset SHALL match published times within 3 minutes for latitudes up to 60°. Where the sun does not rise or set on a day, the times SHALL be null and the phase SHALL follow the elevation (polar day stays day or golden, polar night stays night or twilight).

#### Scenario: Known place
- **WHEN** `KakaoDaylightSwitch.sunTimes(new Date("2024-06-21T12:00:00Z"), 51.4779, 0)` is called (Greenwich)
- **THEN** sunrise is 03:43 UTC and sunset 20:21 UTC, each within 3 minutes

#### Scenario: Polar night
- **WHEN** sun times are asked for Tromsø on 21 December
- **THEN** sunrise and sunset are null and the result says the sun stays down

### Requirement: Location
The switch SHALL use, in this order: coordinates the visitor shared through the menu, the `latitude` and `longitude` attributes, else an estimate from the time zone (longitude from the standard UTC offset, latitude from the time zone's region). It SHALL report which one it uses as the location source: geolocation, attribute or timezone.

#### Scenario: No permission asked
- **WHEN** a page in time zone Europe/Berlin shows the switch without coordinates
- **THEN** the switch computes the phase for about 15° east and a mid-European latitude, and never asks for the location by itself

### Requirement: Use my location
"Use my location" SHALL request the position from the browser once; on success it SHALL store the coordinates rounded to one decimal in localStorage and use them. On denial, unavailability, timeout or a missing API it SHALL keep the previous location and show the reason as visible text in the menu and in a polite live region. "Forget my location" SHALL remove the stored coordinates.

#### Scenario: Permission denied
- **WHEN** the visitor picks "Use my location" and denies the permission
- **THEN** the menu says the location was not shared and the time zone is used, and a screen reader hears the same

#### Scenario: Forget
- **WHEN** the visitor picks "Forget my location"
- **THEN** the stored coordinates are gone and the switch falls back to the attributes or the time zone

### Requirement: Auto and manual mode
In auto mode the switch SHALL paint the page with the daylight colours of the current sun elevation, recomputed about once a minute while the page is visible and whenever it becomes visible again, writing nothing when the colours did not change. The mode SHALL be remembered in localStorage (beside `storage-key`); the `auto` attribute only sets the mode for a visitor without a stored choice. A theme chosen by the visitor anywhere else on the page SHALL turn auto mode off.

#### Scenario: Evening
- **WHEN** auto mode is on and the sun sinks from +8° to +4° while the page is open
- **THEN** the page's colours move a small step towards beige every minute, without a ripple or a fade, and `phase-change` reports `{ phase: "golden", previous: "day" }` when it passes +6°

#### Scenario: Picked elsewhere
- **WHEN** auto mode is on and the visitor picks dark on a theme switch elsewhere on the page
- **THEN** auto mode turns off, the inline daylight colours are gone, and the daylight switch shows the dark theme

### Requirement: Split button
The main button SHALL cycle a ring of steps: auto, then each theme in `list-data` order (default: the phase themes), back to auto. Its icon SHALL show the phase in auto mode, marked as automatic, and the theme otherwise. A separate chevron button SHALL open the menu.

#### Scenario: Leaving auto
- **WHEN** auto mode is on and the visitor clicks the main button
- **THEN** the first theme of the ring is applied with the theme switch's ripple, auto mode is off, and `auto-change` reports `{ auto: false, previous: true, source: "user" }`

#### Scenario: Back to auto
- **WHEN** the last theme of the ring is shown and the visitor clicks the main button
- **THEN** auto mode is on and the phase's theme is applied

### Requirement: Daylight menu
The menu SHALL show the current phase with today's sunrise and sunset in the visitor's time format (or that the sun does not rise or set today), an "Auto (follow daylight)" checkbox item, the themes as radio items with the manual theme checked, and the location source with "Use my location" and, when coordinates are stored, "Forget my location". Picking a theme SHALL turn auto mode off.

#### Scenario: Pick a theme
- **WHEN** the visitor opens the menu and picks Umber
- **THEN** the page turns umber, auto mode is off, and the menu closes with focus back on the chevron

### Requirement: Accessible split button
Both buttons SHALL be native buttons in a group named by `label` (default "Theme"). The main button SHALL be named after its action ("Switch to dark theme", "Follow daylight"); the chevron SHALL carry `aria-haspopup="menu"` and `aria-expanded`, open the menu on Enter, Space, ArrowDown and ArrowUp, and get focus back on Escape. Both SHALL show the 2px focus ring, and `disabled` SHALL block them. With reduced motion the theme and the icon SHALL change at once.

#### Scenario: Keyboard
- **WHEN** a keyboard user focuses the chevron and presses ArrowDown
- **THEN** the menu opens on its first item, and Escape closes it and returns focus to the chevron

### Requirement: Events
The switch SHALL fire, bubbling and composed: `phase-change` `{ phase, previous, theme, source }` when the phase changes, `auto-change` `{ auto, previous, source }` when the mode changes, `location-change` `{ latitude, longitude, source, previous }` when the location in use changes. The page-level `theme-change` SHALL carry `source: "daylight"` for anchor themes the switch sets in auto mode.

#### Scenario: Location shared
- **WHEN** the visitor shares a location
- **THEN** `location-change` reports the rounded coordinates with `source: "geolocation"` and `previous` the source used before

### Requirement: Continuous daylight colours
In auto mode with blending on, every `--kakao-color-*` role SHALL be blended in OKLab between the anchor themes placed at night ≤ −12°, twilight −4°, golden +2° and day ≥ +10° of sun elevation, and written as inline custom properties on `<html>`. Anchor colours SHALL be read from the page's theme CSS at run time. `data-kakao-theme`, `data-bs-theme` and `color-scheme` SHALL name the nearest anchor on the current light or dark side.

#### Scenario: Between golden hour and day
- **WHEN** the sun stands at +6°
- **THEN** `--kakao-color-page` on `<html>` lies between beige's and light's page colour, and `data-kakao-theme` is beige or light

#### Scenario: Edited theme
- **WHEN** a page overrides the beige theme's colours in its own CSS
- **THEN** the blend around the golden hour uses the page's beige colours

### Requirement: Contrast at every moment
For every sun elevation, each foreground / background pair that `tools/check-themes.js` checks SHALL meet its contrast target in the painted colours. Foregrounds SHALL follow the light or dark side and SHALL be adjusted only in lightness, as little as needed.

#### Scenario: Dusk
- **WHEN** the sun is at −1.5°, between the golden and the twilight anchor
- **THEN** text, muted text, borders, focus and button labels all pass their targets against the painted surfaces

### Requirement: Cleaning up
Turning auto mode off, picking a theme, or removing the last switch in auto mode SHALL remove the inline daylight colours and `color-scheme` from `<html>`, leaving only the chosen theme. Leaving auto mode by a click SHALL reveal the new theme with the theme switch's ripple.

#### Scenario: Leaving auto by click
- **WHEN** auto mode paints a blend and the visitor clicks the main button
- **THEN** the first theme ripples in and no `--kakao-color-*` property is left inline on `<html>`

### Requirement: Snapping on request
`blend="off"` (also `false`, `0`, `no`) SHALL keep the auto mode of four themes: the phase's theme applied as a whole, with a fade at phase boundaries.

#### Scenario: Old behaviour
- **WHEN** a page writes `<kakao-daylight-switch blend="off">` and the sun passes +6° downwards
- **THEN** the page cross-fades from light to beige and no inline colours are written

### Requirement: Pure blend function
`KakaoDaylightSwitch.colorsAt(elevation, anchors)` SHALL return the role → colour map (and the side and nearest anchor) for an elevation and anchor colour maps, without touching the DOM, so tools and tests can check it.

#### Scenario: Test across a day
- **WHEN** a test calls `colorsAt()` for every 0.25° from −90° to +90° with the anchors read from `tokens.css` and `themes.css`
- **THEN** every pair of `tools/check-themes.js` passes in every result
