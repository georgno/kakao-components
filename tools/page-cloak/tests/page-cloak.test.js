'use strict';
/* shared/page-cloak.js: which kakao-* elements count as drawn by the server, so
   the page is shown at the end of parsing instead of after the scripts. The
   browser side (hiding, revealing, timing) is checked in a real browser. */
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');

const { drawn, allDrawn } = require(path.join(__dirname, '../../../shared/page-cloak.js'));

// Just enough of an element for the checks: a name, a shadow root or not,
// :defined or not, and a server-written inner button or not.
function el(localName, { shadow = false, defined = false, inner = false } = {}) {
  return {
    localName,
    shadowRoot: shadow ? {} : null,
    matches: (sel) => sel === ':defined' && defined,
    querySelector: (sel) => (sel === ':scope > button.kakao-button-inner' && inner ? {} : null),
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
