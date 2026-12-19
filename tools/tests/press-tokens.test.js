'use strict';
/*
 * Everything you press shares one press: the squash and bounce numbers live
 * in shared/tokens.css (--kakao-press-*, --kakao-ease-press/-release) and
 * components read them, so a theme changes every press at once. A component
 * that presses must name the tokens, not its own numbers.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '../..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

const TOKENS = ['--kakao-press-scale', '--kakao-press-duration', '--kakao-release-duration', '--kakao-ease-press', '--kakao-ease-release'];
const PRESSING = ['components/button/button.js', 'components/copy-button/copy-button.js', 'components/audio-player/audio-player.js'];

test('the press tokens are defined in shared/tokens.css', () => {
  const css = read('shared/tokens.css');
  for (const t of [...TOKENS, '--kakao-press-icon-scale', '--kakao-ring-width']) assert.match(css, new RegExp(`${t}\\s*:`), t);
});

for (const file of PRESSING) {
  test(`${file} reads the press tokens`, () => {
    const src = read(file);
    for (const t of TOKENS) assert.ok(src.includes(t), `${file} does not read ${t}`);
  });
}

test('icon pulses read the icon press token', () => {
  assert.ok(read('components/audio-player/audio-player.js').includes('--kakao-press-icon-scale'));
});
