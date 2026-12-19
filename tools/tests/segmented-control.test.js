'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..', '..');

function loadEnv() {
  const registry = new Map();

  class FakeEvent {
    constructor(type, opts = {}) {
      this.type = type;
      this.detail = opts.detail;
      this.bubbles = !!opts.bubbles;
      this.composed = !!opts.composed;
      this.defaultPrevented = false;
    }
    preventDefault() { this.defaultPrevented = true; }
  }

  class FakeEl {
    constructor(tag = 'div') {
      this.localName = tag;
      this.tagName = tag.toUpperCase();
      this._attrs = new Map();
      this.dataset = {};
      this.children = [];
      this.parentNode = null;
      this.isConnected = false;
      this.hidden = false;
      this.disabled = false;
      this.tabIndex = 0;
      this.className = '';
      this.textContent = '';
      this.id = '';
      this.offsetWidth = 80;
      this.offsetLeft = 4;
      this._listeners = new Map();
      this.style = {};
      this.focused = false;
    }
    setAttribute(k, v) { this._attrs.set(k, String(v)); }
    getAttribute(k) { return this._attrs.has(k) ? this._attrs.get(k) : null; }
    hasAttribute(k) { return this._attrs.has(k); }
    removeAttribute(k) { this._attrs.delete(k); }
    toggleAttribute(k, force) {
      const on = force !== undefined ? !!force : !this.hasAttribute(k);
      if (on) this.setAttribute(k, ''); else this.removeAttribute(k);
      return on;
    }
    append(...nodes) {
      for (const n of nodes) {
        if (n && n._isFragment) {
          this.append(...n.children);
          continue;
        }
        if (n && typeof n === 'object') {
          n.parentNode = this;
          this.children.push(n);
        }
      }
    }
    replaceChildren(...nodes) { this.children = []; this.append(...nodes); }
    remove() {
      if (this.parentNode) {
        this.parentNode.children = this.parentNode.children.filter((c) => c !== this);
        this.parentNode = null;
      }
    }
    cloneNode() {
      const c = new FakeEl(this.localName);
      c._attrs = new Map(this._attrs);
      c.textContent = this.textContent;
      c.children = this.children.map((ch) => {
        const cc = ch.cloneNode();
        cc.parentNode = c;
        return cc;
      });
      return c;
    }
    querySelector(sel) {
      const tags = sel.split(',').map((s) => s.trim().toLowerCase());
      for (const ch of this.children) {
        if (tags.includes(ch.localName)) return ch;
        const deep = ch.querySelector(sel);
        if (deep) return deep;
      }
      return null;
    }
    closest(sel) {
      if (sel === 'button.segment' && this.localName === 'button' && this.className === 'segment') return this;
      return this.parentNode ? this.parentNode.closest(sel) : null;
    }
    focus() { this.focused = true; }
    addEventListener(type, fn) {
      if (!this._listeners.has(type)) this._listeners.set(type, new Set());
      this._listeners.get(type).add(fn);
    }
    removeEventListener(type, fn) { this._listeners.get(type)?.delete(fn); }
    dispatchEvent(e) {
      if (!e.target) e.target = this;
      this._listeners.get(e.type)?.forEach((fn) => fn(e));
      return true;
    }
    attachInternals() {
      const internals = {
        formValue: null,
        validity: { valid: true },
        validationMessage: '',
        setFormValue(v) { internals.formValue = v; },
        setValidity(flags, msg = '') {
          const invalid = Object.values(flags || {}).some(Boolean);
          internals.validity = { valid: !invalid, ...flags };
          internals.validationMessage = invalid ? msg : '';
        },
        checkValidity: () => internals.validity.valid,
        reportValidity: () => internals.validity.valid,
      };
      this._testInternals = internals;
      return internals;
    }
    attachShadow() {
      const labelEl = new FakeEl('span');
      const trackEl = new FakeEl('div');
      const indicatorEl = new FakeEl('span');
      const hintEl = new FakeEl('p');
      const errorEl = new FakeEl('p');
      const slotEl = new FakeEl('slot');
      trackEl.append(indicatorEl);
      this.shadowRoot = {
        replaceChildren() {},
        querySelector(sel) {
          if (sel === '.label') return labelEl;
          if (sel === '.track') return trackEl;
          if (sel === '.indicator') return indicatorEl;
          if (sel === '.hint') return hintEl;
          if (sel === '.error') return errorEl;
          if (sel === 'slot') return slotEl;
          return null;
        },
      };
      return this.shadowRoot;
    }
  }

  class FakeFormData {
    constructor() { this.entries = []; }
    append(k, v) { this.entries.push([k, v]); }
  }

  const document = {
    createElement(tag) {
      if (tag === 'template') return { innerHTML: '', content: { cloneNode: () => new FakeEl('frag') } };
      return new FakeEl(tag);
    },
    createDocumentFragment() {
      const f = new FakeEl('fragment');
      f._isFragment = true;
      return f;
    },
  };

  const sandbox = {
    document,
    Element: FakeEl,
    HTMLElement: FakeEl,
    CustomEvent: FakeEvent,
    Event: FakeEvent,
    FormData: FakeFormData,
    customElements: {
      define(name, ctor) { registry.set(name, ctor); },
      get(name) { return registry.get(name); },
    },
    getComputedStyle: () => ({ direction: 'ltr' }),
    requestAnimationFrame: (fn) => { fn(); return 1; },
    console,
  };
  sandbox.window = sandbox;
  sandbox.global = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'components/segmented-control/segmented-control.js'), 'utf8'), sandbox);

  function mount(attrs = {}, childButtons = []) {
    const Ctor = registry.get('kakao-segmented-control');
    const el = new Ctor();
    Object.entries(attrs).forEach(([k, v]) => {
      if (v === true) el.setAttribute(k, '');
      else if (v !== false && v != null) el.setAttribute(k, String(v));
    });
    childButtons.forEach((b) => el.append(b));
    el.isConnected = true;
    el.connectedCallback();
    return el;
  }

  return { sandbox, FakeEl, mount };
}

test('list-data single selection, roving keyboard nav, and segment-change event', () => {
  const { sandbox, mount } = loadEnv();
  const el = mount({
    label: 'View',
    name: 'view',
    value: 'list',
    'list-data': JSON.stringify([
      { value: 'list', label: 'List' },
      { value: 'board', label: 'Board' },
      { value: 'grid', label: 'Grid', disabled: true },
    ]),
  });

  assert.equal(el.value, 'list');
  assert.equal(el._buttons.length, 3);
  assert.equal(el._buttons[0].getAttribute('aria-checked'), 'true');
  assert.equal(el._buttons[0].tabIndex, 0);
  assert.equal(el._buttons[1].tabIndex, -1);

  const events = [];
  el.addEventListener('segment-change', (e) => events.push(e.detail));

  // Click second option -> selects board and emits segment-change with previous.
  el._trackEl.dispatchEvent(Object.assign(new sandbox.Event('click'), { target: el._buttons[1] }));
  assert.equal(el.value, 'board');
  assert.equal(el._testInternals.formValue, 'board');
  assert.deepEqual(JSON.parse(JSON.stringify(events[0])), {
    value: 'board', label: 'Board', values: ['board'], previous: 'list',
  });

  // ArrowRight wraps past disabled third option back to first option.
  el._trackEl.dispatchEvent(Object.assign(new sandbox.Event('keydown'), { key: 'ArrowRight', target: el._buttons[1] }));
  assert.equal(el.value, 'list');
  assert.equal(el._buttons[0].focused, true);

  // Disabled option ignores clicks.
  el._trackEl.dispatchEvent(Object.assign(new sandbox.Event('click'), { target: el._buttons[2] }));
  assert.equal(el.value, 'list');
});

test('direct <button> children preserve inline SVG icons, tones, and labels', () => {
  const { FakeEl, mount } = loadEnv();
  const makeBtn = (value, tone, text) => {
    const b = new FakeEl('button');
    b.setAttribute('value', value);
    if (tone) b.setAttribute('data-tone', tone);
    b.textContent = text;
    b.append(new FakeEl('svg'));
    return b;
  };
  const el = mount({ label: 'Priority', size: 'sm', value: 'medium' }, [
    makeBtn('low', 'neutral', 'Low'),
    makeBtn('medium', 'warning', 'Medium'),
    makeBtn('high', 'danger', 'High'),
  ]);

  assert.equal(el.value, 'medium');
  assert.equal(el._buttons.length, 3);
  assert.equal(el._buttons[0].getAttribute('data-tone'), 'neutral');
  assert.equal(el._buttons[2].getAttribute('data-tone'), 'danger');
  assert.ok(el._buttons[1].querySelector('svg'), 'cloned inline SVG icon into shadow button');
});

test('multiple mode toggles independently and formResetCallback restores initial value', () => {
  const { sandbox, mount } = loadEnv();
  const el = mount({
    name: 'fmt',
    multiple: true,
    value: 'bold',
    'list-data': JSON.stringify([
      { value: 'bold', label: 'Bold' },
      { value: 'italic', label: 'Italic' },
      { value: 'underline', label: 'Underline' },
    ]),
  });

  assert.deepEqual([...el.values], ['bold']);
  assert.equal(el._buttons[0].getAttribute('aria-pressed'), 'true');
  assert.equal(el._buttons[1].getAttribute('aria-pressed'), 'false');

  // Toggle italic on.
  el._trackEl.dispatchEvent(Object.assign(new sandbox.Event('click'), { target: el._buttons[1] }));
  assert.deepEqual([...el.values], ['bold', 'italic']);
  assert.equal(el.value, 'bold,italic');
  assert.deepEqual(el._testInternals.formValue.entries, [['fmt', 'bold'], ['fmt', 'italic']]);

  // Reset returns to initial "bold".
  el.formResetCallback();
  assert.deepEqual([...el.values], ['bold']);
  assert.equal(el.value, 'bold');
});

test('required validation reports valueMissing when empty and clears once picked', () => {
  const { sandbox, mount } = loadEnv();
  const el = mount({
    label: 'Choice',
    name: 'choice',
    required: true,
    'list-data': JSON.stringify(['a', 'b']),
  });

  assert.equal(el.checkValidity(), false);
  assert.equal(el.hasAttribute('invalid'), true);

  el._trackEl.dispatchEvent(Object.assign(new sandbox.Event('click'), { target: el._buttons[0] }));
  assert.equal(el.checkValidity(), true);
  assert.equal(el.hasAttribute('invalid'), false);
});
