'use strict';
/*
 * kakao-daylight-switch's sun math (the block between @sun:start and @sun:end
 * in daylight-switch.js, free of DOM), run in node: sunrise and sunset against
 * published times, polar day and night, the phase bounds and the time-zone
 * estimate.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const SRC = fs.readFileSync(path.join(__dirname, '../../components/daylight-switch/daylight-switch.js'), 'utf8');
const block = /\/\* @sun:start[^\n]*\n([\s\S]*?)\/\* @sun:end \*\//.exec(SRC);
assert.ok(block, 'daylight-switch.js has a @sun:start … @sun:end block');
const sun = new Function(`${block[1]} return { sunElevation, sunTimes, phaseAt, estimateLocation, PHASE_BOUNDS };`)();

const minutesApart = (a, b) => Math.abs(+a - +b) / 60000;
const near = (actual, expectedIso, label) => {
  assert.ok(actual, `${label}: expected ${expectedIso}, got null`);
  const d = minutesApart(actual, new Date(expectedIso));
  assert.ok(d <= 3, `${label}: ${actual.toISOString()} is ${d.toFixed(1)} min from ${expectedIso}`);
};

/* Published sunrise / sunset (timeanddate.com, NOAA), local midnight given as UTC. */
const PLACES = [
  { name: 'Greenwich, June solstice', lat: 51.4779, lon: 0, dayStart: '2024-06-20T23:00:00Z', sunrise: '2024-06-21T03:43:00Z', sunset: '2024-06-21T20:21:00Z' },
  { name: 'New York, December solstice', lat: 40.7128, lon: -74.006, dayStart: '2024-12-21T05:00:00Z', sunrise: '2024-12-21T12:16:00Z', sunset: '2024-12-21T21:32:00Z' },
  { name: 'Sydney, December solstice', lat: -33.8688, lon: 151.2093, dayStart: '2024-12-20T13:00:00Z', sunrise: '2024-12-20T18:41:00Z', sunset: '2024-12-21T09:05:00Z' },
];

for (const p of PLACES) {
  test(`sunrise and sunset: ${p.name}`, () => {
    const t = sun.sunTimes(new Date(p.dayStart), p.lat, p.lon, new Date(p.dayStart));
    near(t.sunrise, p.sunrise, 'sunrise');
    near(t.sunset, p.sunset, 'sunset');
    assert.equal(t.polar, null);
    // The ladder in order: dawn < sunrise < golden end < noon < golden start < sunset < dusk.
    const order = [t.dawn, t.sunrise, t.goldenEnd, t.noon, t.goldenStart, t.sunset, t.dusk].map(Number);
    assert.deepEqual(order, [...order].sort((a, b) => a - b));
  });
}

test('polar night in Tromsø: no sunrise, no sunset, never day', () => {
  const start = new Date('2024-12-20T23:00:00Z');
  const t = sun.sunTimes(start, 69.6492, 18.9553, start);
  assert.equal(t.sunrise, null);
  assert.equal(t.sunset, null);
  assert.equal(t.polar, 'night');
  for (let h = 0; h < 24; h++) {
    const { phase } = sun.phaseAt(new Date(+start + h * 3600000), 69.6492, 18.9553);
    assert.ok(phase === 'night' || phase === 'twilight', `hour ${h}: ${phase}`);
  }
});

test('polar day in Tromsø: no sunset, never night', () => {
  const start = new Date('2024-06-20T22:00:00Z');
  const t = sun.sunTimes(start, 69.6492, 18.9553, start);
  assert.equal(t.sunrise, null);
  assert.equal(t.sunset, null);
  assert.equal(t.polar, 'day');
  for (let h = 0; h < 24; h++) {
    const { phase } = sun.phaseAt(new Date(+start + h * 3600000), 69.6492, 18.9553);
    assert.ok(phase === 'day' || phase === 'golden', `hour ${h}: ${phase}`);
  }
});

test('phases follow the elevation bounds, and next is the following boundary', () => {
  const lat = 51.4779;
  const lon = 0;
  const start = new Date('2024-06-20T23:00:00Z');
  const t = sun.sunTimes(start, lat, lon, start);
  const at = (date, minutes) => sun.phaseAt(new Date(+date + minutes * 60000), lat, lon).phase;
  assert.equal(at(t.noon, 0), 'day');
  assert.equal(at(t.sunset, -5), 'golden');
  assert.equal(at(t.sunset, 5), 'twilight');
  assert.equal(at(t.dusk, 5), 'night');
  assert.equal(at(t.goldenStart, -5), 'day');
  const { phase, next } = sun.phaseAt(t.noon, lat, lon);
  assert.equal(phase, 'day');
  assert.ok(minutesApart(next, t.goldenStart) < 0.1, 'from noon the next boundary is the start of the golden hour');
  assert.ok(Math.abs(sun.sunElevation(t.sunset, lat, lon) - sun.PHASE_BOUNDS.golden) < 0.05);
});

test('time-zone estimate: longitude from the offset, latitude from the region', () => {
  assert.deepEqual(sun.estimateLocation({ timeZone: 'Europe/Berlin', offset: 60 }), { latitude: 50, longitude: 15 });
  assert.deepEqual(sun.estimateLocation({ timeZone: 'America/New_York', offset: -300 }), { latitude: 40, longitude: -75 });
  assert.deepEqual(sun.estimateLocation({ timeZone: 'America/Sao_Paulo', offset: -180 }), { latitude: -20, longitude: -45 });
  assert.deepEqual(sun.estimateLocation({ timeZone: 'Australia/Sydney', offset: 600 }), { latitude: -30, longitude: 150 });
  assert.deepEqual(sun.estimateLocation({ timeZone: 'Asia/Kolkata', offset: 330 }), { latitude: 30, longitude: 82.5 });
  assert.equal(sun.estimateLocation({ timeZone: 'UTC', offset: 0 }).latitude, 45);
});

/* ---- daylight colours (the @blend block) ---------------------------------- */

const themesCheck = require('../check-themes');
const blendBlock = /\/\* @blend:start[^\n]*\n([\s\S]*?)\/\* @blend:end \*\//.exec(SRC);
assert.ok(blendBlock, 'daylight-switch.js has a @blend:start … @blend:end block');
const blend = new Function(`${blendBlock[1]} return { colorsAt, ROLES, CONTRAST_PAIRS, ANCHORS };`)();

/* The anchors as the browser would read them: tokens.css, then the theme's block. */
const lightVars = themesCheck.lightTheme();
const namedThemes = themesCheck.namedThemes(fs.readFileSync(path.join(__dirname, '../../shared/themes.css'), 'utf8'));
function anchorOf(theme) {
  const vars = theme === 'light' ? lightVars : new Map([...lightVars, ...namedThemes.get(theme).vars]);
  const colors = {};
  blend.ROLES.forEach((role) => { colors[role] = vars.get(`--kakao-color-${role}`); });
  return { colors };
}
const anchorsFor = (phases) => Object.fromEntries(Object.entries(phases).map(([phase, theme]) => [phase, anchorOf(theme)]));
const DEFAULT_ANCHORS = { day: 'light', golden: 'beige', twilight: 'umber', night: 'dark' };

test('the blend checks the same pairs as tools/check-themes.js', () => {
  assert.deepEqual(blend.CONTRAST_PAIRS, themesCheck.PAIRS.map(([fg, bg, min]) => [fg, bg, min]));
  blend.ROLES.forEach((role) => assert.ok(lightVars.has(`--kakao-color-${role}`), `tokens.css defines ${role}`));
});

for (const night of ['dark', 'amoled', 'catppuccin', 'forest']) {
  test(`every pair passes at every 0.25° of a day (night: ${night})`, () => {
    const anchors = anchorsFor({ ...DEFAULT_ANCHORS, night });
    const failures = [];
    for (let h = -90; h <= 90; h += 0.25) {
      const { colors } = blend.colorsAt(h, anchors);
      const vars = new Map(Object.entries(colors).map(([role, hex]) => [`--kakao-color-${role}`, hex]));
      failures.push(...themesCheck.checkTheme(`${h}°`, vars).problems);
    }
    assert.deepEqual(failures, []);
  });
}

test('the anchors are the themes themselves, and surfaces move in small steps', () => {
  const anchors = anchorsFor(DEFAULT_ANCHORS);
  const at = (h) => blend.colorsAt(h, anchors);
  for (const [phase, h] of blend.ANCHORS) {
    const theme = DEFAULT_ANCHORS[phase];
    assert.equal(at(h).anchor, phase);
    assert.equal(at(h).colors.bg, anchorOf(theme).colors.bg.toLowerCase(), `${phase} at ${h}°`);
  }
  assert.equal(at(-40).colors.page, anchorOf('dark').colors.page.toLowerCase());
  assert.equal(at(50).colors.page, anchorOf('light').colors.page.toLowerCase());
  // Away from the one flip at dawn / dusk, a 0.25° step (a minute or two of
  // sun) changes no surface channel by more than 12 of 255 (golden to twilight is the steepest stretch).
  const flip = (a, b) => a.side !== b.side;
  for (let h = -20; h < 20; h += 0.25) {
    const a = at(h);
    const b = at(h + 0.25);
    if (flip(a, b)) continue;
    for (const role of ['page', 'bg', 'subtle']) {
      const ca = a.colors[role].match(/\w\w/g).map((x) => parseInt(x, 16));
      const cb = b.colors[role].match(/\w\w/g).map((x) => parseInt(x, 16));
      const step = Math.max(...ca.map((v, i) => Math.abs(v - cb[i])));
      assert.ok(step <= 12, `${role} jumps by ${step} between ${h}° and ${h + 0.25}°`);
    }
  }
});
