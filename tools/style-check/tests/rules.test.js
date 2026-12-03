'use strict';
/* Built-in rules: one passing and one failing fixture per rule, plus a
   dynamic-value fixture where the rule reads a value. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { check } = require('../../style-check');

const DIR = path.join(__dirname, 'fixtures/rules');
const run = (file) => check({ argv: [file], cwd: DIR });

const EXPECTED_FAILS = {
  'dialog-main-button-corner': 2,
  'card-main-button-first': 1,
  'list-data-name': 1,
  'list-data-json': 1,
  'field-has-name': 5,
  'icon-button-has-name': 3,
  'attribute-values': 6,
  'page-loads-dependencies': 5,
  'deprecated-names': 2,
  'demo-cards': 2,
};
/** Rules that warn instead of failing. */
const LEVEL = { 'deprecated-names': 'warning' };

const rules = fs.readdirSync(path.join(__dirname, '../../style-rules')).map((f) => f.replace(/\.js$/, '')).sort();

test('every built-in rule has fixtures', () => {
  assert.deepEqual(rules, Object.keys(EXPECTED_FAILS).sort());
  for (const id of rules) {
    assert.ok(fs.existsSync(path.join(DIR, `${id}.pass.html`)), `${id}.pass.html`);
    assert.ok(fs.existsSync(path.join(DIR, `${id}.fail.html`)), `${id}.fail.html`);
  }
});

for (const id of Object.keys(EXPECTED_FAILS)) {
  test(`${id}: passing fixture`, () => {
    const r = run(`${id}.pass.html`);
    assert.deepEqual(r.findings, []);
  });
  test(`${id}: failing fixture`, () => {
    const r = run(`${id}.fail.html`);
    const level = LEVEL[id] || 'error';
    assert.equal(level === 'error' ? r.errors : r.warnings, EXPECTED_FAILS[id]);
    for (const f of r.findings) {
      assert.equal(f.rule, id);
      assert.equal(f.level, level);
      assert.equal(f.path, `${id}.fail.html`);
    }
  });
  const dyn = `${id}.dynamic.php`;
  if (fs.existsSync(path.join(DIR, dyn))) {
    test(`${id}: dynamic values are skipped`, () => {
      assert.deepEqual(run(dyn).findings, []);
    });
  }
}

test('dialog-main-button-corner reports the footer of a left dialog', () => {
  const r = run('dialog-main-button-corner.fail.html');
  assert.equal(r.findings[0].line, 2);
  assert.match(r.findings[0].message, /should be first/);
  assert.equal(r.findings[1].line, 8);
  assert.match(r.findings[1].message, /should be last/);
});

test('attribute-values names the allowed values', () => {
  const r = run('attribute-values.fail.html');
  assert.equal(r.findings[0].message, 'tone="info" on <kakao-badge>: info is not one of neutral, primary, success, warning, danger, ink.');
  assert.deepEqual([r.findings[0].line, r.findings[0].column], [1, 14]);
});

test('page-loads-dependencies names the missing files and the order', () => {
  const msgs = run('page-loads-dependencies.fail.html').findings.map((f) => `${f.line} ${f.message}`);
  assert.equal(msgs.length, 5);
  assert.match(msgs[0], /^11 <kakao-tabs> needs the light-DOM CSS \.\.\/kakao\/components\/tabs\/tabs\.css,/);
  assert.match(msgs[1], /^16 <kakao-toast> needs \.\.\/kakao\/components\/alert\/alert\.js \(for kakao-alert\).*before \.\.\/kakao\/components\/toast\/toast\.js\.$/);
  assert.match(msgs[2], /^16 <kakao-toast> needs \.\.\/kakao\/components\/stack\/stack\.js \(for kakao-stack\)/);
  assert.match(msgs[3], /^17 <kakao-tag-input>: \.\.\/kakao\/components\/chip\/chip\.js must load before .*tag-input\.js .*\(line 8\)\.$/);
  assert.match(msgs[4], /^18 <kakao-badge> needs \.\.\/kakao\/components\/badge\/badge\.js, but the page does not load it\./);
});

test('page-loads-dependencies: warnings in a template, nothing in a partial', () => {
  const t = run('page-loads-dependencies.template.php');
  assert.equal(t.errors, 0);
  assert.equal(t.warnings, 2);
  assert.match(t.findings[0].message, /needs <\?= \$base \?>\/components\/alert\/alert\.js/);
  assert.deepEqual(run('page-loads-dependencies.partial.php').findings, []);
});

test('page-loads-dependencies: a page with the loader (shared/kakao.js) loads everything', () => {
  assert.deepEqual(run('page-loads-dependencies.loader.html').findings, []);
});

test('demo-cards: pages without body.demo-page are not checked', () => {
  assert.deepEqual(run('demo-cards.other.html').findings, []);
});
