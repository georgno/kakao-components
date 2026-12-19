'use strict';
/* shared/page-cloak.js: which kakao-* elements count as drawn by the server, so
   the page is shown at the end of parsing instead of after the scripts. The
   browser side (hiding, revealing, timing) is checked in a real browser. */
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');

const { drawn, allDrawn, viewportTags } = require(path.join(__dirname, '../../../shared/page-cloak.js'));

// Just enough of an element for the checks: a name, a shadow root or not,
// :defined or not, a server-written inner button or not, hidden ancestor, and top.
function el(localName, { shadow = false, defined = false, inner = false, hidden = false, top = 0, onRect = null } = {}) {
  return {
    localName,
    shadowRoot: shadow ? {} : null,
    matches: (sel) => sel === ':defined' && defined,
    querySelector: (sel) => (sel === ':scope > :is(button, a).kakao-button-inner' && inner ? {} : null),
    closest: (sel) => (sel === '[hidden]' && hidden ? {} : null),
    getBoundingClientRect: () => {
      if (onRect) onRect();
      return { top };
    },
  };
}

test('a shadow component with a declarative root is drawn, one without is not', () => {
  assert.equal(drawn(el('kakao-badge', { shadow: true })), true);
  assert.equal(drawn(el('kakao-badge')), false);
  assert.equal(drawn(el('kakao-description-list')), false); // no frame exists
});

test('a defined component is drawn (its script already ran)', () => {
  assert.equal(drawn(el('kakao-tabs', { defined: true })), true);
});

test('a button counts as drawn only with its server-written inner button', () => {
  assert.equal(drawn(el('kakao-button', { inner: true })), true);
  assert.equal(drawn(el('kakao-button')), false);
  assert.equal(drawn(el('kakao-chip-list', { inner: true })), false); // only the button adopts server markup
});

test('the page counts as drawn only when every kakao-* element is', () => {
  const p = el('p');
  const framed = [p, el('kakao-card', { shadow: true }), el('kakao-button', { inner: true })];
  assert.equal(allDrawn(framed), true);
  assert.equal(allDrawn([...framed, el('kakao-table')]), false);
  assert.equal(allDrawn([...framed, el('kakao-avatar-group')]), false);
  assert.equal(allDrawn([p, el('div')]), false); // no components: the fallback (fonts) as before
  assert.equal(allDrawn([]), false);
});

test('viewportTags picks visible undrawn tags down through limit, skipping hidden and off-screen', () => {
  let rectCalls = 0;
  const count = () => { rectCalls++; };
  const elements = [
    el('header'),
    el('kakao-header-bar', { top: 0, onRect: count }),
    el('kakao-button', { defined: true, top: 10, onRect: count }), // already defined: skipped before rect
    el('kakao-badge', { shadow: true, top: 20, onRect: count }), // declarative shadow root: skipped before rect
    el('kakao-card', { hidden: true, top: 30, onRect: count }), // inside [hidden]: skipped
    el('kakao-card', { top: 400, onRect: count }), // visible copy of same tag: included
    el('kakao-card', { top: 500, onRect: count }), // duplicate tag: skipped before rect
    el('kakao-tree-view', { top: 1500, onRect: count }), // below limit: excluded
    el('kakao-accordion', { top: -200, onRect: count }), // above scrolled viewport: included
  ];
  assert.deepEqual(viewportTags(elements, 1000), ['kakao-header-bar', 'kakao-card', 'kakao-accordion']);
  // Only header-bar, visible card, tree-view, and accordion needed getBoundingClientRect
  assert.equal(rectCalls, 4);
});

test('the preloaded fonts exist and are the ones the site CSS uses', () => {
  const fs = require('fs');
  const { FONTS } = require(path.join(__dirname, '../../../shared/page-cloak.js'));
  const shared = path.join(__dirname, '../../../shared');
  const css = fs.readFileSync(path.join(shared, 'font.css'), 'utf8') + fs.readFileSync(path.join(shared, 'vendor/fontawesome/css/subset.css'), 'utf8');
  for (const file of FONTS) {
    assert.ok(fs.existsSync(path.join(shared, file)), `${file} exists`);
    assert.ok(css.includes(path.basename(file)), `${file} is used by font.css or the icon subset`);
  }
});

test('the render hold waits for an id no page has, and ends before the safety reveal', () => {
  const fs = require('fs');
  const { HOLD_ID, HOLD_MAX } = require(path.join(__dirname, '../../../shared/page-cloak.js'));
  const root = path.join(__dirname, '../../..');
  for (const page of fs.readdirSync(root).filter((f) => f.endsWith('.html'))) {
    assert.ok(!fs.readFileSync(path.join(root, page), 'utf8').includes(`id="${HOLD_ID}"`), `${page} has no #${HOLD_ID}`);
  }
  const source = fs.readFileSync(path.join(root, 'shared/page-cloak.js'), 'utf8');
  const safety = Number(/setTimeout\(reveal, (\d+)\)/.exec(source)[1]);
  assert.ok(HOLD_MAX < safety, 'the hold is released before the safety reveal');
});
