## Purpose

`<kakao-daylight-switch>` is a split-button theme control that follows the local daylight: it picks the page's theme from the sun's elevation at the visitor's place, computed locally, and lets the visitor take over by hand.

## ADDED Requirements

### Requirement: Daylight phases
The switch SHALL derive one of four phases from the sun's elevation h at the current time and place: day (h ≥ +6°), golden (−0.833° ≤ h < +6°), twilight (−6° ≤ h < −0.833°), night (h < −6°). By default the phases SHALL map to the themes light, beige, umber and dark; a JSON object in `phases` SHALL override any of those mappings.

#### Scenario: Golden hour
- **WHEN** the sun stands 3° above the horizon and auto mode is on
- **THEN** the phase is golden and the page has `data-kakao-theme="beige"`

#### Scenario: Remapped night
- **WHEN** the page writes `phases='{"night":"amoled"}'` and it is night
- **THEN** the page has `data-kakao-theme="amoled"`, and the other phases keep their default themes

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
In auto mode the switch SHALL apply the phase's theme and change it when the phase changes, checked at the next phase boundary and whenever the page becomes visible again, without polling more than every few hours. The mode SHALL be remembered in localStorage (beside `storage-key`); the `auto` attribute only sets the mode for a visitor without a stored choice. A theme chosen by the visitor anywhere else on the page SHALL turn auto mode off.

#### Scenario: Evening
- **WHEN** auto mode is on and the sun drops below +6° while the page is open
- **THEN** the page cross-fades to beige at that moment and `phase-change` reports `{ phase: "golden", previous: "day" }`

#### Scenario: Picked elsewhere
- **WHEN** auto mode is on and the visitor picks dark on a theme switch elsewhere on the page
- **THEN** auto mode turns off and the daylight switch shows the dark theme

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
The switch SHALL fire, bubbling and composed: `phase-change` `{ phase, previous, theme, source }` when the phase changes, `auto-change` `{ auto, previous, source }` when the mode changes, `location-change` `{ latitude, longitude, source, previous }` when the location in use changes. The page-level `theme-change` SHALL carry `source: "daylight"` for themes the switch applies in auto mode.

#### Scenario: Location shared
- **WHEN** the visitor shares a location
- **THEN** `location-change` reports the rounded coordinates with `source: "geolocation"` and `previous` the source used before
