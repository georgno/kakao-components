'use strict';
/*
 * Every component's header against its code: each observed attribute is a
 * documented attribute, each event the component dispatches is a documented
 * event, and each trigger it registers with KakaoComponents is in its
 * TRIGGERS section. The manifest is built from the headers, so this is what
 * keeps custom-elements.json (and the catalog, api.js, the vocabulary test)
 * from silently missing API.
 *
 * Read from the source text: observedAttributes arrays, and string literals
 * passed to new CustomEvent( / new Event( or to the components' dispatch
 * helpers (_dispatch, _emit, _emitFocus, _fire). ALLOW lists what is not an
 * event of the component, each with its reason.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { build } = require('../manifest');

const ROOT = path.join(__dirname, '../..');
const manifest = build(ROOT);
const declOf = new Map(manifest.modules.flatMap((m) => m.declarations).map((d) => [d.tagName, d]));

/** Names, per component, that look like API in the source but aren't the component's own. */
const ALLOW = {
  list: { top: 'list._fire(edge) runs the edge bounce; "top" / "bottom" are its argument, not events', bottom: 'see top' },
  'range-slider': {
    'label-low': 'deprecated name of low-label, still read; the header names it under low-label instead of listing it (the vocabulary forbids label-<thing>)',
    'label-high': 'see label-low',
  },
  'settings-group': {
    variant: 'kakao-setting: deprecated variant="danger" (read when tone is absent, until the release after next); the header names it under DEPRECATED, not ATTRIBUTES',
  },
  'number-input': {
    input: 'light DOM: re-sent on the wrapped native <input> the page wrote, as the native field would',
    change: 'see input',
  },
};
/** Allowed in every component. */
const ALLOW_ALL = {
  slotchange: 'replayed on an inner <slot> that a declarative shadow root came with already filled, as a fresh root fires it; never leaves the shadow root',
};
/** Native ARIA attributes a component observes to forward or mirror them; they're not part of its own API. */
const NATIVE_ATTRIBUTE = /^aria-/;

const code = (src) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

function classesOf(src) {
  // class bodies in source order, with the tag each is defined as
  const tags = new Map();
  const consts = new Map([...src.matchAll(/const\s+(\w+)\s*=\s*'(kakao-[a-z-]+)'/g)].map((m) => [m[1], m[2]]));
  for (const m of src.matchAll(/customElements\.define\(\s*([^,]+?)\s*,\s*(\w+)/g)) {
    const a = m[1].trim();
    tags.set(m[2], /^['"]/.test(a) ? a.slice(1, -1) : consts.get(a));
  }
  const starts = [...src.matchAll(/class\s+(\w+)(?:\s+extends\s+[\w.]+)?\s*\{/g)].map((m) => ({ name: m[1], at: m.index }));
  return starts.map((c, i) => ({ ...c, tag: tags.get(c.name), body: src.slice(c.at, i + 1 < starts.length ? starts[i + 1].at : src.length) }));
}

function observed(body) {
  const m = /static\s+get\s+observedAttributes\s*\(\)\s*\{\s*return\s*\[([\s\S]*?)\]/.exec(body);
  return m ? [...m[1].matchAll(/['"]([a-z][a-z0-9-]*)['"]/g)].map((x) => x[1]) : [];
}

function dispatched(body) {
  const names = new Set();
  for (const m of body.matchAll(/new\s+(?:Custom)?Event\(\s*['"]([a-z][a-z0-9-]*)['"]/g)) names.add(m[1]);
  for (const m of body.matchAll(/\b_(?:dispatch|emit|emitFocus|fire)\(\s*['"]([a-z][a-z0-9-]*)['"]/g)) names.add(m[1]);
  for (const m of body.matchAll(/new\s+CustomEvent\(\s*\w+\s*\?\s*['"]([a-z-]+)['"]\s*:\s*['"]([a-z-]+)['"]/g)) { names.add(m[1]); names.add(m[2]); }
  return [...names];
}

const dirs = fs.readdirSync(path.join(ROOT, 'components')).filter((n) => fs.existsSync(path.join(ROOT, 'components', n, `${n}.js`))).sort();

function gaps() {
  const out = [];
  for (const name of dirs) {
    const src = code(fs.readFileSync(path.join(ROOT, 'components', name, `${name}.js`), 'utf8'));
    const allow = { ...ALLOW_ALL, ...(ALLOW[name] || {}) };
    const classes = classesOf(src);
    const fileEvents = new Set([...declOf.values()].filter((d) => d.kakao.script === `components/${name}/${name}.js`).flatMap((d) => (d.events || []).map((e) => e.name)));
    for (const c of classes) {
      const d = c.tag && declOf.get(c.tag);
      if (!d) continue;
      const attrs = new Set((d.attributes || []).map((a) => a.name.replace(/\*$/, '')));
      const wild = (d.attributes || []).filter((a) => a.name.endsWith('*')).map((a) => a.name.slice(0, -1));
      for (const a of observed(c.body)) {
        if (!attrs.has(a) && !wild.some((w) => a.startsWith(w)) && !allow[a] && !NATIVE_ATTRIBUTE.test(a)) out.push(`${c.tag}: observed attribute "${a}" is not in the header's ATTRIBUTES`);
      }
    }
    // events: per file (helpers often live in a shared base or the main class)
    for (const e of dispatched(src)) {
      if (!fileEvents.has(e) && !allow[e]) out.push(`${name}: dispatches "${e}", which the header's EVENTS doesn't list`);
    }
    // triggers: the names registered for discovery, both ways
    const reg = /KakaoComponents\.register\(\s*[^,]+,\s*(?:\{\s*triggers:\s*)?\[([^\]]*)\]/.exec(src);
    const registered = reg ? [...reg[1].matchAll(/['"]([a-z][a-z0-9-]*)['"]/g)].map((m) => m[1]) : [];
    const documented = new Set([...declOf.values()].filter((d) => d.kakao.script === `components/${name}/${name}.js`).flatMap((d) => (d.kakao.triggers || []).map((t) => t.name)));
    for (const t of registered) if (!documented.has(t)) out.push(`${name}: registers trigger "${t}", which the header's TRIGGERS doesn't list`);
    for (const t of documented) if (!registered.includes(t)) out.push(`${name}: the header's TRIGGERS lists "${t}", which it doesn't register`);
  }
  return out;
}

test('every observed attribute, dispatched event and registered trigger is in the header', () => {
  assert.deepEqual(gaps(), []);
});

module.exports = { gaps };
