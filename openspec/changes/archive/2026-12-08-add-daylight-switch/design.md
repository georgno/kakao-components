# Design

## Context

`<kakao-theme-switch>` already owns everything about applying a theme: `data-kakao-theme` and `data-bs-theme` on `<html>`, the ripple and the colour fade, localStorage (`kakao-theme`), other windows (BroadcastChannel) and the `theme-change` event and trigger. `<kakao-menu>` already implements the WAI-ARIA menu pattern with groups, checkbox and radio items, placement in the top layer, and a trigger found by id in its own root node (so it works inside another component's shadow root). The daylight switch adds the sun and the mode, and nothing else.

## Goals / Non-Goals

Goals: a theme that follows the light outside with no network call; a manual override in the same control; reuse of the theme switch's apply path and the menu.

Non-goals: weather, moon phase, city search, a large time-zone → city table, seasonal colour themes.

## Decisions

### Phases and bounds
Elevation h of the sun's centre, without refraction:
- day: h ≥ +6°
- golden: −0.833° ≤ h < +6° (the photographers' golden hour; −0.833° is the standard sunrise / sunset altitude: refraction plus the sun's radius, so the switch from golden to twilight happens at the published sunset)
- twilight: −6° ≤ h < −0.833° (civil twilight)
- night: h < −6°

Default themes: day → light, golden → beige, twilight → umber, night → dark. `phases` is a JSON object (it is a map, not a list, so it is not `list-data`), merged over the defaults; unknown keys are ignored.

### Sun math
NOAA solar position (the NOAA spreadsheet formulas: mean longitude, anomaly, equation of centre, obliquity, declination, equation of time, hour angle). `elevation(date, lat, lon)` is the one primitive. Events are found by scanning the elevation in 10-minute steps and bisecting each crossing of an altitude to a second; this handles polar day / night (no crossing → null) and needs no special cases. `sunTimes(date, lat, lon)` returns, for the local calendar day of `date`, `{ dawn, sunrise, goldenEnd, goldenStart, sunset, dusk, noon, polar }` (Dates or null; polar "day" / "night" / null when the sun never crosses the horizon). `phaseAt(date, lat, lon)` returns `{ phase, elevation, next }` where next is the next phase boundary within 48 h (or null). The block lives between `@sun:start` / `@sun:end` markers in daylight-switch.js, free of DOM, so `tools/tests/daylight-switch.test.js` evaluates it in node without a browser.

### Location
Priority: stored geolocation (the visitor's own act) > `latitude` / `longitude` attributes (the page's default) > time-zone estimate. The estimate: longitude = −(standard offset in minutes) / 4, the standard offset being the larger of January's and July's `getTimezoneOffset()`; latitude from the IANA zone's first segment (Europe 50, Asia 30, Africa 5, Australia −30, Pacific −15, Atlantic 35, Indian −10, Antarctica −75, Arctic 78, America 40), with a short list of southern American zones at −25. Crude (an hour off in western Europe, where clocks run ahead of the sun) and documented; the menu shows "Location: estimated from your time zone" so the visitor knows to share it. Geolocation: `getCurrentPosition` with `enableHighAccuracy: false`, `maximumAge` 1 h, `timeout` 15 s; coordinates rounded to 0.1° (about 11 km), stored as JSON under `<storage-key>-location`.

### Mode and storage
The mode is stored as "auto" / "manual" under `<storage-key>-daylight`; with `storage-key=""` nothing is stored. The `auto` attribute (default on; `false` / `off` / `0` / `no` start in manual mode) is only the default. Themes applied in auto mode go through `KakaoThemeSwitch.setTheme(theme, { source: "daylight", storageKey })`, so the theme is also remembered under the theme key and the next page paints in the last auto theme before the switch has run (no flash); the switch then corrects it without animation if the phase moved on. A `theme-change` on document with a source other than "daylight" and "storage" turns auto off (stored). The storage event keeps tabs in step on the mode and location keys.

### Timer
One `setTimeout` to the next boundary (+ 1 s), capped at 6 h (sleeping laptops, DST), plus a re-check on `visibilitychange` (visible) and `pageshow`. Timer-driven changes use the theme switch's fade (no snapshot ripple out of nowhere); a user action uses the ripple from the button; the first sync after load is instant.

### The ring
Main button ring: [auto, T1 … Tn]. From auto the next is T1, from Tn back to auto. This is the familiar "system → light → dark" toggle, with daylight in the place of system; one button covers both "toggle auto ↔ manual" and "cycle themes". Its name says what a click does ("Switch to beige theme", "Follow daylight"); its `title` says the same.

### Icons
Inline SVG, no icon font: day (sun), golden (half sun on a horizon), twilight (sun just under the horizon line), night (moon). A manual theme takes the icon of the phase it is mapped to, else night for a dark scheme and day for a light one; `list-data` entries can name one (`icon`: day · golden · twilight · night). Auto mode adds a small "A" badge at the icon's corner. Icons cross-fade (opacity, short scale), none under reduced motion.

### Menu
A `<kakao-menu for="more">` inside the shadow root, items set through its `items` property right before it opens (never while open: setting items re-renders and would close it). Groups: phase heading ("Golden hour · sunrise 07:42, sunset 16:01"), the Auto checkbox; "Theme" radio items; location heading ("Location: estimated from your time zone" / "your device" / "set by the page" / the error), "Use my location", "Forget my location". `menu-select` / `menu-open` / `menu-close` are stopped at the menu so the page only sees this component's own events. Texts live in `KakaoDaylightSwitch.texts` (like `KakaoMenu.texts`), times format with `Intl.DateTimeFormat` in the page's `lang`.

### Look
Same pill as the theme switch: one subtle-filled pill holding the two buttons, each with its own hover fill, a 1px divider between them, the chevron narrower (`--kakao-daylight-switch-chevron-width`, 28px). Settings mirror the theme switch's names with the `--kakao-daylight-switch-` prefix.

### No new enumerated attribute
`auto` is boolean-ish (like step-switch's `thumb-drag`), so VALUES needs no entry unless the manifest reports values.

## Risks / Trade-offs

- The time-zone estimate can be off by an hour or more (Spain, western China); mitigated by the visible location line and the attributes.
- Turning auto off when another control changes the theme depends on the `source` of `theme-change`; a page script that calls `KakaoThemeSwitch.setTheme()` with no source counts as a choice ("api") and also turns auto off, which is intended.
- Two dependencies (theme-switch, menu): the loader handles them; single-file pages must load both first.
