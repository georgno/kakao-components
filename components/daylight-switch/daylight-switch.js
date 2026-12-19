/**
 * <kakao-daylight-switch>
 * ============================================================================
 * A theme switch that follows the daylight. In auto mode the page's colours
 * change with the sun, minute by minute: light by day, through the beige of
 * the golden hour and the umber of twilight to dark at night, from the sun's
 * position at the visitor's place, computed in the browser (no network). A
 * split button: the main button cycles "follow daylight" and the themes, like
 * <kakao-theme-switch>; the chevron beside it opens a menu with today's
 * sunrise and sunset, the mode, the themes and the location.
 * Vanilla JS, Shadow DOM.
 *
 * Themes are applied through the theme switch's page-level API
 * (KakaoThemeSwitch.setTheme): the same ripple, localStorage, data-bs-theme
 * and other-window handling as every other theme control.
 *
 * ----------------------------------------------------------------------------
 * CATALOG
 * ----------------------------------------------------------------------------
 *  for        A theme switch whose colours follow the sun through the day.
 *  not for    A plain theme toggle: kakao-theme-switch; other settings:
 *             kakao-switch-group.
 *
 * ----------------------------------------------------------------------------
 * FILES
 * ----------------------------------------------------------------------------
 *  script     daylight-switch.js
 *  css        none
 *  requires   theme-switch, menu   (load these first, in this order)
 *  enhanced   none
 *
 * ----------------------------------------------------------------------------
 * USAGE
 * ----------------------------------------------------------------------------
 *   <!-- in <head>, without defer: applies the saved theme before first paint -->
 *   <script src="theme-switch.js"><\/script>
 *   <script src="menu.js" defer><\/script>
 *   <script src="daylight-switch.js" defer><\/script>
 *
 *   <kakao-daylight-switch></kakao-daylight-switch>
 *   <kakao-daylight-switch latitude="48.2" longitude="16.4"
 *     phases='{"night":"amoled"}'></kakao-daylight-switch>
 *
 * ----------------------------------------------------------------------------
 * PHASES
 * ----------------------------------------------------------------------------
 *  From the elevation h of the sun's centre (no refraction):
 *    day        h ≥ +6°                 theme light
 *    golden     −0.833° ≤ h < +6°       theme beige   (golden hour)
 *    twilight   −6° ≤ h < −0.833°       theme umber   (civil twilight)
 *    night      h < −6°                 theme dark
 *  −0.833° is the standard sunrise / sunset altitude (refraction and the
 *  sun's radius), so golden turns into twilight at the published sunset.
 *  Where the sun neither rises nor sets (polar day or night) the phase simply
 *  follows the elevation.
 *
 * ----------------------------------------------------------------------------
 * DAYLIGHT COLOURS (auto mode, blend on)
 * ----------------------------------------------------------------------------
 *  The four phase themes are anchors on the sun's elevation: night at −12°
 *  and below, twilight at −4°, golden at +2°, day at +10° and above. In
 *  between, every --kakao-color-* role is mixed in OKLab (smoothstep between
 *  two neighbouring anchors) and written inline on <html>. The anchors'
 *  colours are read from the page's own theme CSS, so phases, edited themes
 *  and prefers-contrast: more all count; nothing is copied into this file.
 *
 *  Contrast holds at every moment: surfaces mix freely but stay on their side
 *  of mid-grey (relative luminance ≥ 0.26 on the light side, ≤ 0.12 on the
 *  dark side), foregrounds come from the anchors of that side and are moved in
 *  lightness only, as little as needed, until every pair that
 *  tools/check-themes.js checks passes. The text turns from dark to light once
 *  at dusk and back once at dawn; right around that moment muted text moves
 *  close to the text colour (the contrast target leaves no room).
 *
 *  data-kakao-theme names the nearest anchor on the current side (light or
 *  dark), so theme-specific CSS applies and the next page paints close to the
 *  blend before any script runs; data-bs-theme and color-scheme follow the
 *  side. Recomputed about once a minute while the page is visible; unchanged
 *  colours are not rewritten, and the steps are too small to animate. Turning
 *  auto off, a theme picked anywhere, or the last auto switch leaving the page
 *  removes the inline colours. blend="off" snaps between the four themes
 *  instead (a fade at each phase boundary).
 *
 * ----------------------------------------------------------------------------
 * LOCATION
 * ----------------------------------------------------------------------------
 *  In this order: coordinates the visitor shared ("Use my location" in the
 *  menu; rounded to 0.1°, remembered in localStorage), the latitude and
 *  longitude attributes, else an estimate from the time zone: longitude from
 *  the standard UTC offset (15° per hour), latitude from the time zone's
 *  region (Europe 50°, America 40°, …). The estimate can be an hour off where
 *  clocks run ahead of the sun (Spain, western China); the menu says that the
 *  location is estimated. The switch never asks for the location by itself.
 *
 * ----------------------------------------------------------------------------
 * ATTRIBUTES (all observed)
 * ----------------------------------------------------------------------------
 *  label        Accessible name of the button group and the menu. Default "Theme".
 *  list-data    JSON array of the manual themes, in cycling order (never "data"):
 *                 { value, label?, icon?: day · golden · twilight · night }
 *               Default: the themes of the four phases (light, beige, umber, dark).
 *  phases       JSON object mapping phases to themes, merged over the default:
 *                 {"day":"light","golden":"beige","twilight":"umber","night":"dark"}
 *  latitude · longitude   The page's location in degrees (north and east
 *               positive), used until the visitor shares their own.
 *  auto         Follow the daylight. Default ON; "false" / "off" / "0" / "no"
 *               starts in manual mode. Only for a visitor without a stored
 *               choice: the mode they pick is remembered.
 *  blend        Daylight colours in auto mode. Default ON; "false" / "off" /
 *               "0" / "no" snaps between the four phase themes instead.
 *  storage-key  localStorage key of the theme (shared with kakao-theme-switch).
 *               Default "kakao-theme". The mode is stored under "<key>-daylight",
 *               the shared location under "<key>-location". Empty ("") = remember
 *               nothing.
 *  show-label   Also show the phase (auto) or the theme name next to the icon.
 *  disabled     Blocks both buttons.
 *
 * ----------------------------------------------------------------------------
 * PROPERTIES
 * ----------------------------------------------------------------------------
 *  auto        Get / set the mode (true: follow daylight). Setting it applies at once.
 *  phase       The current phase: day · golden · twilight · night (read only).
 *  theme       The theme on <html> (read only; use setTheme()).
 *  themes      The normalized manual theme list (read only).
 *  phases      The phase → theme map in use (read only).
 *  location    { latitude, longitude, source: "geolocation" | "attribute" | "timezone" } (read only).
 *  sunTimes    Today's sun times at the location, as KakaoDaylightSwitch.sunTimes() (read only).
 *
 * Calls made before the element is connected are queued.
 *
 * ----------------------------------------------------------------------------
 * METHODS
 * ----------------------------------------------------------------------------
 *  setAuto(on, options?)    Turn following the daylight on or off. options:
 *                           { animate?: boolean, x?, y?, source? }.
 *  setTheme(value, options?)  Show a theme by hand (turns auto mode off). Same options.
 *  next(options?)           The main button's click: the next step of the ring
 *                           auto → theme 1 → … → last theme → auto.
 *  locate()                 Ask the browser for the location (Promise of true
 *                           when it was shared). The outcome shows in the menu
 *                           and is announced.
 *  forgetLocation()         Drop the shared location.
 *  refresh()                Re-check the phase now (it is also re-checked at the
 *                           next phase boundary and when the page is shown again).
 *  open() · close() · toggle()   The menu.
 *
 * ----------------------------------------------------------------------------
 * EVENTS (bubble, composed)
 * ----------------------------------------------------------------------------
 *  phase-change     { phase, previous, theme, source }  the daylight phase
 *                   changed (source: "timer" | "visibility" | "location" | "api").
 *                   The phase is the name of the moment; the colours in
 *                   between change continuously.
 *  auto-change      { auto, previous, source }  the mode changed (source:
 *                   "user" | "api" | "theme" (a theme picked elsewhere) | "storage").
 *  location-change  { latitude, longitude, source, previous }  the location in
 *                   use changed; previous is the source used before.
 *
 * The theme change itself is reported by the theme switch module as
 * theme-change on document, with source "daylight" for a theme this switch
 * applied in auto mode and "user" for a pick.
 *
 * ----------------------------------------------------------------------------
 * STATIC
 * ----------------------------------------------------------------------------
 * Pure sun math, no DOM, on the class: customElements.get('kakao-daylight-switch').
 *  KakaoDaylightSwitch.sunTimes(date, lat, lon, dayStart?)  Sun times of
 *                the local day of date at lat / lon (degrees, north and east positive): { dawn, sunrise, goldenEnd, goldenStart,
 *                sunset, dusk, noon, polar } (Dates or null; polar "day" / "night"
 *                when the sun neither rises nor sets). dayStart (a Date) overrides
 *                the start of that day, for another time zone than the browser's.
 *  KakaoDaylightSwitch.phaseAt(date, lat, lon)  { phase, elevation, next }:
 *                next is the next phase boundary within 48 hours, or null.
 *  KakaoDaylightSwitch.colorsAt(elevation, anchors)  The daylight colours of a
 *                sun elevation: anchors { day, golden, twilight, night }, each
 *                { colors: { role: "#rrggbb" } }. Returns { colors, side,
 *                anchor, mix: { from, to, t } } (anchor: the nearest anchor
 *                phase on that side).
 *  KakaoDaylightSwitch.estimateLocation(options?)  { latitude, longitude } from the
 *                time zone. options: { timeZone?, offset? } (offset: standard UTC
 *                offset in minutes, east positive).
 *  KakaoDaylightSwitch.texts   The words it shows and announces, for translation.
 *
 * ----------------------------------------------------------------------------
 * KEYBOARD
 * ----------------------------------------------------------------------------
 *  Tab reaches the main button, then the chevron. On the chevron Enter, Space
 *  or ArrowDown open the menu on its first item, ArrowUp on its last; in the
 *  menu the arrows move, Enter / Space pick, Escape closes and returns focus
 *  to the chevron (kakao-menu).
 *
 * ----------------------------------------------------------------------------
 * CSS CUSTOM PROPERTIES
 * ----------------------------------------------------------------------------
 *  Defaults live in the settings block below (edit on construction.html).
 *
 *  --kakao-daylight-switch-size            40px     height (and main button width without label)
 *  --kakao-daylight-switch-chevron-width   30px     width of the menu button
 *  --kakao-daylight-switch-bg / -hover-bg  subtle fills
 *  --kakao-daylight-switch-color           icon and label colour
 *  --kakao-daylight-switch-divider-color   line between the two buttons
 *  --kakao-daylight-switch-badge-bg / -badge-color   the "A" of auto mode
 *  --kakao-daylight-switch-icon-duration   250ms    icon change
 *
 *  Parts: group, button, label, divider, chevron.
 *
 * ----------------------------------------------------------------------------
 * ACCESSIBILITY
 * ----------------------------------------------------------------------------
 *  - Two native buttons in a role="group" named by label. The main button's
 *    name says the state and what a click does ("Daylight, golden hour,
 *    switch to light theme"; "Dark, follow daylight"); the chevron has
 *    aria-haspopup="menu" and aria-expanded (set by kakao-menu).
 *  - Mode, theme and location results are announced in a polite live region;
 *    a location error also shows in the menu's location heading.
 *  - Visible 2px focus outline on each button.
 *  - With prefers-reduced-motion the theme and the icon change at once.
 *
 * Server-rendered: paste daylight-switch.frame.html (generated by
 * node tools/export-first-frames.js) inside the element: a declarative shadow
 * root, painted before the script runs and adopted on upgrade (no rebuild).
 * The icon of the phase or theme and the names appear on upgrade.
 *
 * force: a boolean attribute read only by the style checker
 * (tools/style-check.js). It marks this placement as a deliberate exception
 * to the style rules and has no effect in the browser.
 * ============================================================================
 */
(function () {
  'use strict';

  const TAG_NAME = 'kakao-daylight-switch';
  if (customElements.get(TAG_NAME)) return;

  /* @sun:start - pure sun math, no DOM (tools/tests/daylight-switch.test.js runs this block in node) */
  const RAD = Math.PI / 180;
  const MINUTE = 60000;
  const HOUR = 60 * MINUTE;
  /** Lower edge of each phase, in degrees of the sun's elevation. */
  const PHASE_BOUNDS = { day: 6, golden: -0.833, twilight: -6 };
  const HORIZON = PHASE_BOUNDS.golden;
  const SCAN_STEP = 10 * MINUTE;

  const mod = (n, m) => ((n % m) + m) % m;

  /** Elevation of the sun's centre in degrees (NOAA solar position, no refraction). */
  function sunElevation(date, latitude, longitude) {
    const ms = +date;
    const t = (ms / 86400000 + 2440587.5 - 2451545) / 36525;
    const l0 = mod(280.46646 + t * (36000.76983 + t * 0.0003032), 360) * RAD;
    const m = (357.52911 + t * (35999.05029 - 0.0001537 * t)) * RAD;
    const e = 0.016708634 - t * (0.000042037 + 0.0000001267 * t);
    const c = Math.sin(m) * (1.914602 - t * (0.004817 + 0.000014 * t))
      + Math.sin(2 * m) * (0.019993 - 0.000101 * t)
      + Math.sin(3 * m) * 0.000289;
    const omega = (125.04 - 1934.136 * t) * RAD;
    const lambda = (l0 / RAD + c - 0.00569 - 0.00478 * Math.sin(omega)) * RAD;
    const eps0 = 23 + (26 + (21.448 - t * (46.815 + t * (0.00059 - t * 0.001813))) / 60) / 60;
    const eps = (eps0 + 0.00256 * Math.cos(omega)) * RAD;
    const decl = Math.asin(Math.sin(eps) * Math.sin(lambda));
    const y = Math.tan(eps / 2) ** 2;
    const eqTime = (4 / RAD) * (y * Math.sin(2 * l0) - 2 * e * Math.sin(m)
      + 4 * e * y * Math.sin(m) * Math.cos(2 * l0)
      - 0.5 * y * y * Math.sin(4 * l0) - 1.25 * e * e * Math.sin(2 * m)); // minutes
    const trueSolar = mod(ms / MINUTE + eqTime + 4 * longitude, 1440);
    const hourAngle = (trueSolar / 4 - 180) * RAD;
    const lat = latitude * RAD;
    const cosZenith = Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * Math.cos(decl) * Math.cos(hourAngle);
    return 90 - Math.acos(Math.min(1, Math.max(-1, cosZenith))) / RAD;
  }

  function phaseOf(elevation) {
    if (elevation >= PHASE_BOUNDS.day) return 'day';
    if (elevation >= PHASE_BOUNDS.golden) return 'golden';
    if (elevation >= PHASE_BOUNDS.twilight) return 'twilight';
    return 'night';
  }

  /** First moment after `from` (until `to`) at which test(elevation) changes, to the second. */
  function findChange(from, to, latitude, longitude, key) {
    const start = key(sunElevation(new Date(from), latitude, longitude));
    for (let t = from + SCAN_STEP; t < to + SCAN_STEP; t += SCAN_STEP) {
      const at = Math.min(t, to);
      if (key(sunElevation(new Date(at), latitude, longitude)) === start) continue;
      let lo = at - SCAN_STEP;
      let hi = at;
      while (hi - lo > 1000) {
        const mid = (lo + hi) / 2;
        if (key(sunElevation(new Date(mid), latitude, longitude)) === start) lo = mid; else hi = mid;
      }
      return hi;
    }
    return null;
  }

  /** Crossings of an altitude between two times: [{ at, rising }]. */
  function crossings(from, to, latitude, longitude, altitude) {
    const out = [];
    const above = (el) => el >= altitude;
    let t = from;
    while (t < to) {
      const at = findChange(t, to, latitude, longitude, above);
      if (at === null) break;
      out.push({ at, rising: above(sunElevation(new Date(at), latitude, longitude)) });
      t = at;
    }
    return out;
  }

  /** Sun times of the local day of `date`. */
  function sunTimes(date, latitude, longitude, dayStart) {
    const d = new Date(date);
    const from = dayStart instanceof Date || Number.isFinite(dayStart)
      ? +dayStart
      : +new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const to = dayStart instanceof Date || Number.isFinite(dayStart)
      ? from + 24 * HOUR
      : +new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
    const pair = (altitude) => {
      const list = crossings(from, to, latitude, longitude, altitude);
      const up = list.find((c) => c.rising);
      const down = list.filter((c) => !c.rising).pop();
      return [up ? new Date(up.at) : null, down ? new Date(down.at) : null];
    };
    const [dawn, dusk] = pair(PHASE_BOUNDS.twilight);
    const [sunrise, sunset] = pair(HORIZON);
    const [goldenEnd, goldenStart] = pair(PHASE_BOUNDS.day);
    // Noon: the highest sun of the day, sampled then narrowed down.
    let best = from;
    let bestEl = -Infinity;
    for (let t = from; t <= to; t += SCAN_STEP) {
      const el = sunElevation(new Date(t), latitude, longitude);
      if (el > bestEl) { bestEl = el; best = t; }
    }
    let lo = Math.max(from, best - SCAN_STEP);
    let hi = Math.min(to, best + SCAN_STEP);
    while (hi - lo > 1000) {
      const a = lo + (hi - lo) / 3;
      const b = hi - (hi - lo) / 3;
      if (sunElevation(new Date(a), latitude, longitude) < sunElevation(new Date(b), latitude, longitude)) lo = a; else hi = b;
    }
    const noon = new Date(Math.round((lo + hi) / 2));
    let polar = null;
    if (!sunrise && !sunset) polar = sunElevation(noon, latitude, longitude) >= HORIZON ? 'day' : 'night';
    return { dawn, sunrise, goldenEnd, goldenStart, sunset, dusk, noon, polar };
  }

  /** The phase at a moment and when it next changes (within 48 hours). */
  function phaseAt(date, latitude, longitude) {
    const from = +new Date(date);
    const elevation = sunElevation(new Date(from), latitude, longitude);
    const next = findChange(from, from + 48 * HOUR, latitude, longitude, phaseOf);
    return { phase: phaseOf(elevation), elevation, next: next === null ? null : new Date(next) };
  }

  /* A rough latitude per time-zone region: no city table, on purpose. */
  const REGION_LATITUDE = {
    Europe: 50, America: 40, Asia: 30, Africa: 5, Australia: -30, Pacific: -15,
    Atlantic: 35, Indian: -10, Antarctica: -75, Arctic: 78,
  };
  const SOUTH_AMERICA = /^America\/(Argentina\/|Sao_Paulo|Santiago|Montevideo|Asuncion|La_Paz|Lima|Punta_Arenas|Cuiaba|Campo_Grande|Bahia|Recife|Fortaleza|Belem|Manaus|Porto_Velho|Rio_Branco|Maceio|Araguaina|Noronha|Guayaquil|Bogota|Caracas)/;

  /** Latitude and longitude guessed from the time zone (0.1° rounded). */
  function estimateLocation(options = {}) {
    let offset = Number(options.offset);
    if (!Number.isFinite(offset)) {
      const year = new Date().getFullYear();
      // The standard offset: the larger getTimezoneOffset() of January and July (summer time is ahead).
      offset = -Math.max(new Date(year, 0, 1).getTimezoneOffset(), new Date(year, 6, 1).getTimezoneOffset());
    }
    let zone = options.timeZone;
    if (!zone) {
      try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (err) { zone = ''; }
    }
    const region = String(zone).split('/')[0];
    let latitude = Object.prototype.hasOwnProperty.call(REGION_LATITUDE, region) ? REGION_LATITUDE[region] : 45;
    if (SOUTH_AMERICA.test(zone)) latitude = -20;
    const longitude = Math.max(-180, Math.min(180, offset / 4));
    return { latitude, longitude: Math.round(longitude * 10) / 10 };
  }
  /* @sun:end */

  /* @blend:start - daylight colours, no DOM (tools/tests/daylight-switch.test.js runs this block in node) */
  /** The colour roles of a theme (shared/tokens.css, shared/themes.css). */
  const ROLES = [
    'primary', 'text', 'text-soft', 'muted', 'page', 'bg', 'raised', 'overlay', 'field-border', 'subtle', 'subtle-strong',
    'line', 'border', 'ink', 'ink-hover', 'on-ink', 'danger', 'danger-hover', 'on-danger',
    'success', 'success-hover', 'on-success', 'warning', 'focus',
  ];
  /* The pairs tools/check-themes.js holds every theme to: [foreground, background, minimum].
     A copy, because this file stays one standalone script; the test keeps it equal. */
  const CONTRAST_PAIRS = [
    ['text', 'bg', 4.5], ['text', 'page', 4.5], ['text', 'subtle', 4.5], ['text', 'subtle-strong', 4.5],
    ['text', 'raised', 4.5], ['text', 'overlay', 4.5], ['text-soft', 'overlay', 4.5], ['muted', 'overlay', 4.5],
    ['border', 'overlay', 3], ['text-soft', 'bg', 4.5], ['muted', 'bg', 4.5], ['muted', 'page', 4.5],
    ['muted', 'subtle', 4.5], ['on-ink', 'ink', 4.5], ['on-ink', 'ink-hover', 4.5], ['on-danger', 'danger', 4.5],
    ['on-danger', 'danger-hover', 4.5], ['on-success', 'success', 4.5], ['on-success', 'success-hover', 4.5],
    ['danger', 'bg', 4.5], ['success', 'bg', 4.5], ['warning', 'bg', 4.5],
    ['primary', 'bg', 4.5], ['field-border', 'bg', 1.1], ['border', 'bg', 3], ['border', 'page', 3],
    ['primary', 'page', 3], ['ink', 'page', 3], ['focus', 'bg', 3], ['focus', 'page', 3],
  ];
  /** Where each anchor theme stands on the sun's elevation (degrees), from below. */
  const ANCHORS = [['night', -12], ['twilight', -4], ['golden', 2], ['day', 10]];
  /** Mixed continuously; the text-bearing ones are kept in the side's band. */
  const SURFACES = ['page', 'bg', 'raised', 'overlay', 'subtle', 'subtle-strong', 'line'];
  const TEXT_SURFACES = ['page', 'bg', 'raised', 'overlay', 'subtle', 'subtle-strong'];
  /** Filled controls: dark on the light side, light on the dark side. */
  const FILLS = ['ink', 'ink-hover', 'danger', 'danger-hover', 'success', 'success-hover'];
  /** Solved in this order against what they are paired with (fills first, then their labels). */
  const SOLVE_ORDER = ['ink', 'danger', 'success', 'on-ink', 'on-danger', 'on-success', 'text', 'text-soft', 'muted', 'primary',
    'warning', 'focus', 'border', 'field-border'];
  const LABELS = ['on-ink', 'on-danger', 'on-success'];
  const SIDE_SPLIT = 0.18; // relative luminance where black and white text are equally far
  const LIGHT_BAND = 0.26; // light side: surfaces at least this light (black text reaches 6:1)
  const DARK_BAND = 0.12;  // dark side: surfaces at most this light (white text reaches 6:1)
  const MARGIN = 0.05;     // contrast to spare for rounding to #rrggbb

  function hexToRgb(value) {
    const v = String(value).trim().toLowerCase();
    let m = v.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/);
    if (m) {
      const hex = m[1].length === 3 ? [...m[1]].map((c) => c + c).join('') : m[1];
      return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
    }
    m = v.match(/^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)\s*(?:[,/]\s*([\d.]+%?)\s*)?\)$/);
    if (m && (m[4] === undefined || parseFloat(m[4]) >= (m[4].endsWith('%') ? 100 : 1))) {
      return m.slice(1, 4).map((n) => Math.round(Number(n)));
    }
    return null;
  }
  const rgbToHex = (rgb) => `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`;

  /* WCAG relative luminance and contrast, as tools/check-themes.js computes them. */
  function luminanceOf(rgb) {
    const lin = (c) => {
      c /= 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);
  }
  function contrastOf(a, b) {
    const la = luminanceOf(a);
    const lb = luminanceOf(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }

  /* OKLab (Björn Ottosson), from and to 8-bit sRGB; out-of-gamut channels are clipped. */
  function toLab(rgb) {
    const [r, g, b] = rgb.map((c) => {
      c /= 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [
      0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
      1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
      0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
    ];
  }
  function toRgb([L, A, B]) {
    const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
    const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
    const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
    const lin = [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ];
    return lin.map((c) => {
      const v = Math.min(1, Math.max(0, c));
      return Math.round((v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055) * 255);
    });
  }
  const mixLab = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const BLACK = [0, 0, 0];
  const WHITE = [1, 0, 0];

  /**
   * The smallest move of a colour towards black or white (OKLab L, its chroma
   * fading on the way) for which ok(rgb) holds. The extreme itself when
   * nothing less will do.
   */
  function moveUntil(lab, towards, ok) {
    if (ok(toRgb(lab))) return lab;
    const end = towards === 'black' ? BLACK : WHITE;
    if (!ok(toRgb(end))) return end;
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (ok(toRgb(mixLab(lab, end, mid)))) hi = mid; else lo = mid;
    }
    return mixLab(lab, end, hi);
  }

  const smoothstep = (t) => t * t * (3 - 2 * t);

  /**
   * The daylight colours for a sun elevation. anchors: { day, golden, twilight,
   * night }, each { colors: { role: "#rrggbb" | "rgb(…)" }, scheme? }. Returns
   * { colors: { role: "#rrggbb" }, side: "light" | "dark", anchor (the nearest
   * anchor phase on that side), mix: { from, to, t } }.
   */
  function colorsAt(elevation, anchors) {
    const lab = {};
    const lumOf = {};
    ANCHORS.forEach(([name]) => {
      const a = anchors && anchors[name];
      if (!a || !a.colors) throw new Error(`colorsAt: anchor "${name}" is missing`);
      lab[name] = {};
      ROLES.forEach((role) => {
        const rgb = hexToRgb(a.colors[role]);
        if (!rgb) throw new Error(`colorsAt: ${name} has no colour for ${role}`);
        lab[name][role] = toLab(rgb);
      });
      lumOf[name] = luminanceOf(hexToRgb(a.colors.bg));
    });

    // The two anchors around the elevation, and how far between them.
    let i = 0;
    while (i < ANCHORS.length - 1 && elevation >= ANCHORS[i + 1][1]) i++;
    const [from, h0] = ANCHORS[i];
    const [to, h1] = ANCHORS[Math.min(i + 1, ANCHORS.length - 1)];
    const t = to === from || elevation <= h0 ? (elevation >= h1 ? 1 : 0) : smoothstep(Math.min(1, (elevation - h0) / (h1 - h0)));
    const out = {};
    SURFACES.forEach((role) => { out[role] = mixLab(lab[from][role], lab[to][role], t); });

    const side = luminanceOf(toRgb(out.bg)) >= SIDE_SPLIT ? 'light' : 'dark';
    const onSide = (name) => (lumOf[name] >= SIDE_SPLIT) === (side === 'light');
    // Foregrounds come from the anchors on this side only: both, mixed, or the nearer one.
    let fgFrom;
    let fgTo;
    let fgT = t;
    if (onSide(from) && onSide(to)) { fgFrom = from; fgTo = to; } else {
      const order = ANCHORS.map(([n]) => n);
      const pos = i + t;
      const candidates = order.filter(onSide);
      const nearest = candidates.length
        ? candidates.reduce((best, n) => (Math.abs(order.indexOf(n) - pos) < Math.abs(order.indexOf(best) - pos) ? n : best))
        : (t < 0.5 ? from : to);
      fgFrom = nearest; fgTo = nearest; fgT = 0;
    }
    const anchor = fgFrom === fgTo ? fgFrom : (fgT < 0.5 ? fgFrom : fgTo);
    ROLES.forEach((role) => {
      if (!SURFACES.includes(role)) out[role] = mixLab(lab[fgFrom][role], lab[fgTo][role], fgT);
    });

    // Bands: surfaces stay on their side of mid-grey, filled controls on the other.
    const light = side === 'light';
    const lighter = (min) => (rgb) => luminanceOf(rgb) >= min;
    const darker = (max) => (rgb) => luminanceOf(rgb) <= max;
    TEXT_SURFACES.forEach((role) => {
      out[role] = moveUntil(out[role], light ? 'white' : 'black', light ? lighter(LIGHT_BAND) : darker(DARK_BAND));
    });
    FILLS.forEach((role) => {
      out[role] = moveUntil(out[role], light ? 'black' : 'white', light ? darker(DARK_BAND) : lighter(LIGHT_BAND));
    });

    // Each foreground moves away from its backgrounds until every pair passes.
    const pairsOf = (fg) => CONTRAST_PAIRS.filter((p) => p[0] === fg);
    const passes = (fg, rgb, margin) => pairsOf(fg).every(([, bg, min]) => contrastOf(rgb, toRgb(out[bg])) >= min + margin);
    const towards = (fg) => ((light !== LABELS.includes(fg)) ? 'black' : 'white');
    SOLVE_ORDER.forEach((fg) => {
      out[fg] = moveUntil(out[fg], towards(fg), (rgb) => passes(fg, rgb, MARGIN));
    });

    const colors = {};
    ROLES.forEach((role) => { colors[role] = rgbToHex(toRgb(out[role])); });
    // Last word on the rounded values: a pair that still fails gets black or white.
    // (Twice: a fill forced to black or white is checked again under its label.)
    for (let pass = 0; pass < 2; pass++) {
      CONTRAST_PAIRS.forEach(([fg, bg, min]) => {
        if (contrastOf(hexToRgb(colors[fg]), hexToRgb(colors[bg])) < min) {
          colors[fg] = towards(fg) === 'black' ? '#000000' : '#ffffff';
        }
      });
    }
    return { colors, side, anchor, mix: { from, to, t } };
  }
  /* @blend:end */

  const PHASE_NAMES = ['day', 'golden', 'twilight', 'night'];
  const DEFAULT_PHASES = { day: 'light', golden: 'beige', twilight: 'umber', night: 'dark' };
  const DEFAULT_KEY = 'kakao-theme';
  const FALSEY = ['false', 'off', '0', 'no'];
  const MAX_WAIT = 6 * HOUR; // the timer never sleeps longer (laptops sleep, clocks change)
  const BLEND_STEP = MINUTE; // how often the daylight colours are recomputed
  const ROOT = document.documentElement;

  const storage = {
    get(key) {
      try { return key ? localStorage.getItem(key) : null; } catch (err) { return null; }
    },
    set(key, value) {
      try { if (key) localStorage.setItem(key, value); } catch (err) { /* storage blocked */ }
    },
    remove(key) {
      try { if (key) localStorage.removeItem(key); } catch (err) { /* storage blocked */ }
    },
  };

  const fill = (text, values) => String(text).replace(/\{(\w+)\}/g, (m, k) => (values[k] != null ? values[k] : m));
  const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

  /* Glyphs, 24×24, drawn with currentColor. */
  const ICON = `
    <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <g class="glyph day">
        <circle cx="12" cy="12" r="4.5" class="solid"></circle>
        <path class="line" d="M12 2v2.2M12 19.8V22M2 12h2.2M19.8 12H22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"></path>
      </g>
      <g class="glyph golden">
        <path class="solid" d="M6.5 17.5a5.5 5.5 0 0 1 11 0z"></path>
        <path class="line" d="M2 17.5h20M12 6.5v2.4M5.3 10.2l1.7 1.7M18.7 10.2 17 11.9M2.8 14.2h1.9M19.3 14.2h1.9M8 21h8"></path>
      </g>
      <g class="glyph twilight">
        <path class="line" d="M2 17.5h20M7.5 17.5a4.5 4.5 0 0 1 9 0M8 21h8"></path>
        <path class="solid" d="M6.5 3.5l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8zM17 6l.6 1.4 1.4.6-1.4.6L17 10l-.6-1.4-1.4-.6 1.4-.6z"></path>
      </g>
      <g class="glyph night">
        <path class="solid" d="M20.5 14.6A8.6 8.6 0 1 1 9.4 3.5a7 7 0 0 0 11.1 11.1z"></path>
      </g>
      <g class="badge">
        <circle cx="19" cy="19" r="6"></circle>
        <path d="M16.6 21.8 19 16.2l2.4 5.6M17.5 19.9h3"></path>
      </g>
    </svg>`;
  const CHEVRON = '<svg class="chevron" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6"></path></svg>';

  /* The first frame: the initial shadow markup, the one render source for the
     browser (TEMPLATE) and the server (tools/export-first-frames.js writes it to
     daylight-switch.frame.html, pasted into the element as a declarative shadow root). */
  const FIRST_FRAME = `
    <style>
      :host {
        /* @kakao-settings:start prefix=--kakao-daylight-switch- (written by construction.html, edit there) */
        --_size: var(--kakao-daylight-switch-size, 40px);
        --_radius: var(--kakao-daylight-switch-radius, var(--kakao-radius-pill, 999px));
        --_padding-x: var(--kakao-daylight-switch-padding-x, 14px);
        --_gap: var(--kakao-daylight-switch-gap, 8px);
        --_icon-size: var(--kakao-daylight-switch-icon-size, 20px);
        --_chevron-width: var(--kakao-daylight-switch-chevron-width, 30px);
        --_chevron-size: var(--kakao-daylight-switch-chevron-size, 14px);
        --_bg: var(--kakao-daylight-switch-bg, var(--kakao-color-subtle, #f0f0f1));
        --_hover-bg: var(--kakao-daylight-switch-hover-bg, var(--kakao-color-subtle-strong, #e6e6e8));
        --_color: var(--kakao-daylight-switch-color, var(--kakao-color-text, #18181b));
        --_divider-color: var(--kakao-daylight-switch-divider-color, var(--kakao-color-border, #d4d4d8));
        --_badge-bg: var(--kakao-daylight-switch-badge-bg, var(--kakao-color-ink, #18181b));
        --_badge-color: var(--kakao-daylight-switch-badge-color, var(--kakao-color-on-ink, #ffffff));
        --_font: var(--kakao-daylight-switch-font, 550 0.875rem/1 var(--kakao-font-family, system-ui, -apple-system, sans-serif));
        --_focus-color: var(--kakao-daylight-switch-focus-color, var(--kakao-color-focus, #2563eb));
        --_focus-width: var(--kakao-daylight-switch-focus-width, 2px);
        --_focus-offset: var(--kakao-daylight-switch-focus-offset, 2px);
        --_disabled-opacity: var(--kakao-daylight-switch-disabled-opacity, 0.45);
        --_icon-duration: var(--kakao-daylight-switch-icon-duration, 250ms);
        /* @kakao-settings:end */
        display: inline-flex;
        /* Keeps the out-of-flow .sr spans from escaping a page's scroller. */
        position: relative;
        vertical-align: middle;
      }
      :host([hidden]) { display: none; }
      :host([disabled]) { opacity: var(--_disabled-opacity); }

      .group {
        display: inline-flex;
        align-items: stretch;
        height: var(--_size);
        border-radius: var(--_radius);
        background: var(--_bg);
      }
      button {
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--_gap);
        height: 100%;
        margin: 0;
        padding: 0;
        border: 0;
        background: transparent;
        color: var(--_color);
        font: var(--_font);
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
        transition: background-color 150ms ease;
      }
      .main {
        min-width: var(--_size);
        padding: 0 4px 0 calc((var(--_size) - var(--_icon-size)) / 2);
        border-radius: var(--_radius) 0 0 var(--_radius);
      }
      :host([show-label]) .main { padding-right: calc(var(--_padding-x) - 6px); padding-left: calc(var(--_padding-x) - 4px); }
      .more {
        width: var(--_chevron-width);
        border-radius: 0 var(--_radius) var(--_radius) 0;
      }
      button:hover { background: var(--_hover-bg); }
      button:focus-visible { outline: var(--_focus-width) solid var(--_focus-color); outline-offset: var(--_focus-offset); position: relative; z-index: 1; }
      .more[aria-expanded="true"] { background: var(--_hover-bg); }
      :host([disabled]) button { cursor: not-allowed; background: transparent; }
      .divider {
        align-self: center;
        width: 1px;
        height: 50%;
        background: var(--_divider-color);
      }

      .label { display: none; white-space: nowrap; }
      :host([show-label]) .label { display: inline; }

      .icon { width: var(--_icon-size); height: var(--_icon-size); overflow: visible; flex: none; }
      .solid { fill: currentColor; }
      .line, .chevron path { fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
      .glyph {
        opacity: 0;
        transform: scale(0.6) rotate(-20deg);
        transform-origin: 12px 12px;
        transition: opacity var(--_icon-duration) ease, transform var(--_icon-duration) ease;
      }
      .main[data-icon="day"] .day,
      .main[data-icon="golden"] .golden,
      .main[data-icon="twilight"] .twilight,
      .main[data-icon="night"] .night { opacity: 1; transform: none; }
      .badge { opacity: 0; transition: opacity var(--_icon-duration) ease; }
      .badge circle { fill: var(--_badge-bg); stroke: var(--_bg); stroke-width: 1.5; }
      .badge path { fill: none; stroke: var(--_badge-color); stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
      .main[data-auto] .badge { opacity: 1; }
      .chevron { width: var(--_chevron-size); height: var(--_chevron-size); transition: transform var(--_icon-duration) ease; }
      .more[aria-expanded="true"] .chevron { transform: rotate(180deg); }

      .sr {
        position: absolute;
        width: 1px; height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }

      @media (prefers-reduced-motion: reduce) {
        .glyph, .badge, .chevron, button { transition: none; }
      }
    </style>
    <div class="group" part="group" role="group" aria-label="Theme">
      <button type="button" class="main" part="button" data-icon="day">
        ${ICON}
        <span class="label" part="label"></span>
      </button>
      <span class="divider" part="divider" aria-hidden="true"></span>
      <button type="button" class="more" id="more" part="chevron" aria-label="Daylight and theme options">${CHEVRON}</button>
    </div>
    <kakao-menu for="more" placement="bottom-end" label="Daylight and theme"></kakao-menu>
    <span class="sr status" role="status" aria-live="polite"></span>
  `;
  const TEMPLATE = document.createElement('template');
  TEMPLATE.innerHTML = FIRST_FRAME;

  /** Connected switches, so the ones sharing a storage key share the mode in this window too. */
  const instances = new Set();

  const reducedMotion = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const themeApi = () => customElements.get('kakao-theme-switch') || null;

  /*
   * The painter, one per page (see DAYLIGHT COLOURS in the header). In auto
   * mode with blending, the daylight colours are written inline on <html>; the
   * nearest anchor theme on the current side is the data-kakao-theme. When that
   * anchor changes it is set through KakaoThemeSwitch (so it is stored, and can
   * ripple), and the colours are painted the moment the attribute lands (the
   * observer below runs before anything renders, inside a view transition's
   * update too). Any other theme landing on <html> ends the painting.
   */
  const painter = { active: false, theme: null, key: '', pending: null, preview: null };
  const anchorCache = new Map();
  const roleProp = (role) => `--kakao-color-${role}`;

  /** The anchor themes' colours, read from the page's own CSS (null when it has no themes). */
  function readAnchors(phases) {
    const key = PHASE_NAMES.map((p) => phases[p]).join('|');
    if (anchorCache.has(key)) return anchorCache.get(key);
    if (!document.body) return null;
    // Lift the inline colours, so nothing of the blend reaches the probes.
    const saved = ROLES.map((role) => [roleProp(role), ROOT.style.getPropertyValue(roleProp(role))]);
    saved.forEach(([prop, value]) => { if (value) ROOT.style.removeProperty(prop); });
    const anchors = {};
    let complete = true;
    for (const phase of PHASE_NAMES) {
      const probe = document.createElement('span');
      probe.hidden = true;
      probe.setAttribute('aria-hidden', 'true');
      probe.setAttribute('data-kakao-theme', phases[phase]);
      document.body.append(probe);
      const style = getComputedStyle(probe);
      const colors = {};
      ROLES.forEach((role) => {
        const rgb = hexToRgb(style.getPropertyValue(roleProp(role)));
        if (rgb) colors[role] = rgbToHex(rgb); else complete = false;
      });
      anchors[phase] = { colors, scheme: /dark/.test(style.colorScheme || '') ? 'dark' : 'light' };
      probe.remove();
      if (!complete) break;
    }
    saved.forEach(([prop, value]) => { if (value) ROOT.style.setProperty(prop, value); });
    if (!complete) return null;
    anchorCache.set(key, anchors);
    return anchors;
  }

  function paint(result, theme) {
    painter.active = true;
    painter.theme = theme;
    const key = `${result.side} ${ROLES.map((role) => result.colors[role]).join(' ')}`;
    if (key === painter.key) return; // nothing changed visibly: no write
    painter.key = key;
    ROLES.forEach((role) => ROOT.style.setProperty(roleProp(role), result.colors[role]));
    ROOT.style.setProperty('color-scheme', result.side);
    if (ROOT.getAttribute('data-bs-theme') !== result.side) ROOT.setAttribute('data-bs-theme', result.side);
  }

  /** Remove the daylight colours: the theme on <html> shows as it is. */
  function unpaint() {
    painter.pending = null;
    if (!painter.active) return;
    painter.active = false;
    painter.theme = null;
    painter.key = '';
    ROLES.forEach((role) => ROOT.style.removeProperty(roleProp(role)));
    ROOT.style.removeProperty('color-scheme');
    if (ROOT.hasAttribute('data-kakao-theme')) {
      ROOT.setAttribute('data-bs-theme', /dark/.test(getComputedStyle(ROOT).colorScheme || '') ? 'dark' : 'light');
    }
  }

  /** Is any switch (or a preview) still painting the daylight colours? */
  const anyPainting = () => !!painter.preview
    || [...instances].some((el) => el._connected && el._auto && el._blendOn());

  /* Watches the theme on <html>, from the first paint on. Created before any
     switch's own observer runs (on connect), so it sees each change first. */
  let rootObserver = null;
  function watchRoot() {
    if (rootObserver) return;
    rootObserver = new MutationObserver(() => {
      const value = ROOT.getAttribute('data-kakao-theme');
      const pending = painter.pending;
      if (pending && value === pending.theme) {
        painter.pending = null;
        paint(pending.result, pending.theme);
      } else if (painter.active && value !== painter.theme) {
        unpaint(); // a theme someone picked, or the one auto mode handed over to
      }
    });
    rootObserver.observe(ROOT, { attributes: true, attributeFilter: ['data-kakao-theme'] });
  }

  // The contrast setting changes the themes' colours: read the anchors again.
  const contrastQuery = window.matchMedia ? window.matchMedia('(prefers-contrast: more)') : null;
  if (contrastQuery && contrastQuery.addEventListener) {
    contrastQuery.addEventListener('change', () => {
      anchorCache.clear();
      instances.forEach((el) => el._update('api', { animate: false }));
    });
  }
  const currentTheme = () => {
    const api = themeApi();
    return api ? api.current() : ROOT.getAttribute('data-kakao-theme') || '';
  };

  class KakaoDaylightSwitch extends HTMLElement {
    static get observedAttributes() {
      return ['label', 'list-data', 'phases', 'latitude', 'longitude', 'auto', 'blend', 'storage-key', 'show-label', 'disabled'];
    }

    constructor() {
      super();
      let shadow = this.shadowRoot;
      const adopted = !!shadow && !!shadow.querySelector('button.main');
      if (!adopted) {
        shadow = shadow || this.attachShadow({ mode: 'open', delegatesFocus: true });
        shadow.replaceChildren(TEMPLATE.content.cloneNode(true));
      }
      this._group = shadow.querySelector('.group');
      this._main = shadow.querySelector('.main');
      this._more = shadow.querySelector('.more');
      this._menu = shadow.querySelector('kakao-menu');
      this._labelEl = shadow.querySelector('.label');
      this._statusEl = shadow.querySelector('.status');

      this._connected = false;
      this._pending = [];
      this._themes = [];
      this._phases = { ...DEFAULT_PHASES };
      this._auto = true;
      this._phase = null;
      this._location = null;
      this._locationNote = ''; // the last geolocation failure, shown in the menu
      this._locating = false;
      this._timer = 0;
      this._shared = null; // a location shared on this page (also when storage is blocked)
      this._previewDate = null; // demo: the moment painted instead of now
      this._previewRestore = null;

      this._onMainClick = this._onMainClick.bind(this);
      this._onMoreIntent = this._onMoreIntent.bind(this);
      this._onMenuSelect = this._onMenuSelect.bind(this);
      this._onThemeChange = this._onThemeChange.bind(this);
      this._onVisible = this._onVisible.bind(this);
      this._onStorage = this._onStorage.bind(this);
      this._sync = this._sync.bind(this);
      this._observer = new MutationObserver(this._sync);
      this._stop = (e) => e.stopPropagation(); // the menu's own events stay inside
    }

    /* -------------------------- Lifecycle -------------------------- */

    connectedCallback() {
      watchRoot();
      this._connected = true;
      instances.add(this);
      this._main.addEventListener('click', this._onMainClick);
      this._more.addEventListener('pointerdown', this._onMoreIntent);
      this._more.addEventListener('keydown', this._onMoreIntent);
      this._more.addEventListener('click', this._onMoreIntent);
      this._menu.addEventListener('menu-select', this._onMenuSelect);
      ['menu-select', 'menu-open', 'menu-close'].forEach((t) => this._menu.addEventListener(t, this._stop));
      document.addEventListener('theme-change', this._onThemeChange);
      document.addEventListener('visibilitychange', this._onVisible);
      window.addEventListener('pageshow', this._onVisible);
      window.addEventListener('storage', this._onStorage);
      this._observer.observe(ROOT, { attributes: true, attributeFilter: ['data-kakao-theme'] });

      this._readThemes();
      this._readPhases();
      this._readAuto();
      this._location = this._resolveLocation();
      this._syncLabel();
      this._update('init');

      while (this._pending.length) {
        const { method, args } = this._pending.shift();
        this[method](...args);
      }
    }

    disconnectedCallback() {
      this._connected = false;
      instances.delete(this);
      clearTimeout(this._timer);
      if (painter.preview === this) painter.preview = null;
      if (!anyPainting()) unpaint();
      this._main.removeEventListener('click', this._onMainClick);
      this._more.removeEventListener('pointerdown', this._onMoreIntent);
      this._more.removeEventListener('keydown', this._onMoreIntent);
      this._more.removeEventListener('click', this._onMoreIntent);
      this._menu.removeEventListener('menu-select', this._onMenuSelect);
      ['menu-select', 'menu-open', 'menu-close'].forEach((t) => this._menu.removeEventListener(t, this._stop));
      document.removeEventListener('theme-change', this._onThemeChange);
      document.removeEventListener('visibilitychange', this._onVisible);
      window.removeEventListener('pageshow', this._onVisible);
      window.removeEventListener('storage', this._onStorage);
      this._observer.disconnect();
    }

    attributeChangedCallback(name, oldValue, newValue) {
      if (oldValue === newValue || !this._connected) return;
      if (name === 'list-data') this._readThemes();
      else if (name === 'phases') this._readPhases();
      else if (name === 'label') this._syncLabel();
      else if (name === 'latitude' || name === 'longitude') {
        this._setLocation(this._resolveLocation());
        return;
      } else if (name === 'blend') {
        if (!anyPainting()) unpaint();
      } else if (name === 'auto' || name === 'storage-key') {
        const was = this._auto;
        this._readAuto();
        if (was !== this._auto) this._fire('auto-change', { auto: this._auto, previous: was, source: 'attribute' });
      }
      this._update('api');
    }

    /* -------------------------- Public API -------------------------- */

    get auto() { return this._auto; }
    set auto(value) { this.setAuto(!!value); }
    get phase() { return this._phase; }
    get theme() { return currentTheme(); }
    get themes() { return this._themes.map((t) => ({ ...t })); }
    get phases() { return { ...this._phases }; }
    get location() { return this._location ? { ...this._location } : null; }
    get sunTimes() {
      const loc = this._location || this._resolveLocation();
      return sunTimes(new Date(), loc.latitude, loc.longitude);
    }

    setAuto(on, options = {}) {
      if (!this._connected) { this._pending.push({ method: 'setAuto', args: [on, options] }); return; }
      on = !!on;
      if (on === this._auto) return;
      this._auto = on;
      this._storeMode();
      this._fire('auto-change', { auto: on, previous: !on, source: options.source || 'api' });
      if (on) {
        this._update('api', { animate: options.animate !== false, x: options.x, y: options.y, origin: options.source || 'api' });
        if (options.source === 'user') this._announce(fill(KakaoDaylightSwitch.texts.announceAuto, { phase: this._phaseLabel() }));
      } else if (!anyPainting()) {
        unpaint(); // the anchor theme stays
      }
      this._sync();
    }

    setTheme(value, options = {}) {
      if (!this._connected) { this._pending.push({ method: 'setTheme', args: [value, options] }); return; }
      const theme = String(value);
      if (this._auto) {
        this._auto = false;
        this._storeMode();
        this._fire('auto-change', { auto: false, previous: true, source: options.source || 'api' });
      }
      // Unpainted when the theme lands (inside the ripple), or now when it is already on <html>.
      if (!anyPainting() && ROOT.getAttribute('data-kakao-theme') === theme) unpaint();
      this._apply(theme, {
        animate: options.animate !== false,
        x: options.x,
        y: options.y,
        source: options.source || 'api',
      });
      if (options.source === 'user') this._announce(fill(KakaoDaylightSwitch.texts.announceTheme, { theme: this._themeLabel(theme) }));
      this._sync();
    }

    next(options = {}) {
      if (!this._connected) { this._pending.push({ method: 'next', args: [options] }); return; }
      const step = this._nextStep();
      if (step === 'auto') this.setAuto(true, options);
      else this.setTheme(step.value, options);
    }

    locate() {
      const texts = KakaoDaylightSwitch.texts;
      if (!this._connected) return Promise.resolve(false);
      const geo = typeof navigator !== 'undefined' ? navigator.geolocation : null;
      const fallback = () => (this._location && this._location.source === 'attribute' ? texts.fallbackAttribute : texts.fallbackTimezone);
      if (!geo || !window.isSecureContext) {
        this._fail(fill(texts.unsupported, { fallback: fallback() }));
        return Promise.resolve(false);
      }
      this._locating = true;
      this._announce(texts.locating);
      return new Promise((resolve) => {
        geo.getCurrentPosition((pos) => {
          this._locating = false;
          const round = (n) => Math.round(n * 10) / 10;
          const coords = { latitude: round(pos.coords.latitude), longitude: round(pos.coords.longitude) };
          storage.set(this._locationKey(), JSON.stringify(coords));
          this._shared = coords; // also without storage, for this page
          this._locationNote = '';
          this._setLocation(this._resolveLocation());
          this._announce(fill(texts.located, coords));
          this._reopen();
          resolve(true);
        }, (err) => {
          this._locating = false;
          const key = err && err.code === 1 ? 'denied' : err && err.code === 3 ? 'timeout' : 'unavailable';
          this._fail(fill(texts[key], { fallback: fallback() }));
          resolve(false);
        }, { enableHighAccuracy: false, maximumAge: HOUR, timeout: 15000 });
      });
    }

    forgetLocation() {
      if (!this._connected) { this._pending.push({ method: 'forgetLocation', args: [] }); return; }
      storage.remove(this._locationKey());
      this._shared = null;
      this._locationNote = '';
      this._setLocation(this._resolveLocation());
      this._announce(KakaoDaylightSwitch.texts.forgotten);
    }

    refresh() {
      if (this._connected) this._update('api');
    }

    open() { if (this._connected) { this._buildMenu(); this._menu.open(this._more); } }
    close() { if (this._menu.isOpen) this._menu.close(); }
    toggle() { if (this._menu.isOpen) this.close(); else this.open(); }

    /* -------------------------- State -------------------------- */

    _themeKey() {
      const key = this.getAttribute('storage-key');
      return key === null ? DEFAULT_KEY : key.trim();
    }
    /** Remember the mode, and pass it to the other switches under the same key. */
    _storeMode() {
      const key = this._modeKey();
      storage.set(key, this._auto ? 'auto' : 'manual');
      if (!key) return;
      instances.forEach((other) => {
        if (other === this || other._modeKey() !== key || other._auto === this._auto) return;
        other._auto = this._auto;
        other._fire('auto-change', { auto: other._auto, previous: !other._auto, source: 'storage' });
        other._sync();
      });
    }

    _modeKey() { const k = this._themeKey(); return k ? `${k}-daylight` : ''; }
    _locationKey() { const k = this._themeKey(); return k ? `${k}-location` : ''; }

    _parseJson(name) {
      const raw = this.getAttribute(name);
      if (!raw) return null;
      try { return JSON.parse(raw); } catch (err) {
        console.error(`<${TAG_NAME}> failed to parse ${name} as JSON:`, err);
        return null;
      }
    }

    _readPhases() {
      const map = this._parseJson('phases');
      this._phases = { ...DEFAULT_PHASES };
      if (map && typeof map === 'object' && !Array.isArray(map)) {
        PHASE_NAMES.forEach((p) => { if (typeof map[p] === 'string' && map[p]) this._phases[p] = map[p]; });
      }
      if (!this.hasAttribute('list-data')) this._readThemes();
    }

    _readThemes() {
      const list = this._parseJson('list-data');
      let themes = (Array.isArray(list) ? list : [])
        .map((t) => (typeof t === 'string' ? { value: t } : t))
        .filter((t) => t && t.value != null && String(t.value));
      if (!themes.length) {
        const seen = new Set();
        themes = PHASE_NAMES.map((p) => this._phases[p]).filter((v) => !seen.has(v) && seen.add(v)).map((value) => ({ value }));
      }
      this._themes = themes.map((t) => {
        const value = String(t.value);
        return {
          value,
          label: t.label != null ? String(t.label) : cap(value),
          icon: PHASE_NAMES.includes(t.icon) ? t.icon : null,
        };
      });
    }

    _readAuto() {
      const stored = storage.get(this._modeKey());
      if (stored === 'auto' || stored === 'manual') { this._auto = stored === 'auto'; return; }
      const attr = this.getAttribute('auto');
      this._auto = attr === null || !FALSEY.includes(attr.trim().toLowerCase());
    }

    _resolveLocation() {
      let shared = this._shared || null;
      const raw = storage.get(this._locationKey());
      if (raw) {
        try {
          const c = JSON.parse(raw);
          if (Number.isFinite(c.latitude) && Number.isFinite(c.longitude)) shared = c;
        } catch (err) { /* ignore a broken entry */ }
      }
      if (shared) return { latitude: shared.latitude, longitude: shared.longitude, source: 'geolocation' };
      const lat = parseFloat(this.getAttribute('latitude'));
      const lon = parseFloat(this.getAttribute('longitude'));
      if (Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) {
        return { latitude: lat, longitude: lon, source: 'attribute' };
      }
      return { ...estimateLocation(), source: 'timezone' };
    }

    _setLocation(loc) {
      const prev = this._location;
      this._location = loc;
      if (!prev || prev.latitude !== loc.latitude || prev.longitude !== loc.longitude || prev.source !== loc.source) {
        this._fire('location-change', { latitude: loc.latitude, longitude: loc.longitude, source: loc.source, previous: prev ? prev.source : null });
      }
      this._update('location');
    }

    /** Recompute the phase, apply its theme in auto mode, and set the timer for the next boundary. */
    _update(source, options = {}) {
      if (!this._connected) return;
      clearTimeout(this._timer);
      const loc = this._location || (this._location = this._resolveLocation());
      const now = this._previewDate || new Date();
      const { phase, next } = phaseAt(now, loc.latitude, loc.longitude);
      const previous = this._phase;
      this._phase = phase;
      if (previous && previous !== phase) {
        this._fire('phase-change', { phase, previous, theme: this._phases[phase], source });
      }
      let blended = false;
      if (this._auto || this._previewDate) {
        blended = this._blendOn() && this._paintBlend(now, options);
        if (!blended) {
          if (!anyPainting()) unpaint();
          // Snapping: at load at once; by the clock a gentle fade; by a click the ripple.
          let mode = 'fade';
          if (source === 'init') mode = 'instant';
          if (options.animate === true) mode = 'ripple';
          if (options.animate === false) mode = 'instant';
          this._apply(this._phases[phase], { mode, x: options.x, y: options.y, source: 'daylight' });
        }
      }
      if (this._previewDate) { this._sync(); return; } // a preview stands still
      let wait = next ? Math.min(MAX_WAIT, Math.max(1000, next - now + 1000)) : MAX_WAIT;
      // Painting: about once a minute while the page is seen (visibilitychange catches up).
      if (blended && document.visibilityState !== 'hidden') wait = Math.min(wait, BLEND_STEP);
      this._timer = setTimeout(() => this._update('timer'), wait);
      this._sync();
    }

    /** Apply a theme through the theme switch's page-level API (waits for it to be defined). */
    _apply(theme, { mode, animate, x, y, source, storageKey }) {
      const api = themeApi();
      if (!api) {
        customElements.whenDefined('kakao-theme-switch').then(() => {
          if (this._connected) this._apply(theme, { mode: 'instant', source, storageKey });
        });
        return;
      }
      if (!mode) mode = animate ? 'ripple' : 'instant';
      let px = x;
      let py = y;
      if (mode === 'ripple' && !(Number.isFinite(px) && Number.isFinite(py))) {
        const r = this._main.getBoundingClientRect();
        px = r.left + r.width / 2;
        py = r.top + r.height / 2;
      }
      api.setTheme(theme, {
        animate: mode === 'ripple' && !reducedMotion(),
        fade: mode === 'fade',
        x: px,
        y: py,
        storageKey: storageKey === undefined ? this._themeKey() : storageKey,
        source,
      });
    }

    _blendOn() {
      const value = this.getAttribute('blend');
      return value === null || !FALSEY.includes(value.trim().toLowerCase());
    }

    /**
     * Paint the daylight colours of a moment: through the nearest anchor theme
     * (set on <html> first when it changes; the colours land with it) and the
     * blend. false when the page's themes can't be read: the caller snaps.
     */
    _paintBlend(date, options = {}) {
      if (painter.preview && painter.preview !== this) return true; // a preview owns the page
      const anchors = readAnchors(this._phases);
      if (!anchors) return false;
      const loc = this._location;
      const result = colorsAt(sunElevation(date, loc.latitude, loc.longitude), anchors);
      const theme = this._phases[result.anchor];
      if (ROOT.getAttribute('data-kakao-theme') === theme) {
        painter.pending = null;
        paint(result, theme);
        return true;
      }
      painter.pending = { result, theme };
      if (!themeApi()) {
        ROOT.setAttribute('data-kakao-theme', theme); // the observer paints
        return true;
      }
      this._apply(theme, {
        mode: options.animate === true ? 'ripple' : 'instant',
        x: options.x,
        y: options.y,
        source: 'daylight',
        storageKey: this._previewDate ? '' : undefined,
      });
      return true;
    }

    /**
     * Demo hook, not public API: paint the daylight of another moment (a Date),
     * or null to go back to now. While it runs, no other switch paints.
     */
    _preview(date) {
      if (!this._connected) return;
      if (date) {
        if (painter.preview !== this) this._previewRestore = ROOT.getAttribute('data-kakao-theme');
        painter.preview = this;
        this._previewDate = new Date(date);
        this._update('api', { animate: false });
        return;
      }
      if (!this._previewDate) return;
      this._previewDate = null;
      if (painter.preview === this) painter.preview = null;
      if (!anyPainting()) {
        unpaint();
        const restore = this._previewRestore;
        const api = themeApi();
        if (restore && api) api.setTheme(restore, { animate: false, storageKey: '', source: 'daylight' });
        else if (!restore) { ROOT.removeAttribute('data-kakao-theme'); ROOT.removeAttribute('data-bs-theme'); }
      }
      instances.forEach((el) => el._update('api', { animate: false }));
    }

    /* The ring: auto → theme 1 → … → theme n → auto. */
    _nextStep() {
      if (this._auto) return this._themes[0] || 'auto';
      const i = this._themes.findIndex((t) => t.value === currentTheme());
      if (i < 0) return this._themes[0] || 'auto';
      return i + 1 < this._themes.length ? this._themes[i + 1] : 'auto';
    }

    _themeLabel(value) {
      const t = this._themes.find((x) => x.value === value);
      return t ? t.label : cap(value);
    }

    _phaseLabel() {
      return KakaoDaylightSwitch.texts.phases[this._phase] || '';
    }

    /** The glyph of a theme: its own icon, the phase it stands for, else its colour scheme. */
    _iconOf(value) {
      const t = this._themes.find((x) => x.value === value);
      if (t && t.icon) return t.icon;
      const phase = PHASE_NAMES.find((p) => this._phases[p] === value);
      if (phase) return phase;
      return /dark/.test(getComputedStyle(ROOT).colorScheme || '') ? 'night' : 'day';
    }

    /* -------------------------- Rendering -------------------------- */

    _syncLabel() {
      const label = this.getAttribute('label') || KakaoDaylightSwitch.texts.label;
      this._group.setAttribute('aria-label', label);
      this._menu.setAttribute('label', KakaoDaylightSwitch.texts.menu);
      this._more.setAttribute('aria-label', KakaoDaylightSwitch.texts.options);
      this._more.title = KakaoDaylightSwitch.texts.options;
    }

    _sync() {
      if (!this._connected) return;
      const texts = KakaoDaylightSwitch.texts;
      const disabled = this.hasAttribute('disabled');
      this._main.disabled = disabled;
      this._more.disabled = disabled;
      if (disabled && this._menu.isOpen) this._menu.close();
      const theme = currentTheme();
      const following = this._auto || !!this._previewDate;
      this._main.dataset.icon = following ? this._phase || 'day' : this._iconOf(theme);
      this._main.toggleAttribute('data-auto', following);
      const state = following ? fill(texts.stateAuto, { phase: this._phaseLabel().toLowerCase() }) : this._themeLabel(theme);
      this._labelEl.textContent = following ? this._phaseLabel() : this._themeLabel(theme);
      const step = this._nextStep();
      const action = step === 'auto' ? texts.actionAuto : fill(texts.actionTheme, { theme: step.label.toLowerCase() });
      const name = `${state}, ${action}`;
      this._main.setAttribute('aria-label', name);
      this._main.title = cap(action);
      if (!this._menu.isOpen) this._buildMenu();
    }

    _formatTime(date) {
      if (!date) return '';
      try {
        // The visitor's own clock format (12 or 24 hours), not the page's language.
        return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(date);
      } catch (err) {
        return date.toTimeString().slice(0, 5);
      }
    }

    _buildMenu() {
      const texts = KakaoDaylightSwitch.texts;
      const loc = this._location || this._resolveLocation();
      const times = sunTimes(new Date(), loc.latitude, loc.longitude);
      const phase = this._phaseLabel();
      let heading;
      if (times.polar === 'day') heading = fill(texts.polarDay, { phase });
      else if (times.polar === 'night') heading = fill(texts.polarNight, { phase });
      else {
        heading = fill(texts.sunTimes, {
          phase,
          sunrise: this._formatTime(times.sunrise) || '–',
          sunset: this._formatTime(times.sunset) || '–',
        });
      }
      let where;
      if (this._locationNote) where = this._locationNote;
      else if (this._locating) where = texts.locating;
      else if (loc.source === 'geolocation') where = fill(texts.locationDevice, loc);
      else if (loc.source === 'attribute') where = texts.locationAttribute;
      else where = texts.locationTimezone;
      const theme = currentTheme();
      const locationItems = [{ label: texts.useLocation, value: 'locate', disabled: this._locating }];
      if (loc.source === 'geolocation') locationItems.push({ label: texts.forgetLocation, value: 'forget' });
      this._menu.items = [
        { group: heading, items: [{ type: 'checkbox', label: texts.auto, value: 'auto', checked: this._auto }] },
        '-',
        {
          group: texts.themes,
          items: this._themes.map((t) => ({
            type: 'radio', name: 'theme', label: t.label, value: `theme:${t.value}`, checked: !this._auto && t.value === theme,
          })),
        },
        '-',
        { group: where, items: locationItems },
      ];
    }

    /** Reopen the menu to show a result, when focus is still on the chevron. */
    _reopen() {
      if (this.shadowRoot.activeElement === this._more && !this._menu.isOpen) this.open();
      else this._sync();
    }

    _fail(message) {
      this._locationNote = message;
      this._announce(message);
      this._sync();
      this._reopen();
    }

    _announce(text) {
      this._statusEl.textContent = '';
      // A fresh node so the same message is announced again.
      requestAnimationFrame(() => { this._statusEl.textContent = text; });
    }

    _fire(name, detail) {
      this.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true, detail }));
    }

    /* -------------------------- Events -------------------------- */

    _onMainClick(e) {
      if (this.hasAttribute('disabled')) return;
      const fromPointer = e.detail > 0 && (e.clientX || e.clientY);
      this.next({ x: fromPointer ? e.clientX : undefined, y: fromPointer ? e.clientY : undefined, source: 'user' });
    }

    /* Fresh items (times, checks) right before the menu opens; never while it is open. */
    _onMoreIntent(e) {
      if (e.type === 'keydown' && !['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) return;
      if (!this._menu.isOpen) this._buildMenu();
    }

    _onMenuSelect(e) {
      const { value, checked } = e.detail || {};
      const r = this._more.getBoundingClientRect();
      const at = { x: r.left + r.width / 2, y: r.top + r.height / 2, source: 'user' };
      if (value === 'auto') this.setAuto(typeof checked === 'boolean' ? checked : !this._auto, at);
      else if (value === 'locate') this.locate();
      else if (value === 'forget') this.forgetLocation();
      else if (typeof value === 'string' && value.startsWith('theme:')) this.setTheme(value.slice(6), at);
    }

    /* A theme picked anywhere else (another switch, a picker, a page script) ends auto mode. */
    _onThemeChange(e) {
      const d = e.detail || {};
      if (!this._auto || d.source === 'daylight' || d.source === 'storage') return;
      this._auto = false;
      this._storeMode();
      this._fire('auto-change', { auto: false, previous: true, source: 'theme' });
      if (!anyPainting()) unpaint(); // (when the pick was the theme already on <html>)
      this._sync();
    }

    _onVisible() {
      if (document.visibilityState === 'visible') this._update('visibility');
    }

    _onStorage(e) {
      if (!e.key) return;
      if (e.key === this._modeKey()) {
        const was = this._auto;
        this._readAuto();
        if (was !== this._auto) this._fire('auto-change', { auto: this._auto, previous: was, source: 'storage' });
        this._update('api', { animate: false });
      } else if (e.key === this._locationKey()) {
        this._setLocation(this._resolveLocation());
      }
    }
  }

  KakaoDaylightSwitch.texts = {
    label: 'Theme',
    menu: 'Daylight and theme',
    options: 'Daylight and theme options',
    auto: 'Auto (follow daylight)',
    themes: 'Theme',
    phases: { day: 'Day', golden: 'Golden hour', twilight: 'Twilight', night: 'Night' },
    stateAuto: 'Daylight, {phase}',
    actionTheme: 'switch to {theme} theme',
    actionAuto: 'follow daylight',
    sunTimes: '{phase} · sunrise {sunrise}, sunset {sunset}',
    polarDay: '{phase} · the sun does not set today',
    polarNight: '{phase} · the sun does not rise today',
    locationTimezone: 'Location: estimated from your time zone',
    locationAttribute: 'Location: set by this page',
    locationDevice: 'Location: your device ({latitude}°, {longitude}°)',
    useLocation: 'Use my location',
    forgetLocation: 'Forget my location',
    locating: 'Finding your location…',
    located: 'Using your location ({latitude}°, {longitude}°)',
    forgotten: 'Location forgotten',
    denied: 'Location not shared: using {fallback}',
    unavailable: 'Location unavailable: using {fallback}',
    timeout: 'Location took too long: using {fallback}',
    unsupported: 'This page cannot ask for your location: using {fallback}',
    fallbackTimezone: 'your time zone',
    fallbackAttribute: 'the page’s location',
    announceAuto: 'Following daylight: {phase}',
    announceTheme: '{theme} theme',
  };
  KakaoDaylightSwitch.sunTimes = sunTimes;
  KakaoDaylightSwitch.phaseAt = phaseAt;
  KakaoDaylightSwitch.estimateLocation = estimateLocation;
  KakaoDaylightSwitch.colorsAt = colorsAt;

  /** The first frame (see FIRST_FRAME), for tools/export-first-frames.js. */
  KakaoDaylightSwitch.firstFrame = () => FIRST_FRAME.trim();
  KakaoDaylightSwitch.shadowRootOptions = { delegatesFocus: true }; // the frame's shadowrootdelegatesfocus

  customElements.define(TAG_NAME, KakaoDaylightSwitch);
})();
