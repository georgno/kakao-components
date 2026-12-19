# Proposal

## Why

The theme switch only changes the theme when someone clicks it. Reading pages in the evening and at night, people want the page to follow the light outside on its own: light by day, warmer around sunrise and sunset, dark at night. The library already has the four themes for such a ladder (light, beige, umber, dark); what is missing is a control that picks among them from the sun, without a network call.

## What Changes

- New component `<kakao-daylight-switch>` (shadow DOM): a split button. The main button cycles a ring of steps, "follow daylight" (auto) and then each theme, like `<kakao-theme-switch>` cycles its themes; in auto mode its icon shows the current daylight phase. A small chevron button opens a `<kakao-menu>` with today's sunrise and sunset, the current phase, an "Auto (follow daylight)" checkbox, the themes as radio items, and "Use my location" / "Forget my location".
- Sun times are computed locally (NOAA solar position). Four phases from the sun's elevation: day (≥ +6°) → light, golden hour (−0.833° … +6°) → beige, civil twilight (−6° … −0.833°) → umber, night (< −6°) → dark. Authors remap them with a JSON `phases` attribute.
- Location, in order: coordinates the visitor shared (geolocation, rounded, remembered in localStorage), the `latitude` / `longitude` attributes, else an estimate from the time zone (longitude from the standard UTC offset, latitude from the IANA region). No network calls.
- The switch re-checks the phase at the next phase boundary (one timer, capped) and when the page becomes visible again.
- Themes are applied through `KakaoThemeSwitch.setTheme()` (ripple, fade, storage, `data-bs-theme`, other windows), so `theme-switch.js` is required; the menu is `<kakao-menu>`, also required.
- Events: `phase-change`, `auto-change`, `location-change` (each with `previous`); `theme-change` keeps coming from the theme switch module with `source: "daylight"`.
- Static, testable sun math: `KakaoDaylightSwitch.sunTimes()`, `.phaseAt()`, `.estimateLocation()`, with a node test against published sunrise / sunset times and polar edge cases.
- Added to components.html, the styleguide audit, kitchen-sink, CATALOG.md ("which one?" next to the theme switch), CHANGELOG (Unreleased, no upgrade needed), the style checker's VALUES if enumerated values are added, and the generated loader / manifest / first frame.

## Capabilities

### New Capabilities
- `daylight-switch`: `<kakao-daylight-switch>`, a split-button theme control that follows the local daylight phase, with a menu for mode, theme, sun times and location.

### Modified Capabilities
(none: the theme switch's static API is used as it is; its `theme-change` reports whatever `source` the caller passes.)

## Impact

- New files: `components/daylight-switch/{daylight-switch.js, daylight-switch.frame.html, demo.html, construction.html}`, `tools/tests/daylight-switch.test.js`.
- Generated: `custom-elements.json`, `shared/kakao.js` map, `CATALOG.md` list, `tokens.json`, `index.html` count (pre-commit hook).
- Hand-edited: `components.html`, `tools/tests/styleguide-audit.test.js` row source (styleguide), `kitchen-sink.html`, `CATALOG.md` table, `CHANGELOG.md`.
- Dependencies at runtime: `theme-switch.js` and `menu.js` (declared in FILES `requires`; the loader loads them first). Geolocation only on the visitor's request.
