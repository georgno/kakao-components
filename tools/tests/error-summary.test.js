'use strict';
/*
 * kakao-error-summary: pluralises grouped empty-field rows ("Please fill out
 * these fields.") via KakaoErrorSummary.texts.requiredPlural while keeping
 * singular rows, custom errors, and unconfigured non-English browser messages
 * intact.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '../..');
const SRC = fs.readFileSync(path.join(ROOT, 'components/error-summary/error-summary.js'), 'utf8');

function loadSummary() {
  const defs = new Map();
  class Node {
    constructor(tag = 'div') {
      this.localName = tag.toLowerCase();
      this.tagName = tag.toUpperCase();
      this._attrs = new Map();
      this._children = [];
      this.className = '';
      this.classList = { add: () => {}, remove: () => {} };
      this.textContent = '';
      this.hidden = false;
      this.dataset = {};
    }
    getAttribute(k) { return this._attrs.has(k) ? this._attrs.get(k) : null; }
    hasAttribute(k) { return this._attrs.has(k); }
    setAttribute(k, v) { this._attrs.set(k, String(v)); }
    removeAttribute(k) { this._attrs.delete(k); }
    append(...nodes) { this._children.push(...nodes); }
    replaceChildren(...nodes) { this._children = [...nodes]; }
    addEventListener() {}
    removeEventListener() {}
    dispatchEvent() { return true; }
    focus() {}
    getBoundingClientRect() { return { top: 0, bottom: 10 }; }
    querySelectorAll(sel) {
      const out = [];
      const walk = (n) => {
        for (const c of n._children) {
          if (typeof c === 'object') {
            if (sel === '.issue' && c.className === 'issue') out.push(c);
            walk(c);
          }
        }
      };
      walk(this);
      return out;
    }
  }
  const listEl = new Node('ul');
  const boxEl = new Node('kakao-alert');
  const titleEl = new Node('h2');
  const sandbox = {
    HTMLElement: Node,
    Element: Node,
    CustomEvent: class { constructor(t, o) { this.type = t; this.detail = o && o.detail; } },
    customElements: { get: (n) => defs.get(n), define: (n, c) => defs.set(n, c) },
    document: {
      createElement: (t) => (t === 'template' ? { innerHTML: '', content: { cloneNode: () => ({}) } } : new Node(t)),
    },
    matchMedia: () => ({ matches: true }),
    getComputedStyle: () => ({ getPropertyValue: () => '' }),
  };
  sandbox.window = sandbox;
  vm.runInNewContext(SRC, sandbox);

  const summary = Object.create(sandbox.KakaoErrorSummary.prototype);
  summary._attrs = new Map();
  summary._list = listEl;
  summary._box = boxEl;
  summary._title = titleEl;
  summary._errors = [];
  summary._syncBlocked = () => {};
  summary._focusBox = () => {};
  summary._dispatch = () => {};

  const makeField = (name, { valueMissing = true, errorAttr = null } = {}) => {
    const f = new Node('kakao-text-input');
    f.setAttribute('label', name);
    if (errorAttr) f.setAttribute('error', errorAttr);
    f.validity = { valueMissing };
    return f;
  };

  const issues = () => listEl.querySelectorAll('.issue').map((el) => el.textContent);
  return { KakaoErrorSummary: sandbox.KakaoErrorSummary, summary, makeField, issues };
}

test('pluralises grouped English valueMissing rows and keeps singular, custom, and non-English intact', () => {
  const { KakaoErrorSummary, summary, makeField, issues } = loadSummary();

  // Single empty field -> stays singular.
  summary._render([
    { field: makeField('Full name'), label: 'Full name', message: 'Please fill out this field.' },
  ], false);
  assert.deepEqual(issues(), ['Please fill out this field.']);

  // Multiple empty fields -> pluralises to "Please fill out these fields."
  summary._render([
    { field: makeField('Full name'), label: 'Full name', message: 'Please fill out this field.' },
    { field: makeField('Work email'), label: 'Work email', message: 'Please fill out this field.' },
  ], false);
  assert.deepEqual(issues(), ['Please fill out these fields.']);

  // Non-English browser message without custom texts -> kept untouched.
  summary._render([
    { field: makeField('Name'), label: 'Name', message: 'Bitte fülle dieses Feld aus.' },
    { field: makeField('E-Mail'), label: 'E-Mail', message: 'Bitte fülle dieses Feld aus.' },
  ], false);
  assert.deepEqual(issues(), ['Bitte fülle dieses Feld aus.']);

  // Customising texts.requiredPlural applies to grouped valueMissing in any language.
  KakaoErrorSummary.texts = { requiredPlural: 'Bitte fülle diese Felder aus.' };
  summary._render([
    { field: makeField('Name'), label: 'Name', message: 'Bitte fülle dieses Feld aus.' },
    { field: makeField('E-Mail'), label: 'E-Mail', message: 'Bitte fülle dieses Feld aus.' },
  ], false);
  assert.deepEqual(issues(), ['Bitte fülle diese Felder aus.']);

  // Explicit custom `error` attributes are never overwritten.
  summary._render([
    { field: makeField('A', { errorAttr: 'Already used.' }), label: 'A', message: 'Already used.' },
    { field: makeField('B', { errorAttr: 'Already used.' }), label: 'B', message: 'Already used.' },
  ], false);
  assert.deepEqual(issues(), ['Already used.']);
});
