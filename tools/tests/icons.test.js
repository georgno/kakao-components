'use strict';
/* tools/icons.js: the site's Font Awesome subset (list, stylesheet, font). */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { FILES, scan, build, fontCodepoints, sourceFiles } = require('../icons');

const ROOT = path.join(__dirname, '../..');
const FA_CSS = fs.readFileSync(path.join(ROOT, FILES.css), 'utf8');
const SOLID = fontCodepoints(fs.readFileSync(path.join(ROOT, FILES.ttf)));
const sub = (html) => build([['page.html', html]], FA_CSS, SOLID);

test('the committed subset is up to date (every icon the site names is in it)', () => {
  const r = spawnSync(process.execPath, [path.join(ROOT, 'tools/icons.js'), '--check'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
});

test('the subset font maps exactly the listed codepoints (read without Python)', () => {
  const list = JSON.parse(fs.readFileSync(path.join(ROOT, FILES.list), 'utf8'));
  const font = [...fontCodepoints(fs.readFileSync(path.join(ROOT, FILES.woff2)))].map((c) => c.toString(16)).sort();
  assert.deepEqual(font, list.codepoints);
  assert.deepEqual([...new Set([...Object.values(list.icons), '6f'])].sort(), list.codepoints, 'the icons plus "o" (the hinting reference)');
});

test('an icon named in markup, an attribute or a script string is kept, aliases too', () => {
  const r = sub(`<i class="fas fa-gear"></i><kakao-button icon="fas fa-search"></kakao-button>
    <script>iconButton('fas fa-magnifying-glass', 'Find')</script>`);
  assert.deepEqual(r.errors, []);
  assert.match(r.css, /^\.fa-gear:before\{content:"\\f013"\}$/m);
  assert.match(r.css, /^\.fa-magnifying-glass:before,\.fa-search:before\{content:"\\f002"\}$/m);
  assert.deepEqual(r.codepoints, ['6f', 'f002', 'f013']);
  assert.doesNotMatch(r.css, /fa-house/);
});

test('only the classes the sources use are kept; the font face points at the subset', () => {
  const r = sub('<i class="fas fa-gear fa-spin"></i>');
  assert.match(r.css, /^\.fas\{font-weight:900\}$/m);
  assert.match(r.css, /^\.fa-spin\{/m);
  assert.match(r.css, /^@keyframes fa-spin\{/m);
  assert.doesNotMatch(r.css, /fa-beat|\.far|\.fab|fa-brands|\.sr-only|fa-regular-400/);
  assert.match(r.css, /@font-face\{font-family:"Font Awesome 6 Free";[^}]*font-weight:900;font-display:block;src:url\(\.\.\/webfonts\/fa-solid-subset\.woff2\) format\("woff2"\)\}/);
  assert.equal((r.css.match(/@font-face/g) || []).length, 1);
  assert.match(r.css, /^\/\*!\n \* Font Awesome Free [\d.]+ .*\n \* License - .*CC BY 4\.0.*SIL OFL 1\.1/m, 'the licence header stays');
});

test('a file path is not an icon class', () => {
  assert.deepEqual([...scan([['a.js', "const f = 'vendor/fontawesome/webfonts/fa-solid-subset.woff2';"]]).tokens.keys()], []);
  assert.deepEqual([...scan([['a.html', '<i class="fas fa-gear">']]).tokens.keys()], ['fa-gear']);
});

test('"fa" and "far" count only next to an fa-* class in one string, not as words', () => {
  assert.deepEqual(scan([['a.html', 'as far as I know <i class="fas fa-gear">']]).prefixes, new Set(['fas']));
  const r = sub('<p>so far</p><i class="fas fa-gear"></i>');
  assert.doesNotMatch(r.css, /\.far/);
});

test('a token that is no icon or class, and a brand icon, are errors', () => {
  assert.match(sub('<i class="fas fa-gera"></i>').errors.join('\n'), /fa-gera is not a Font Awesome icon or class, in page\.html/);
  assert.match(sub('<i class="fab fa-github"></i>').errors.join('\n'), /fa-github is not in the solid font/);
});

test('custom properties (--fa-*) are no icons; a :root block is kept when one is read', () => {
  assert.deepEqual(sub('<style>i{font:var(--fa-font-solid)}</style>').errors, []);
  assert.match(sub('<style>i{font:var(--fa-font-solid)}</style>').css, /--fa-font-solid:/);
  assert.doesNotMatch(sub('<i class="fas fa-gear"></i>').css, /:root/);
});

test('the scan covers the published sources, not the vendored copy', () => {
  const files = sourceFiles(ROOT).map(([f]) => f);
  assert.ok(files.includes('index.html'));
  assert.ok(files.includes('shared/construction.js'));
  assert.ok(files.includes('components/button/demo.html'));
  assert.ok(!files.some((f) => f.startsWith('shared/vendor/')));
});
