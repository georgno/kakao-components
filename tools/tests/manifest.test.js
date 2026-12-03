'use strict';
/* tools/manifest.js: header parsing, the manifest's shape and --check. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { build, defaultOf, entriesOf, enumOf, sectionsOf, ManifestError } = require('../manifest');

const ROOT = path.join(__dirname, '../..');
const manifest = build(ROOT);
const decl = (tag) => manifest.modules.flatMap((m) => m.declarations).find((d) => d.tagName === tag);

// entriesOf also returns each entry's line index (for problem reports); drop it to compare.
const plain = (entries) => entries.map(({ index, ...e }) => e);

test('entries: names, a type column, continuation lines, several names', () => {
  const e = plain(entriesOf([
    '  label         string   Visible label.',
    '                         Default "Value".',
    '  name · value · form   Form participation.',
    '  run(promiseOrFactory, { successHold? })   loading → success',
    '  A prose line that is not an entry.',
  ]));
  assert.deepEqual(e[0], { names: ['label'], type: 'string', description: 'Visible label. Default "Value".' });
  assert.deepEqual(e[1].names, ['name', 'value', 'form']);
  assert.deepEqual(e[2].names, ['run(promiseOrFactory, { successHold? })']);
  assert.equal(e.length, 3);
});

test('entries: several names with the description on the next lines', () => {
  const e = plain(entriesOf([
    '  name · required · disabled',
    '                  Form participation.',
    '  size            sm · md (default) · lg',
  ]));
  assert.deepEqual(e[0], { names: ['name', 'required', 'disabled'], description: 'Form participation.' });
  assert.deepEqual(e[1].names, ['size']);
});

test('allowed values and the default come from "a · b (default) · c"', () => {
  assert.deepEqual(enumOf('sm · md (default) · lg: bar height'), { values: ['sm', 'md', 'lg'], default: 'md' });
  assert.deepEqual(enumOf('"click" | "hover" | "manual"'), { values: ['click', 'hover', 'manual'], default: null });
  assert.equal(enumOf('Visible label above the field.'), null);
  assert.deepEqual(enumOf('1 (default) · 0.5: 0.5 for half symbols'), { values: ['1', '0.5'], default: '1' });
});

test('every component is in the manifest with its files and dependencies', () => {
  const dirs = fs.readdirSync(path.join(ROOT, 'components')).filter((n) => fs.existsSync(path.join(ROOT, 'components', n, `${n}.js`)));
  assert.equal(manifest.modules.length, dirs.length);
  assert.equal(manifest.schemaVersion, '2.1.0');
  assert.deepEqual(decl('kakao-toast').kakao.requires, ['kakao-stack', 'kakao-alert']);
  assert.deepEqual(decl('kakao-tabs').kakao.css, ['components/tabs/tabs.css']);
  assert.equal(decl('kakao-table').kakao.lightDom, true);
  assert.equal(decl('kakao-badge').kakao.lightDom, false);
  assert.equal(decl('kakao-toast').kakao.lightDom, false, 'toast renders into the shadow root of kakao-stack, which it extends');
  assert.deepEqual(decl('kakao-toast').kakao.css, []);
  assert.deepEqual(decl('kakao-badge').kakao.frames, ['components/badge/badge.frame.html']);
  assert.deepEqual(decl('kakao-table').kakao.frames, []);
  assert.deepEqual(decl('kakao-setting').kakao.frames, ['components/settings-group/setting.frame.html', 'components/settings-group/settings-group.frame.html']);
  assert.ok(decl('kakao-tab'), 'second tags of a file are declared too');
});

test('attributes, events, members and CSS properties are read', () => {
  const badge = decl('kakao-badge');
  assert.equal(badge.attributes.find((a) => a.name === 'tone').default, "'neutral'");
  assert.ok(badge.cssProperties.some((p) => p.name === '--kakao-badge-radius'));
  assert.ok(decl('kakao-button').members.some((m) => m.kind === 'method' && m.name === 'run'));
  assert.ok(decl('kakao-tabs').events.some((e) => e.name === 'tab-change' && /controls/.test(e.type.text)));
});

test('plain defaults are read: "(default 600)", "Default 1.", "Default \"Close\"."', () => {
  const attr = (tag, name) => decl(tag).attributes.find((a) => a.name === name);
  assert.equal(attr('kakao-animated-number', 'duration').default, '600');
  assert.equal(attr('kakao-slider', 'min').default, '0');
  assert.equal(attr('kakao-slider', 'max').default, '100');
  assert.equal(attr('kakao-slider', 'step').default, '1');
  assert.equal(attr('kakao-toast', 'max').default, '3');
  assert.equal(attr('kakao-toast', 'label').default, "'Notifications'");
  assert.equal(attr('kakao-meter', 'min').default, undefined, '"default 0 and 1" is prose');
  assert.equal(attr('kakao-password-input', 'list-data').default, undefined, "a JSON field's default is not the attribute's");
  assert.equal(defaultOf('Rows per page, default 20. "0": no paging.'), '20');
  assert.equal(defaultOf('Default: the current year.'), null);
});

test('STATIC entries are static members, TRIGGERS entries are kakao.triggers', () => {
  const tip = decl('kakao-tooltip');
  assert.ok(tip.members.some((m) => m.static && m.kind === 'method' && m.name === 'show' && m.parameters.length === 3));
  assert.ok(tip.members.some((m) => m.static && m.kind === 'field' && m.name === 'delays'));
  assert.deepEqual(tip.kakao.triggers.map((t) => t.name), ['tooltip-ready']);
  assert.ok(decl('kakao-toast').members.some((m) => m.static && m.name === 'show'));
  assert.ok(decl('kakao-toast').members.some((m) => !m.static && m.name === 'dismiss'));
  assert.equal(decl('kakao-toc').kakao.triggers[0].detail, '{ id, title }');
  assert.equal(decl('kakao-badge').kakao.triggers, undefined);
});

test('a static entry on another class is reported', () => {
  const problems = [];
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'manifest-'));
  fs.cpSync(path.join(ROOT, 'components'), path.join(dir, 'components'), { recursive: true });
  fs.cpSync(path.join(ROOT, 'shared'), path.join(dir, 'shared'), { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'index.html'), path.join(dir, 'index.html'));
  const f = path.join(dir, 'components/toc/toc.js');
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(' *  KakaoToc.texts  ', ' *  KakaoOther.texts  '));
  build(dir, problems);
  assert.ok(problems.some((p) => /KakaoOther\.texts" is not on KakaoToc/.test(p.message)), JSON.stringify(problems));
});

test('--check passes on a fresh file and fails on a stale one', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'manifest-'));
  fs.cpSync(path.join(ROOT, 'components'), path.join(dir, 'components'), { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'index.html'), path.join(dir, 'index.html'));
  fs.mkdirSync(path.join(dir, 'shared'));
  fs.copyFileSync(path.join(ROOT, 'shared/tokens.css'), path.join(dir, 'shared/tokens.css'));
  const run = (...a) => spawnSync(process.execPath, [path.join(ROOT, 'tools/manifest.js'), '--root', dir, ...a], { encoding: 'utf8' });
  assert.equal(run().status, 0);
  assert.equal(run('--check').status, 0);
  const f = path.join(dir, 'components/badge/badge.js');
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(' *  outline   ', ' *  outlined  '));
  const r = run('--check');
  assert.equal(r.status, 1);
  assert.match(r.stderr, /out of date/);
});

/* ---- header problems the parser would otherwise skip: every run stops ---- */

const reported = (fn) => {
  const out = [];
  fn((index, message) => out.push({ index, message }));
  return out;
};

test('strict: an indented line that is no entry is reported, prose at indent 0 is not', () => {
  const r = reported((report) => entriesOf([
    '  indeterminate Partial state (one space).',
    '  checkValidity() · reportValidity() · validity · validationMessage · form',
    'Calls made before the element is connected are queued.',
    '  label         Visible label.',
  ], report));
  assert.deepEqual(r.map((p) => p.index), [0, 1]);
  assert.match(r[0].message, /not an entry/);
});

test('strict: a section title over two lines and an inline API heading are reported', () => {
  const dash = '-'.repeat(30);
  const r = reported((report) => sectionsOf([
    dash, 'EVENTS (all bubble, all composed - they cross the Shadow DOM', 'boundary so ordinary listeners work)', dash,
    '  kakao-popover-open   Fired after the popover opens.',
    '',
    'PROPERTIES: items (get / set).',
  ], report));
  assert.equal(r.length, 2);
  assert.match(r[0].message, /spans two lines/);
  assert.match(r[1].message, /API heading outside a dashed title/);
});

test('strict: every header in the repo follows the format', () => {
  const problems = [];
  build(ROOT, problems);
  assert.deepEqual(problems.map((p) => `${p.file}:${p.line} ${p.message}`), []);
});

test('every run names the file and line of an old title, a comma name and a name of the wrong kind, and stops', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'manifest-strict-'));
  fs.cpSync(path.join(ROOT, 'components'), path.join(dir, 'components'), { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'index.html'), path.join(dir, 'index.html'));
  fs.mkdirSync(path.join(dir, 'shared'));
  fs.copyFileSync(path.join(ROOT, 'shared/tokens.css'), path.join(dir, 'shared/tokens.css'));
  const run = (...a) => spawnSync(process.execPath, [path.join(ROOT, 'tools/manifest.js'), '--root', dir, ...a], { encoding: 'utf8' });
  assert.equal(run('--strict').status, 0);
  assert.equal(run().status, 0);
  const f = path.join(dir, 'components/meter/meter.js');
  let src = fs.readFileSync(f, 'utf8');
  src = src.replace(' *  min · max   The range', ' *  min, max    The range');
  src = src.replace(/\n \* PROPERTIES\n/, '\n * PUBLIC API\n');
  fs.writeFileSync(f, src);
  const line = src.split('\n').findIndex((l) => l === ' * PUBLIC API') + 1;
  const r = run('--strict');
  assert.equal(r.status, 1);
  assert.match(r.stderr, /components\/meter\/meter\.js/);
  assert.match(r.stderr, new RegExp(`  ${line}: section title "PUBLIC API" is not canonical`));
  assert.match(r.stderr, /"min, max" is not an attribute name \(join names with " · ", not ", "\)/);
  const before = fs.readFileSync(path.join(dir, 'custom-elements.json'), 'utf8');
  const plainRun = run();
  assert.equal(plainRun.status, 1, 'the default run stops on a header problem');
  assert.match(plainRun.stderr, /PUBLIC API/);
  assert.equal(fs.readFileSync(path.join(dir, 'custom-elements.json'), 'utf8'), before, 'and writes nothing');
  assert.equal(run('--check').status, 1);
});

test('build() without a problems array throws a ManifestError on an alias title', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'manifest-alias-'));
  fs.cpSync(path.join(ROOT, 'components'), path.join(dir, 'components'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'shared'));
  fs.copyFileSync(path.join(ROOT, 'shared/tokens.css'), path.join(dir, 'shared/tokens.css'));
  const f = path.join(dir, 'components/switch-group/switch-group.js');
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/\n \* METHODS\n/, '\n * PUBLIC METHODS\n'));
  assert.throws(() => build(dir), (e) => e instanceof ManifestError && /switch-group\.js:\d+: section title "PUBLIC METHODS" is not canonical/.test(e.message));
});
