'use strict';
// Every component in custom-elements.json has a row in the styleguide's
// component audit (styleguide.html#audit). The row's first cell is the
// display name: the tag without "kakao-", dashes as spaces, first letter
// capitalised (kakao-aside-menu → "Aside menu"), unless NAMES says otherwise.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..', '..');

// Tags whose audit row uses another name: child elements share their parent's row.
const NAMES = {
  'kakao-avatar-group': 'Avatar',
  'kakao-setting': 'Settings group',
  'kakao-tab': 'Tabs',
};

const displayName = (tag) => {
  if (NAMES[tag]) return NAMES[tag];
  const s = tag.replace(/^kakao-/, '').replace(/-/g, ' ');
  return s[0].toUpperCase() + s.slice(1);
};

test('every component has a row in the styleguide audit', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'custom-elements.json'), 'utf8'));
  const tags = manifest.modules.flatMap((m) => m.declarations || [])
    .map((d) => d.tagName).filter(Boolean);
  const html = fs.readFileSync(path.join(ROOT, 'styleguide.html'), 'utf8');
  const audit = html.match(/<section id="audit">([\s\S]*?)<\/section>/);
  assert.ok(audit, 'styleguide.html has no <section id="audit">');
  const rows = new Set([...audit[1].matchAll(/<tr>\s*<td>([^<]+)<\/td>/g)].map((m) => m[1].trim()));
  const missing = tags.filter((t) => !rows.has(displayName(t)))
    .map((t) => `${t} (expected a row named "${displayName(t)}")`);
  assert.deepStrictEqual(missing, [], `Missing from styleguide.html#audit:\n  ${missing.join('\n  ')}`);
});
