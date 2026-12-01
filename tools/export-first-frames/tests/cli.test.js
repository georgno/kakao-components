'use strict';
/* tools/export-first-frames.js: the frame matches the component's own TEMPLATE
   source, --check catches a stale or missing frame. Runs on a temporary copy
   of components/ so the repo's frames are never touched. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '../../..');
const BIN = path.join(ROOT, 'tools/export-first-frames.js');
const { frames } = require(BIN);

function sandbox() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'export-frames-'));
  fs.cpSync(path.join(ROOT, 'components'), path.join(dir, 'components'), { recursive: true });
  return dir;
}
const run = (dir, ...args) => spawnSync(process.execPath, [BIN, '--root', dir, ...args], { encoding: 'utf8' });
const FRAME = 'components/breadcrumb/breadcrumb.frame.html';

test('the breadcrumb frame is a declarative shadow root holding the component\'s template source', () => {
  const list = frames(ROOT);
  const bc = list.find((f) => f.name === 'breadcrumb');
  assert.ok(bc, 'breadcrumb has a frame');
  assert.equal(bc.file, FRAME);
  assert.match(bc.text, /^<template shadowrootmode="open"><style>/);
  assert.match(bc.text, /<nav part="nav" aria-label="Breadcrumb"><ol part="list" data-frame><\/ol><\/nav><\/template>\n$/);
  assert.match(bc.text, /ol\[data-frame\] \{ min-height: var\(--_row\); \}/);
  // one source: the frame is the FIRST_FRAME literal of breadcrumb.js, verbatim
  const src = fs.readFileSync(path.join(ROOT, 'components/breadcrumb/breadcrumb.js'), 'utf8');
  const literal = /const FIRST_FRAME = `([\s\S]*?)`;/.exec(src)[1].trim();
  assert.equal(bc.text, `<template shadowrootmode="open">${literal}</template>\n`);
});

test('the committed frames are up to date', () => {
  const r = spawnSync(process.execPath, [BIN, '--check'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
});

test('two runs write identical files; --check passes, then fails on a stale or missing frame', () => {
  const dir = sandbox();
  assert.equal(run(dir).status, 0);
  const first = fs.readFileSync(path.join(dir, FRAME), 'utf8');
  assert.equal(run(dir).status, 0);
  assert.equal(fs.readFileSync(path.join(dir, FRAME), 'utf8'), first);
  assert.equal(run(dir, '--check').status, 0);

  const js = path.join(dir, 'components/breadcrumb/breadcrumb.js');
  fs.writeFileSync(js, fs.readFileSync(js, 'utf8').replace('ol[data-frame] { min-height: var(--_row); }', 'ol[data-frame] { min-height: 2rem; }'));
  const stale = run(dir, '--check');
  assert.equal(stale.status, 1);
  assert.match(stale.stderr, /breadcrumb\.frame\.html is out of date/);
  assert.equal(fs.readFileSync(path.join(dir, FRAME), 'utf8'), first, '--check writes nothing');

  fs.rmSync(path.join(dir, FRAME));
  const missing = run(dir, '--check');
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /missing file/);
});

test('a firstFrame() that returns no markup is an error', () => {
  const dir = sandbox();
  const js = path.join(dir, 'components/breadcrumb/breadcrumb.js');
  fs.writeFileSync(js, fs.readFileSync(js, 'utf8').replace('() => FIRST_FRAME.trim()', "() => ''"));
  const r = run(dir);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /kakao-breadcrumb\.firstFrame\(\) returned no markup/);
});

test('a file defining two elements writes one frame per element, named after its tag', () => {
  const list = frames(ROOT).filter((f) => f.name === 'settings-group');
  assert.deepEqual(list.map((f) => f.file).sort(), [
    'components/settings-group/setting.frame.html',
    'components/settings-group/settings-group.frame.html',
  ]);
});

test('a root that delegates focus carries shadowrootdelegatesfocus; others do not', () => {
  const list = frames(ROOT);
  const ts = list.find((f) => f.name === 'theme-switch');
  assert.match(ts.text, /^<template shadowrootmode="open" shadowrootdelegatesfocus>/);
  const bc = list.find((f) => f.name === 'breadcrumb');
  assert.match(bc.text, /^<template shadowrootmode="open"><style>/);
});

test('page-level listeners at a component\'s top level run in the sandbox without firing', () => {
  const dir = sandbox();
  const js = path.join(dir, 'components/badge/badge.js');
  fs.writeFileSync(js, fs.readFileSync(js, 'utf8').replace(
    "customElements.define(TAG_NAME, KakaoBadge);",
    "customElements.define(TAG_NAME, KakaoBadge);\n  document.addEventListener('x', () => { throw new Error('fired'); });\n  window.addEventListener('y', () => {});\n  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => document.documentElement.getAttribute('z'));",
  ));
  const r = run(dir);
  assert.equal(r.status, 0, r.stderr);
});
