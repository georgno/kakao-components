'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..', '..');

function loadEnv({ innerWidth = 1280, existingSheets = [], withApi = true } = {}) {
  const docListeners = new Map();
  const winListeners = new Map();
  const registry = new Map([['kakao-alert', class {}]]);

  class FakeEvent {
    constructor(type, opts = {}) {
      this.type = type;
      this.detail = opts.detail;
      this.bubbles = !!opts.bubbles;
      this.composed = !!opts.composed;
    }
  }

  class FakeEl {
    constructor(tag = 'div') {
      this.localName = tag;
      this.tagName = tag.toUpperCase();
      this._attrs = new Map();
      this.dataset = {};
      this.children = [];
      this.isConnected = false;
      this.hidden = false;
      this._listeners = new Map();
      this.style = {
        _props: new Map(),
        setProperty: (k, v) => this.style._props.set(k, String(v)),
        removeProperty: (k) => this.style._props.delete(k),
        getPropertyValue: (k) => this.style._props.get(k) || '',
      };
      this._rectWidth = 352;
      this._rect = { left: 912, right: 1264, top: 600, bottom: 780, width: 352, height: 180 };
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
    addEventListener(type, fn) {
      if (!this._listeners.has(type)) this._listeners.set(type, new Set());
      this._listeners.get(type).add(fn);
    }
    removeEventListener(type, fn) { this._listeners.get(type)?.delete(fn); }
    dispatchEvent(e) {
      e.target = this;
      this._listeners.get(e.type)?.forEach((fn) => fn(e));
      if (e.bubbles) docListeners.get(e.type)?.forEach((fn) => fn(e));
      return true;
    }
    matches() { return false; }
    remove() { this.parentNode = null; }
    getBoundingClientRect() { return { ...this._rect, width: this._rectWidth }; }
    attachShadow() {
      const dyn = { textContent: '' };
      const probe = { getBoundingClientRect: () => ({ width: 8 }) };
      const slot = { addEventListener() {} };
      const clearBar = {
        getBoundingClientRect: () => ({ left: 1184, right: 1264, top: 562, bottom: 592, width: 80, height: 30 }),
      };
      const clearBtn = {
        textContent: 'Clear all',
        _listeners: new Map(),
        addEventListener(type, fn) {
          if (!this._listeners.has(type)) this._listeners.set(type, new Set());
          this._listeners.get(type).add(fn);
        },
        click() { this._listeners.get('click')?.forEach((fn) => fn()); },
      };
      this.shadowRoot = {
        innerHTML: '',
        querySelector(sel) {
          if (sel === '.dyn') return dyn;
          if (sel === '.p-gap' || sel === '.p-peek') return probe;
          if (sel === 'slot') return slot;
          if (sel === '.toast-clear-bar') return clearBar;
          if (sel === '.toast-clear') return clearBtn;
          if (sel === '.probe' || sel === '[data-stack-chrome]') return null;
          return null;
        },
        _dyn: dyn,
        _clearBtn: clearBtn,
      };
      return this.shadowRoot;
    }
  }

  const document = {
    documentElement: new FakeEl('html'),
    hidden: false,
    addEventListener(type, fn) {
      if (!docListeners.has(type)) docListeners.set(type, new Set());
      docListeners.get(type).add(fn);
    },
    removeEventListener(type, fn) { docListeners.get(type)?.delete(fn); },
    dispatchEvent(e) { docListeners.get(e.type)?.forEach((fn) => fn(e)); return true; },
    querySelectorAll(sel) {
      if (sel.includes('kakao-aside-sheet')) return existingSheets;
      return [];
    },
    createElement(tag) { return new FakeEl(tag); },
  };

  const sandbox = {
    innerWidth,
    innerHeight: 800,
    addEventListener(type, fn) {
      if (!winListeners.has(type)) winListeners.set(type, new Set());
      winListeners.get(type).add(fn);
    },
    removeEventListener(type, fn) { winListeners.get(type)?.delete(fn); },
    matchMedia: () => ({ matches: false }),
    document,
    Element: FakeEl,
    HTMLElement: FakeEl,
    CustomEvent: FakeEvent,
    Event: FakeEvent,
    customElements: {
      define(name, ctor) { registry.set(name, ctor); },
      get(name) { return registry.get(name); },
      whenDefined: () => Promise.resolve(),
    },
    getComputedStyle(el) {
      return {
        fontSize: '16px',
        direction: el._direction || 'ltr',
        getPropertyValue(prop) {
          if (prop === '--_gutter') return '1rem';
          if (prop === '--_width') return '22rem';
          if (prop === '--_hover-pad') return '2rem';
          if (prop === '--kakao-aside-sheet-width') return el._sheetWidth || '24rem';
          return '';
        },
      };
    },
    requestAnimationFrame: (fn) => { fn(); return 1; },
    cancelAnimationFrame() {},
    queueMicrotask: (fn) => fn(),
    console,
    setTimeout,
    clearTimeout,
  };
  sandbox.window = sandbox;
  sandbox.global = sandbox;
  vm.createContext(sandbox);

  if (withApi) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'shared/component-api.js'), 'utf8'), sandbox);
  }
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'components/stack/stack.js'), 'utf8'), sandbox);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'components/toast/toast.js'), 'utf8'), sandbox);

  function mountToast(position) {
    const Ctor = registry.get('kakao-toast');
    const el = new Ctor();
    if (position) el.setAttribute('position', position);
    el.isConnected = true;
    el.connectedCallback();
    return el;
  }

  return { sandbox, FakeEl, mountToast, document };
}

test('bottom-right and top-right toasts nudge left beside a right side sheet and return on close', () => {
  const { sandbox, FakeEl, mountToast } = loadEnv({ innerWidth: 1280 });
  const bottomRight = mountToast('bottom-right');
  const topRight = mountToast('top-right');
  const bottomLeft = mountToast('bottom-left');

  const sheet = new FakeEl('kakao-aside-sheet');
  sheet.isConnected = true;
  sheet.setAttribute('open', '');
  sheet.setAttribute('data-edge', 'right');

  sandbox.KakaoComponents.emit(sheet, 'sheet-open', { side: 'end', edge: 'right', width: '384px', contained: false });

  assert.equal(bottomRight._asideShift, -384);
  assert.match(bottomRight.shadowRoot._dyn.textContent, /--_shift: -384px;/);
  assert.equal(topRight._asideShift, -384);
  assert.equal(bottomLeft._asideShift, 0);

  sheet.removeAttribute('open');
  sandbox.KakaoComponents.emit(sheet, 'sheet-close', { reason: 'button', returnValue: '' });

  assert.equal(bottomRight._asideShift, 0);
  assert.equal(topRight._asideShift, 0);
});

test('left side sheet nudges left-corner toasts right; contained and bottom sheets are ignored', () => {
  const { sandbox, FakeEl, mountToast } = loadEnv({ innerWidth: 1280 });
  const bottomLeft = mountToast('bottom-left');
  const bottomRight = mountToast('bottom-right');

  const leftSheet = new FakeEl('kakao-aside-sheet');
  leftSheet.isConnected = true;
  leftSheet.setAttribute('open', '');
  leftSheet.setAttribute('data-edge', 'left');

  sandbox.KakaoComponents.emit(leftSheet, 'sheet-open', { side: 'start', edge: 'left', width: '320px', contained: false });
  assert.equal(bottomLeft._asideShift, 320);
  assert.equal(bottomRight._asideShift, 0);

  const contained = new FakeEl('kakao-aside-sheet');
  contained.isConnected = true;
  contained.setAttribute('open', '');
  sandbox.KakaoComponents.emit(contained, 'sheet-open', { side: 'end', edge: 'right', width: '384px', contained: true });
  assert.equal(bottomRight._asideShift, 0);

  const bottomSheet = new FakeEl('kakao-aside-sheet');
  bottomSheet.isConnected = true;
  bottomSheet.setAttribute('open', '');
  sandbox.KakaoComponents.emit(bottomSheet, 'sheet-open', { side: 'bottom', edge: 'bottom', width: '384px', contained: false });
  assert.equal(bottomRight._asideShift, 0);
});

test('a toast mounted while a side sheet is already open spawns already nudged', () => {
  const existing = {
    isConnected: true,
    _attrs: new Map([['open', ''], ['side', 'end'], ['data-edge', 'right']]),
    getAttribute(k) { return this._attrs.has(k) ? this._attrs.get(k) : null; },
    hasAttribute(k) { return this._attrs.has(k); },
    shadowRoot: { querySelector: () => ({ offsetWidth: 384 }) },
  };
  const { mountToast } = loadEnv({ innerWidth: 1280, existingSheets: [existing] });
  const toast = mountToast('bottom-right');

  assert.equal(toast._asideShift, -384);
  assert.match(toast.shadowRoot._dyn.textContent, /--_shift: -384px;/);
});

test('narrow viewports without room beside the sheet keep shift at 0', () => {
  const { sandbox, FakeEl, mountToast } = loadEnv({ innerWidth: 640 });
  const toast = mountToast('bottom-right');

  const sheet = new FakeEl('kakao-aside-sheet');
  sheet.isConnected = true;
  sheet.setAttribute('open', '');
  sheet.setAttribute('data-edge', 'right');

  sandbox.KakaoComponents.emit(sheet, 'sheet-open', { side: 'end', edge: 'right', width: '384px', contained: false });
  // 640 - 384 - 32 = 224 < 352, so shifting would clip the toast off-screen.
  assert.equal(toast._asideShift, 0);
});

test('works without KakaoComponents via bubbling DOM sheet-open / sheet-close events', () => {
  const { sandbox, FakeEl, mountToast } = loadEnv({ innerWidth: 1280, withApi: false });
  const toast = mountToast('bottom-right');

  const sheet = new FakeEl('kakao-aside-sheet');
  sheet.isConnected = true;
  sheet.setAttribute('open', '');
  sheet.dispatchEvent(new sandbox.CustomEvent('sheet-open', {
    bubbles: true, composed: true,
    detail: { side: 'end', edge: 'right', width: '384px', contained: false },
  }));
  assert.equal(toast._asideShift, -384);

  sheet.removeAttribute('open');
  sheet.dispatchEvent(new sandbox.CustomEvent('sheet-close', {
    bubbles: true, composed: true,
    detail: { reason: 'escape', returnValue: '' },
  }));
  assert.equal(toast._asideShift, 0);
});

test('hover cushion keeps expanded toast open around cards + clear-all bar and collapses outside', () => {
  const { sandbox, FakeEl, mountToast, document } = loadEnv({ innerWidth: 1280 });
  const toast = mountToast('bottom-right');

  const makeAlert = () => {
    const a = new FakeEl('kakao-alert');
    a.parentNode = toast;
    a.offsetHeight = 52;
    a.closedCalls = 0;
    a.close = () => { a.closedCalls += 1; };
    return a;
  };
  const a1 = makeAlert();
  const a2 = makeAlert();
  toast.children = [a1, a2];
  toast._scan();

  assert.equal(toast.hasAttribute('data-clearable'), true);

  // Enter the stack -> expands.
  toast.dispatchEvent(Object.assign(new sandbox.Event('pointerenter'), { pointerType: 'mouse', clientX: 1000, clientY: 700 }));
  assert.equal(toast.expanded, true);

  // Leave host slightly to the left (20px outside left=912 -> 892, within 32px cushion) -> stays open.
  toast.dispatchEvent(Object.assign(new sandbox.Event('pointerleave'), { pointerType: 'mouse', clientX: 892, clientY: 700 }));
  assert.equal(toast.expanded, true);

  // Move up into and slightly above the Clear all bar (top=562, cushion down to 530) -> stays open.
  document.dispatchEvent(Object.assign(new sandbox.Event('pointermove'), { pointerType: 'mouse', clientX: 1220, clientY: 545 }));
  assert.equal(toast.expanded, true);

  // Move down to the very bottom edge of the viewport (799px) -> stays open.
  document.dispatchEvent(Object.assign(new sandbox.Event('pointermove'), { pointerType: 'mouse', clientX: 1000, clientY: 799 }));
  assert.equal(toast.expanded, true);

  // Move far left outside the cushion (850 < 912 - 32 = 880) -> collapses.
  document.dispatchEvent(Object.assign(new sandbox.Event('pointermove'), { pointerType: 'mouse', clientX: 850, clientY: 700 }));
  assert.equal(toast.expanded, false);
});

test('Clear all ghost button appears for 2+ toasts, respects attributes, and dismisses all toasts', () => {
  const { FakeEl, mountToast } = loadEnv({ innerWidth: 1280 });
  const toast = mountToast('bottom-right');

  const makeAlert = () => {
    const a = new FakeEl('kakao-alert');
    a.parentNode = toast;
    a.offsetHeight = 52;
    a.closedCalls = 0;
    a.close = () => { a.closedCalls += 1; };
    return a;
  };

  // 1 toast: Clear all stays hidden.
  const a1 = makeAlert();
  toast.children = [a1];
  toast._scan();
  assert.equal(toast.hasAttribute('data-clearable'), false);

  // 2 toasts: Clear all becomes available.
  const a2 = makeAlert();
  toast.children = [a1, a2];
  toast._scan();
  assert.equal(toast.hasAttribute('data-clearable'), true);

  // Custom label & opt-out attribute.
  toast.setAttribute('clear-all-label', 'Dismiss all');
  toast.attributeChangedCallback('clear-all-label');
  assert.equal(toast.shadowRoot._clearBtn.textContent, 'Dismiss all');

  toast.setAttribute('no-clear-all', '');
  toast.attributeChangedCallback('no-clear-all');
  assert.equal(toast.hasAttribute('data-clearable'), false);

  toast.removeAttribute('no-clear-all');
  toast.attributeChangedCallback('no-clear-all');
  assert.equal(toast.hasAttribute('data-clearable'), true);

  // Clicking Clear all closes every active toast.
  toast.shadowRoot._clearBtn.click();
  assert.equal(a1.closedCalls, 1);
  assert.equal(a2.closedCalls, 1);
});
