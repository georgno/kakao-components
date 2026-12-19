'use strict';
/*
 * kakao-header-bar: title-position (default "start", right beside slot="start")
 * and nav-position (default "center") move the title and nav into start, center
 * or end, keeping title before nav when they share a region and collapsing an
 * empty center region via data-center-empty.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '../..');
const SRC = fs.readFileSync(path.join(ROOT, 'components/header-bar/header-bar.js'), 'utf8');

function createBar({ hasTitle = true, hasNav = true } = {}) {
  const defs = new Map();
  class FakeEl {
    constructor(tag = 'div', cls = '') {
      this.localName = tag.toLowerCase();
      this.tagName = tag.toUpperCase();
      this.className = cls;
      this._attrs = new Map();
      this._children = [];
      this.parentNode = null;
      this.hidden = false;
    }
    get children() { return this._children; }
    get nextSibling() {
      if (!this.parentNode) return null;
      const i = this.parentNode._children.indexOf(this);
      return i >= 0 ? (this.parentNode._children[i + 1] || null) : null;
    }
    getAttribute(k) { return this._attrs.has(k) ? this._attrs.get(k) : null; }
    hasAttribute(k) { return this._attrs.has(k); }
    setAttribute(k, v) {
      const old = this.getAttribute(k);
      this._attrs.set(k, String(v));
      if (typeof this.attributeChangedCallback === 'function' && old !== String(v)) {
        const obs = this.constructor.observedAttributes || [];
        if (obs.includes(k)) this.attributeChangedCallback(k, old, String(v));
      }
    }
    removeAttribute(k) {
      if (!this._attrs.has(k)) return;
      const old = this.getAttribute(k);
      this._attrs.delete(k);
      if (typeof this.attributeChangedCallback === 'function') {
        const obs = this.constructor.observedAttributes || [];
        if (obs.includes(k)) this.attributeChangedCallback(k, old, null);
      }
    }
    toggleAttribute(k, force) {
      const on = force === undefined ? !this.hasAttribute(k) : !!force;
      if (on) this.setAttribute(k, '');
      else this.removeAttribute(k);
      return on;
    }
    append(...nodes) { for (const n of nodes) this.insertBefore(n, null); }
    insertBefore(node, ref) {
      if (node.parentNode) {
        const idx = node.parentNode._children.indexOf(node);
        if (idx >= 0) node.parentNode._children.splice(idx, 1);
      }
      node.parentNode = this;
      const idx = ref ? this._children.indexOf(ref) : -1;
      if (idx >= 0) this._children.splice(idx, 0, node);
      else this._children.push(node);
      return node;
    }
    addEventListener() {}
    removeEventListener() {}
  }

  const header = new FakeEl('header');
  const surface = new FakeEl('div', 'surface');
  const start = new FakeEl('div', 'region start');
  const center = new FakeEl('div', 'region center');
  const end = new FakeEl('div', 'region end');
  const startSlot = new FakeEl('slot');
  const endSlot = new FakeEl('slot');
  const title = new FakeEl('span', 'title');
  const titleSlot = new FakeEl('slot');
  titleSlot.assignedNodes = () => (hasTitle ? [{ nodeType: 1 }] : []);
  title.append(titleSlot);
  title.querySelector = () => titleSlot;
  const nav = new FakeEl('nav');
  nav.hidden = true;
  const navSlot = new FakeEl('slot');
  navSlot.assignedNodes = () => (hasNav ? [{ nodeType: 1 }] : []);
  nav.append(navSlot);
  start.append(startSlot, title);
  center.append(nav);
  end.append(endSlot);
  header.append(surface, start, center, end);

  class FakeHost extends FakeEl {
    attachShadow() {
      this.shadowRoot = {
        replaceChildren: () => {},
        querySelector: (s) => ({
          header,
          '.surface': surface,
          '.start': start,
          '.center': center,
          '.end': end,
          'slot[name="end"]': endSlot,
          nav,
          'slot[name="nav"]': navSlot,
          '.title': title,
        }[s] || null),
      };
      return this.shadowRoot;
    }
  }

  const sandbox = {
    HTMLElement: FakeHost,
    customElements: { get: (n) => defs.get(n), define: (n, c) => defs.set(n, c) },
    document: { createElement: () => ({ innerHTML: '', content: { cloneNode: () => ({}) } }) },
    scrollY: 0,
    addEventListener: () => {},
    removeEventListener: () => {},
    requestAnimationFrame: () => 0,
    cancelAnimationFrame: () => {},
  };
  sandbox.window = sandbox;
  vm.runInNewContext(SRC, sandbox);

  const bar = new sandbox.KakaoHeaderBar();
  bar.isConnected = true;
  bar.connectedCallback();
  return { bar, header, start, center, end, title, nav, startSlot, endSlot };
}

test('defaults: title sits in start right beside slot="start", nav sits in center', () => {
  const { header, start, center, title, nav, startSlot } = createBar({ hasTitle: true, hasNav: true });
  assert.equal(title.parentNode, start);
  assert.equal(start.children.indexOf(title), start.children.indexOf(startSlot) + 1);
  assert.equal(nav.parentNode, center);
  assert.equal(header.hasAttribute('data-center-empty'), false);
  assert.equal(header.getAttribute('data-nav-region'), 'center');
});

test('title-position and nav-position move regions and collapse an empty center', () => {
  const { bar, header, start, center, end, title, nav, endSlot } = createBar({ hasTitle: true, hasNav: true });

  // Both in start: title precedes nav, center is empty.
  bar.setAttribute('nav-position', 'start');
  assert.equal(title.parentNode, start);
  assert.equal(nav.parentNode, start);
  assert.equal(title.nextSibling, nav);
  assert.equal(header.hasAttribute('data-center-empty'), true);
  assert.equal(header.getAttribute('data-nav-region'), 'start');

  // Title in center, nav in end (before end slot).
  bar.setAttribute('title-position', 'center');
  bar.setAttribute('nav-position', 'end');
  assert.equal(title.parentNode, center);
  assert.equal(nav.parentNode, end);
  assert.equal(nav.nextSibling, endSlot, 'nav sits before slot="end" in end region');
  assert.equal(header.hasAttribute('data-center-empty'), false);
  assert.equal(header.getAttribute('data-nav-region'), 'end');

  // Both in end: title precedes nav, both before slot="end", center is empty.
  bar.setAttribute('title-position', 'end');
  assert.equal(title.parentNode, end);
  assert.equal(nav.parentNode, end);
  assert.equal(title.nextSibling, nav);
  assert.equal(nav.nextSibling, endSlot);
  assert.equal(header.hasAttribute('data-center-empty'), true);
});

test('no nav with default title-position="start" marks center empty', () => {
  const { header, start, title } = createBar({ hasTitle: true, hasNav: false });
  assert.equal(title.parentNode, start);
  assert.equal(header.hasAttribute('data-center-empty'), true);
});
