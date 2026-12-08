## MODIFIED Requirements

### Requirement: Daylight phases
The switch SHALL derive one of four phases from the sun's elevation h at the current time and place: day (h ≥ +6°), golden (−0.833° ≤ h < +6°), twilight (−6° ≤ h < −0.833°), night (h < −6°). The phases SHALL be the discrete label of the state (icon, menu, `phase-change`). By default they SHALL map to the themes light, beige, umber and dark, the anchors of the blend; a JSON object in `phases` SHALL override any of those mappings.

#### Scenario: Golden hour
- **WHEN** the sun stands 3° above the horizon and auto mode is on
- **THEN** the phase is golden, the icon shows the golden hour, and the page's colours lie between the beige and the light theme

#### Scenario: Remapped night
- **WHEN** the page writes `phases='{"night":"amoled"}'` and the sun is 15° below the horizon
- **THEN** the page shows the AMOLED theme's colours with `data-kakao-theme="amoled"`, and the other phases keep their default themes

### Requirement: Auto and manual mode
In auto mode the switch SHALL paint the page with the daylight colours of the current sun elevation, recomputed about once a minute while the page is visible and whenever it becomes visible again, writing nothing when the colours did not change. The mode SHALL be remembered in localStorage (beside `storage-key`); the `auto` attribute only sets the mode for a visitor without a stored choice. A theme chosen by the visitor anywhere else on the page SHALL turn auto mode off.

#### Scenario: Evening
- **WHEN** auto mode is on and the sun sinks from +8° to +4° while the page is open
- **THEN** the page's colours move a small step towards beige every minute, without a ripple or a fade, and `phase-change` reports `{ phase: "golden", previous: "day" }` when it passes +6°

#### Scenario: Picked elsewhere
- **WHEN** auto mode is on and the visitor picks dark on a theme switch elsewhere on the page
- **THEN** auto mode turns off, the inline daylight colours are gone, and the daylight switch shows the dark theme

### Requirement: Events
The switch SHALL fire, bubbling and composed: `phase-change` `{ phase, previous, theme, source }` when the phase changes, `auto-change` `{ auto, previous, source }` when the mode changes, `location-change` `{ latitude, longitude, source, previous }` when the location in use changes. The page-level `theme-change` SHALL carry `source: "daylight"` for anchor themes the switch sets in auto mode.

#### Scenario: Location shared
- **WHEN** the visitor shares a location
- **THEN** `location-change` reports the rounded coordinates with `source: "geolocation"` and `previous` the source used before

## ADDED Requirements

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
