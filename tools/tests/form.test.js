'use strict';
/*
 * kakao-form and kakao-card[form]: light-DOM progressive enhancement / auto-wrap,
 * values, dirty tracking, setErrors / clearErrors, auto error-summary insertion,
 * cancelable form-submit, and guarded card form-wrapping & unwrapping.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '../..');
const FORM_JS = fs.readFileSync(path.join(ROOT, 'components/form/form.js'), 'utf8');
const CARD_JS = fs.readFileSync(path.join(ROOT, 'components/card/card.js'), 'utf8');

/** Minimal DOM harness to run the real KakaoForm and KakaoCard classes in Node. */
function makeEnv({ withErrorSummary = false, withKakaoForm = true } = {}) {
  const defs = new Map();
  const waiters = new Map();

  class FakeEvent {
    constructor(type, opts = {}) {
      this.type = type;
      this.bubbles = !!opts.bubbles;
      this.composed = !!opts.composed;
      this.cancelable = !!opts.cancelable;
      this.detail = opts.detail;
      this.defaultPrevented = false;
      this.target = null;
      this.submitter = opts.submitter || null;
    }
    preventDefault() { if (this.cancelable) this.defaultPrevented = true; }
  }

  class FakeEl {
    constructor(tag = 'div') {
      this.localName = tag.toLowerCase();
      this.tagName = tag.toUpperCase();
      this._attrs = new Map();
      this._children = [];
      this._listeners = new Map();
      this.parentNode = null;
      this.isConnected = false;
      this.style = {
        _props: new Map(),
        setProperty(k, v) { this._props.set(k, v); },
        removeProperty(k) { this._props.delete(k); },
      };
      this.value = '';
      this._customValidity = '';
    }
    get parentElement() { return this.parentNode; }
    get children() { return this._children; }
    get childNodes() { return this._children; }
    get firstChild() { return this._children[0] || null; }
    get nextSibling() {
      if (!this.parentNode) return null;
      const i = this.parentNode._children.indexOf(this);
      return i >= 0 ? (this.parentNode._children[i + 1] || null) : null;
    }
    get id() { return this.getAttribute('id') || ''; }
    set id(v) { this.setAttribute('id', v); }
    get name() { return this.getAttribute('name') || ''; }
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
    _setConnected(flag) {
      if (this.isConnected === flag) return;
      this.isConnected = flag;
      if (flag && typeof this.connectedCallback === 'function') this.connectedCallback();
      if (!flag && typeof this.disconnectedCallback === 'function') this.disconnectedCallback();
      for (const c of [...this._children]) c._setConnected(flag);
    }
    append(...nodes) {
      for (const n of nodes) this.insertBefore(n, null);
    }
    prepend(...nodes) {
      for (let i = nodes.length - 1; i >= 0; i--) this.insertBefore(nodes[i], this._children[0] || null);
    }
    insertBefore(node, ref) {
      if (node.parentNode) node.remove();
      node.parentNode = this;
      const idx = ref ? this._children.indexOf(ref) : -1;
      if (idx >= 0) this._children.splice(idx, 0, node);
      else this._children.push(node);
      if (this.isConnected) node._setConnected(true);
      return node;
    }
    before(node) {
      if (this.parentNode) this.parentNode.insertBefore(node, this);
    }
    remove() {
      const p = this.parentNode;
      if (!p) return;
      const idx = p._children.indexOf(this);
      if (idx >= 0) p._children.splice(idx, 1);
      this.parentNode = null;
      if (p.isConnected) this._setConnected(false);
    }
    contains(node) {
      for (let cur = node; cur; cur = cur.parentNode) if (cur === this) return true;
      return false;
    }
    closest(sel) {
      const tag = sel.toLowerCase();
      for (let cur = this; cur; cur = cur.parentNode) if (cur.localName === tag) return cur;
      return null;
    }
    querySelector(sel) {
      const results = this.querySelectorAll(sel);
      return results[0] || null;
    }
    querySelectorAll(sel) {
      const out = [];
      const match = (el) => {
        if (sel === 'kakao-error-summary[data-auto-summary]') {
          return el.localName === 'kakao-error-summary' && el.hasAttribute('data-auto-summary');
        }
        if (sel === 'kakao-button[type="submit"], button[type="submit"], input[type="submit"]') {
          return (el.localName === 'kakao-button' || el.localName === 'button' || el.localName === 'input')
            && el.getAttribute('type') === 'submit';
        }
        return el.localName === sel.toLowerCase();
      };
      const walk = (n) => {
        for (const c of n._children) {
          if (match(c)) out.push(c);
          walk(c);
        }
      };
      walk(this);
      return out;
    }
    addEventListener(type, fn) {
      if (!this._listeners.has(type)) this._listeners.set(type, new Set());
      this._listeners.get(type).add(fn);
    }
    removeEventListener(type, fn) {
      if (this._listeners.has(type)) this._listeners.get(type).delete(fn);
    }
    dispatchEvent(ev) {
      if (!ev.target) ev.target = this;
      for (let cur = this; cur; cur = ev.bubbles ? cur.parentNode : null) {
        const set = cur._listeners.get(ev.type);
        if (set) for (const fn of [...set]) fn.call(cur, ev);
      }
      return !ev.defaultPrevented;
    }
    setCustomValidity(msg) { this._customValidity = String(msg || ''); }
    get elements() {
      const out = [];
      const walk = (n) => {
        for (const c of n._children) {
          if (c.localName === 'input' || c.localName.startsWith('kakao-text-') || c.localName === 'select') out.push(c);
          walk(c);
        }
      };
      walk(this);
      return out;
    }
    checkValidity() { return this.elements.every((el) => !el._customValidity && !el.hasAttribute('error')); }
    reportValidity() { return this.checkValidity(); }
    reset() {
      this.elements.forEach((el) => { el.value = el.getAttribute('value') || ''; });
      this.dispatchEvent(new FakeEvent('reset', { bubbles: true }));
    }
    submit() { this._nativeSubmitted = true; }
    attachShadow() {
      const slot = () => ({ addEventListener: () => {}, removeEventListener: () => {}, assignedElements: () => [] });
      const cardEl = new FakeEl('div');
      const box = () => ({ hidden: false });
      this.shadowRoot = {
        replaceChildren: () => {},
        querySelector: (s) => {
          if (s === '.header-box' || s === '.footer-box') return box();
          if (s === 'slot[name="header"]' || s === 'slot[name="footer"]') return slot();
          if (s === '.card' || s === '.body') return cardEl;
          return null;
        },
        querySelectorAll: () => [],
      };
      return this.shadowRoot;
    }
  }

  class FakeFormData {
    constructor(form) {
      this._entries = [];
      if (form) {
        for (const el of form.elements) {
          if (el.name) this._entries.push([el.name, el.value]);
        }
      }
    }
    entries() { return this._entries[Symbol.iterator](); }
  }

  const root = new FakeEl('body');
  root.isConnected = true;

  const customElements = {
    get: (n) => defs.get(n),
    define: (n, Cls) => {
      defs.set(n, Cls);
      if (waiters.has(n)) {
        waiters.get(n).forEach((r) => r());
        waiters.delete(n);
      }
    },
    whenDefined: (n) => {
      if (defs.has(n)) return Promise.resolve();
      return new Promise((res) => {
        if (!waiters.has(n)) waiters.set(n, []);
        waiters.get(n).push(res);
      });
    },
  };

  if (withErrorSummary) {
    class FakeSummary extends FakeEl {
      constructor() { super('kakao-error-summary'); this.shown = []; }
      show(list) { this.shown = list; }
      clear() { this.shown = []; }
    }
    customElements.define('kakao-error-summary', FakeSummary);
  }

  const head = new FakeEl('head');
  const document = {
    readyState: 'complete',
    head,
    body: root,
    addEventListener: () => {},
    removeEventListener: () => {},
    getElementById: () => null,
    createElement: (tag) => {
      const lc = tag.toLowerCase();
      if (lc === 'template') return { innerHTML: '', content: { cloneNode: () => ({}) } };
      const Cls = defs.get(lc);
      if (Cls) {
        const inst = new Cls();
        inst.localName = lc;
        inst.tagName = tag.toUpperCase();
        return inst;
      }
      return new FakeEl(lc);
    },
  };

  const sandbox = {
    HTMLElement: FakeEl,
    CustomEvent: FakeEvent,
    Event: FakeEvent,
    FormData: FakeFormData,
    customElements,
    document,
    queueMicrotask,
    requestAnimationFrame: () => 0,
    performance: { now: () => 0 },
    CSS: {},
    addEventListener: () => {},
    removeEventListener: () => {},
    matchMedia: () => ({ matches: false }),
    getComputedStyle: () => ({ getPropertyValue: () => '' }),
  };
  sandbox.window = sandbox;

  if (withKakaoForm) vm.runInNewContext(FORM_JS, sandbox);
  vm.runInNewContext(CARD_JS, sandbox);

  return { sandbox, document, root, FakeEvent, customElements };
}

test('kakao-form wraps plain children into a real <form> and mirrors attributes', () => {
  const { document, root } = makeEnv();
  const kf = document.createElement('kakao-form');
  kf.setAttribute('action', '/save');
  kf.setAttribute('method', 'post');
  const input = document.createElement('input');
  input.setAttribute('name', 'email');
  input.value = 'ada@example.com';
  kf.append(input);
  root.append(kf);

  assert.equal(kf.form.tagName, 'FORM');
  assert.equal(kf.form.getAttribute('action'), '/save');
  assert.equal(kf.form.getAttribute('method'), 'post');
  assert.equal(input.parentNode, kf.form);
  assert.deepEqual(JSON.parse(JSON.stringify(kf.values)), { email: 'ada@example.com' });
});

test('kakao-form enhances an existing server-rendered <form> without nesting a second one', () => {
  const { document, root } = makeEnv();
  const kf = document.createElement('kakao-form');
  kf.setAttribute('action', '/fallback');
  const serverForm = document.createElement('form');
  serverForm.setAttribute('action', '/yii-action');
  serverForm.setAttribute('method', 'post');
  const input = document.createElement('input');
  input.setAttribute('name', 'title');
  input.value = 'Hello';
  serverForm.append(input);
  kf.append(serverForm);
  root.append(kf);

  assert.equal(kf.form, serverForm, 'keeps the existing <form>');
  assert.equal(kf.querySelectorAll('form').length, 1, 'never creates a second <form>');
  assert.equal(serverForm.getAttribute('action'), '/yii-action', 'server action wins over fallback');
});

test('kakao-form values, dirty tracking, reset, and markClean', async () => {
  const { document, root, FakeEvent } = makeEnv();
  const kf = document.createElement('kakao-form');
  const a = document.createElement('input');
  a.setAttribute('name', 'tag');
  a.setAttribute('value', 'one');
  a.value = 'one';
  const b = document.createElement('input');
  b.setAttribute('name', 'tag');
  b.setAttribute('value', 'two');
  b.value = 'two';
  kf.append(a, b);
  root.append(kf);

  const dirtyEvents = [];
  kf.addEventListener('form-dirty-change', (e) => dirtyEvents.push(e.detail.dirty));

  assert.equal(kf.dirty, false);
  assert.deepEqual(JSON.parse(JSON.stringify(kf.values)), { tag: ['one', 'two'] });

  a.value = 'changed';
  a.dispatchEvent(new FakeEvent('input', { bubbles: true }));
  assert.equal(kf.dirty, true);
  assert.equal(kf.hasAttribute('data-dirty'), true);
  assert.deepEqual(dirtyEvents, [true]);

  kf.markClean();
  assert.equal(kf.dirty, false);
  assert.equal(kf.hasAttribute('data-dirty'), false);
  assert.deepEqual(dirtyEvents, [true, false]);

  a.value = 'changed-again';
  a.dispatchEvent(new FakeEvent('input', { bubbles: true }));
  assert.equal(kf.dirty, true);

  kf.reset();
  await new Promise((r) => queueMicrotask(r));
  assert.equal(kf.dirty, false);
  assert.equal(a.value, 'one');
});

test('kakao-form auto error-summary, setErrors / clearErrors, and cancelable form-submit', () => {
  const { document, root, FakeEvent } = makeEnv({ withErrorSummary: true });
  const kf = document.createElement('kakao-form');
  const email = document.createElement('kakao-text-input');
  email.setAttribute('name', 'email');
  email.value = 'ada@example.com';
  const footer = document.createElement('footer');
  const resetBtn = document.createElement('kakao-button');
  resetBtn.setAttribute('type', 'reset');
  const submitBtn = document.createElement('kakao-button');
  submitBtn.setAttribute('type', 'submit');
  submitBtn.setAttribute('data-end', '');
  footer.append(resetBtn, submitBtn);
  kf.append(email, footer);
  root.append(kf);

  const summary = footer.querySelector('kakao-error-summary');
  assert.ok(summary, 'inserts built-in <kakao-error-summary live> inside <footer>');
  assert.equal(footer.children.indexOf(summary), footer.children.indexOf(submitBtn) - 1, 'placed beside the data-end submit button');
  assert.equal(kf.form.hasAttribute('novalidate'), true);

  // setErrors maps field errors + general errors to summary.
  kf.setErrors({ email: 'Already taken', _form: 'Try again' });
  assert.equal(email.getAttribute('error'), 'Already taken');
  assert.equal(summary.shown.length, 2);

  // Editing the field clears its server error.
  email.value = 'new@example.com';
  email.dispatchEvent(new FakeEvent('input', { bubbles: true }));
  assert.equal(email.getAttribute('error'), null);

  // Cancelable form-submit stops native submit when prevented.
  let submittedValues = null;
  kf.addEventListener('form-submit', (e) => {
    submittedValues = e.detail.values;
    e.preventDefault();
  });
  const nativeSubmit = new FakeEvent('submit', { bubbles: true, cancelable: true });
  kf.form.dispatchEvent(nativeSubmit);
  assert.deepEqual(JSON.parse(JSON.stringify(submittedValues)), { email: 'new@example.com' });
  assert.equal(nativeSubmit.defaultPrevented, true);

  // no-summary opts out.
  const noSum = document.createElement('kakao-form');
  noSum.setAttribute('no-summary', '');
  root.append(noSum);
  assert.equal(noSum.form.querySelector('kakao-error-summary'), null);

  // Author-placed <kakao-error-summary> overrides the built-in one.
  const custom = document.createElement('kakao-form');
  const ownSum = document.createElement('kakao-error-summary');
  const customFooter = document.createElement('footer');
  custom.append(ownSum, customFooter);
  root.append(custom);
  assert.equal(custom.form.querySelectorAll('kakao-error-summary').length, 1, 'keeps only the author summary');
  assert.equal(customFooter.querySelector('kakao-error-summary'), null, 'does not add a second summary in footer');
});

test('kakao-card[form] wraps itself in <kakao-form> (or plain <form>), forwards attrs, avoids nesting, and unwraps', () => {
  // With kakao-form defined: wraps in <kakao-form data-card-wrap> + inserts summary inside card above footer.
  {
    const { document, root } = makeEnv({ withErrorSummary: true, withKakaoForm: true });
    const card = document.createElement('kakao-card');
    card.setAttribute('form', '');
    card.setAttribute('action', '/invite');
    card.setAttribute('method', 'post');
    const field = document.createElement('kakao-text-input');
    field.setAttribute('name', 'invite');
    const foot = document.createElement('div');
    foot.setAttribute('slot', 'footer');
    const sub = document.createElement('kakao-button');
    sub.setAttribute('type', 'submit');
    foot.append(sub);
    card.append(field, foot);
    root.append(card);

    const kf = card.closest('kakao-form');
    assert.ok(kf, 'wrapped in <kakao-form>');
    assert.equal(card.form, kf.form);
    assert.equal(card.form.getAttribute('action'), '/invite');
    assert.equal(card.form.getAttribute('method'), 'post');
    const summary = foot.querySelector('kakao-error-summary');
    assert.ok(summary, 'built-in error-summary placed inside the card footer');
    assert.equal(foot.children.indexOf(summary), foot.children.indexOf(sub) + 1, 'placed right beside submit button (keeping submit first for card glow)');

    // Removing `form` unwraps the card back to root cleanly.
    card.removeAttribute('form');
    assert.equal(card.parentNode, root);
    assert.equal(card.form, null);
    assert.equal(card.querySelector('kakao-error-summary'), null);
  }

  // Without form.js loaded: wraps in a plain native <form>.
  {
    const { document, root } = makeEnv({ withKakaoForm: false });
    const card = document.createElement('kakao-card');
    card.setAttribute('form', '');
    card.setAttribute('action', '/plain');
    root.append(card);

    assert.equal(card.parentNode.tagName, 'FORM');
    assert.equal(card.form, card.parentNode);
    assert.equal(card.form.getAttribute('action'), '/plain');
  }

  // Already inside a <form>: never nests a second <form>.
  {
    const { document, root } = makeEnv({ withKakaoForm: true });
    const outer = document.createElement('form');
    const card = document.createElement('kakao-card');
    card.setAttribute('form', '');
    outer.append(card);
    root.append(outer);

    assert.equal(card.parentNode, outer, 'stays directly inside outer <form>');
    assert.equal(card.form, outer);
    assert.equal(outer.querySelectorAll('form').length, 0, 'no nested <form>');
  }
});
