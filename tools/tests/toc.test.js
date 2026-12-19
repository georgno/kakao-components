'use strict';
/*
 * kakao-toc: clicking an entry scrolls smoothly when it is nearby (within eight
 * viewports) and jumps straight there when it is further away (or under reduced
 * motion); re-aiming after an instant jump stays instant; jumps and scrollspy
 * honour a heading's CSS scroll-margin-top (falling back to 16px when 0) and
 * land on generated #id hashes on initial load.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '../..');
let playwright = null;
try { playwright = require('playwright'); } catch { playwright = null; }

const TOC_JS = fs.readFileSync(path.join(ROOT, 'components/toc/toc.js'), 'utf8');

function loadTocClass({ innerHeight = 800, scrollHeight = 20000, reduced = false, barHeight = 0 } = {}) {
  const calls = [];
  const defs = new Map();
  const rootEl = { scrollHeight };
  const sandbox = {
    HTMLElement: class {},
    customElements: {
      get: (n) => defs.get(n),
      define: (n, c) => defs.set(n, c),
    },
    document: {
      createElement: () => ({ innerHTML: '', content: { cloneNode: () => ({}) } }),
      scrollingElement: rootEl,
      documentElement: rootEl,
    },
    location: { hash: '' },
    history: { pushState: (_s, _t, h) => { sandbox.location.hash = h; } },
    setTimeout,
    clearTimeout,
    innerHeight,
    scrollY: 0,
    matchMedia: () => ({ matches: reduced }),
    getComputedStyle: (el) => {
      if (el === rootEl) return { getPropertyValue: (p) => (p === '--kakao-header-bar-rendered-height' ? `${barHeight}px` : '') };
      return { scrollMarginTop: el && el._scrollMarginTop ? `${el._scrollMarginTop}px` : '0px', borderBottomWidth: '0px' };
    },
    scrollTo: (opts) => {
      calls.push({ top: opts.top, behavior: opts.behavior });
      sandbox.scrollY = opts.top;
    },
  };
  sandbox.window = sandbox;
  vm.runInNewContext(TOC_JS, sandbox);

  const KakaoToc = sandbox.KakaoToc;
  const toc = Object.create(KakaoToc.prototype);
  toc._attrs = new Map();
  toc.getAttribute = (k) => (toc._attrs.has(k) ? toc._attrs.get(k) : null);
  toc.hasAttribute = (k) => toc._attrs.has(k);
  toc._setActive = (id) => { toc._activeId = id; };
  toc._armSettle = () => {};
  toc._schedule = () => {};
  toc._activeId = null;
  toc._folded = false;
  toc._toggle = { offsetHeight: 44 };
  toc._flat = [];
  toc._generatedIds = new Set();
  toc._lock = null;
  toc._aim = null;

  const targetAt = (docTop, scrollMarginTop = 0) => ({
    isConnected: true,
    _scrollMarginTop: scrollMarginTop,
    getBoundingClientRect: () => ({ top: docTop - sandbox.scrollY }),
    matches: () => true,
    setAttribute: () => {},
    focus: () => {},
  });

  return { toc, sandbox, calls, targetAt };
}

test('threshold: smooth within eight viewports, instant beyond, re-aim stays instant', () => {
  const { toc, sandbox, calls, targetAt } = loadTocClass({ innerHeight: 800 });
  toc._attrs.set('offset', '0');

  // At scrollY = 0, threshold = 6400px (8 * 800).
  toc._go('near', targetAt(5600));
  assert.equal(calls.at(-1).behavior, 'smooth', '7 viewports scrolls smoothly');

  sandbox.scrollY = 0;
  toc._go('edge', targetAt(6400));
  assert.equal(calls.at(-1).behavior, 'smooth', 'exactly 8 viewports scrolls smoothly');

  sandbox.scrollY = 0;
  toc._go('just-past', targetAt(6401));
  assert.equal(calls.at(-1).behavior, 'instant', 'just past 8 viewports jumps instantly');

  // Far target at 9000 -> instant, and a 120px layout shift during re-aim stays instant.
  sandbox.scrollY = 0;
  let shiftedTop = 9000;
  const shiftingTarget = {
    isConnected: true,
    _scrollMarginTop: 0,
    getBoundingClientRect: () => ({ top: shiftedTop - sandbox.scrollY }),
    matches: () => true,
    setAttribute: () => {},
    focus: () => {},
  };
  toc._go('far', shiftingTarget);
  assert.equal(calls.at(-1).behavior, 'instant', 'far jump down is instant');
  shiftedTop = 9120;
  assert.equal(toc._steer(true), true, 're-aim corrects the 120px shift');
  assert.equal(calls.at(-1).behavior, 'instant', 're-aim after an instant jump stays instant');
  assert.equal(calls.at(-1).top, 9120);

  // Far jump back up (from 9120 to 100) -> instant.
  toc._go('top', targetAt(100));
  assert.equal(calls.at(-1).behavior, 'instant', 'far jump back up is instant');

  // Nearby jump from 100 to 900 -> smooth.
  toc._go('close-again', targetAt(900));
  assert.equal(calls.at(-1).behavior, 'smooth', 'nearby jump after landing scrolls smoothly');
});

test('scroll-margin-top aligns navbar bottom edge flush with previous card bottom edge', () => {
  const { toc, sandbox, calls, targetAt } = loadTocClass({ innerHeight: 800, barHeight: 52 });

  // Previous card ends at y=1000; gap=20px; card starts at 1020; border+padding=18.6px -> h2 at 1038.6.
  // scroll-margin-top = 38.6px. Navbar height = 52px.
  const h2 = targetAt(1038.6, 38.6);
  toc._go('tabs', h2);
  // scrollY should be 1000 - 52 = 948 so previous card's bottom (1000) sits right on navbar bottom (52).
  assert.equal(calls.at(-1).top, 948);
  assert.equal(1000 - sandbox.scrollY, 52, 'previous card bottom edge meets navbar bottom edge');

  // Without scroll-margin-top, falls back to 16px below the bar.
  sandbox.scrollY = 0;
  toc._go('plain', targetAt(1000, 0));
  assert.equal(calls.at(-1).top, 1000 - (52 + 16));
});

test('initial load jumps to a toc-generated #id hash when still at the top', () => {
  const { toc, sandbox, calls, targetAt } = loadTocClass({ innerHeight: 800, barHeight: 52 });
  const target = targetAt(2038.6, 38.6);
  toc._flat = [{ id: 'tabs', target }];
  toc._generatedIds.add('tabs');
  sandbox.location.hash = '#tabs';

  toc._fromHash(false);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].behavior, 'instant');
  assert.equal(calls[0].top, 1948);
  assert.equal(toc._activeId, 'tabs');
});

test('reduced motion jumps even for nearby entries', () => {
  const { toc, calls, targetAt } = loadTocClass({ innerHeight: 800, reduced: true });
  toc._attrs.set('offset', '0');
  toc._go('near', targetAt(300));
  assert.equal(calls.at(-1).behavior, 'instant');
});

function fixture() {
  return `<!doctype html><html lang="en"><head><style>
    body { margin: 0; }
    section { height: 2200px; }
    #spacer { height: 0; }
  </style></head><body>
    <kakao-toc for="doc" offset="0"></kakao-toc>
    <main id="doc">
      <div id="spacer"></div>
      <section><h2>One</h2></section>
      <section><h2>Two</h2></section>
      <section><h2>Three</h2></section>
      <section><h2>Four</h2></section>
      <section><h2>Five</h2></section>
      <section><h2>Six</h2></section>
    </main>
  </body></html>`;
}

test('browser: nearby entries smooth-scroll, far entries instant-jump, re-aim stays instant', { skip: !playwright && 'Playwright is not installed' }, async () => {
  const browser = await playwright.chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1000, height: 800 }, reducedMotion: 'no-preference' });
    await page.setContent(fixture());
    await page.addScriptTag({ content: TOC_JS });

    const r = await page.evaluate(async () => {
      const toc = document.querySelector('kakao-toc');
      const calls = [];
      const orig = window.scrollTo.bind(window);
      window.scrollTo = (arg, y) => {
        if (arg && typeof arg === 'object') calls.push({ top: arg.top, behavior: arg.behavior });
        return orig(arg, y);
      };
      const clickLink = (id) => toc.shadowRoot.querySelector(`a[data-id="${id}"]`).click();

      clickLink('three');
      const nearCall = calls.at(-1);

      orig({ top: 0, behavior: 'instant' });
      await new Promise((res) => setTimeout(res, 220));
      calls.length = 0;

      clickLink('five');
      const farDownCall = calls.at(-1);
      const yRightAfterDown = window.scrollY;

      document.getElementById('spacer').style.height = '200px';
      await new Promise((res) => setTimeout(res, 220));
      const reaimCall = calls.length > 1 ? calls.at(-1) : null;
      const yAfterReaim = window.scrollY;

      calls.length = 0;
      clickLink('one');
      const farUpCall = calls.at(-1);
      const yRightAfterUp = window.scrollY;

      return { nearCall, farDownCall, yRightAfterDown, reaimCall, yAfterReaim, farUpCall, yRightAfterUp, activeId: toc.activeId };
    });

    assert.equal(r.nearCall.behavior, 'smooth', 'entry within eight viewports scrolls smoothly');
    assert.equal(r.farDownCall.behavior, 'instant', 'entry beyond eight viewports jumps instantly');
    assert.ok(Math.abs(r.yRightAfterDown - r.farDownCall.top) <= 2, 'instant jump lands immediately');
    assert.ok(r.reaimCall, 're-aim ran after layout shift');
    assert.equal(r.reaimCall.behavior, 'instant', 're-aim after an instant jump stays instant');
    assert.ok(Math.abs(r.yAfterReaim - r.reaimCall.top) <= 2, 're-aim landed on shifted heading');
    assert.equal(r.farUpCall.behavior, 'instant', 'far entry scrolling back up also jumps instantly');
    assert.ok(Math.abs(r.yRightAfterUp - r.farUpCall.top) <= 2, 'instant jump back up lands immediately');
    assert.equal(r.activeId, 'one');
  } finally {
    await browser.close();
  }
});

test('browser: reduced motion always jumps even for nearby entries', { skip: !playwright && 'Playwright is not installed' }, async () => {
  const browser = await playwright.chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1000, height: 800 }, reducedMotion: 'reduce' });
    await page.setContent(fixture());
    await page.addScriptTag({ content: TOC_JS });

    const behavior = await page.evaluate(() => {
      const toc = document.querySelector('kakao-toc');
      let seen = null;
      const orig = window.scrollTo.bind(window);
      window.scrollTo = (arg, y) => {
        if (arg && typeof arg === 'object') seen = arg.behavior;
        return orig(arg, y);
      };
      toc.shadowRoot.querySelector('a[data-id="two"]').click();
      return seen;
    });

    assert.equal(behavior, 'instant', 'nearby entry still jumps under reduced motion');
  } finally {
    await browser.close();
  }
});
