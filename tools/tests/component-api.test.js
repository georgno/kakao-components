'use strict';
/* shared/component-api.js: deprecated() warns once per page, tag and old name. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const SRC = fs.readFileSync(path.join(__dirname, '../../shared/component-api.js'), 'utf8');

function load() {
  const warnings = [];
  const sandbox = { console: { warn: (m) => warnings.push(m) }, CustomEvent: class {}, document: {} };
  sandbox.window = sandbox;
  vm.runInNewContext(SRC, sandbox);
  return { K: sandbox.KakaoComponents, warnings };
}

test('deprecated() warns once per tag and old name, naming the new one', () => {
  const { K, warnings } = load();
  const spinner = { localName: 'kakao-spinner' };
  assert.equal(K.deprecated(spinner, 'stacked', 'layout="stacked"'), true);
  assert.equal(K.deprecated(spinner, 'stacked', 'layout="stacked"'), false, 'a second use is quiet');
  assert.equal(K.deprecated({ localName: 'kakao-spinner' }, 'stacked', 'layout="stacked"'), false, 'also from another element');
  assert.equal(K.deprecated('kakao-aside-sheet', 'show()', 'open()'), true);
  assert.equal(warnings.length, 2);
  assert.match(warnings[0], /^kakao-spinner: stacked is deprecated, use layout="stacked"/);
});
