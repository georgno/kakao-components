/**
 * Demo pages (<body class="demo-page">, AGENTS.md): every example is a
 * <kakao-card> whose first child is its title, <h3 slot="header">, and a
 * layout element that only arranges the example (a row of buttons, a stack)
 * is marked data-demo-wrap or data-demo-only, so the generated Code tile
 * shows the example's own markup. A card that is itself the example
 * (data-example), a card without a Code tile (data-no-code) and a card of
 * demo controls (data-demo-only) are skipped,
 * as are cards inside another card or a <template>. Other pages are not
 * checked.
 */
'use strict';

const LAYOUT = /(^|\s)(row|stack|bars|grid|demo-row|actions|wrap)(\s|$)/;

function isDemoPage(doc) {
  const body = doc.elements.find((e) => e.tag === 'body');
  const cls = body && body.attrs.get('class');
  return !!cls && /(^|\s)demo-page(\s|$)/.test(cls.value);
}

module.exports = {
  id: 'demo-cards',
  level: 'error',
  description: 'A demo card starts with its <h3 slot="header"> title; layout wrappers are marked.',
  tags: ['kakao-card'],
  check(el, ctx) {
    if (!isDemoPage(ctx.doc)) return [];
    if (ctx.has(el, 'data-example') || ctx.has(el, 'data-no-code') || ctx.has(el, 'data-demo-only')) return [];
    for (let p = el.parent; p; p = p.parent) if (p.tag === 'kakao-card' || p.tag === 'template') return [];
    const kids = el.children.filter((c) => c.tag !== 'template' && c.tag !== 'script' && c.tag !== 'style');
    const out = [];
    const first = kids[0];
    const titled = first && first.tag === 'h3' && first.slot === 'header';
    if (!titled) {
      out.push({ message: `This example card has no title: start it with <h3 slot="header">${first ? ` (it starts with <${first.tag}>)` : ''}, or mark a card that is itself the example data-example.` });
    }
    const next = kids.find((c) => !(c.tag === 'h3' && c.slot === 'header') && c.tag !== 'p' && !ctx.has(c, 'slot'));
    if (next && next.tag === 'div') {
      const cls = ctx.attr(next, 'class');
      if (cls && !cls.dynamic && LAYOUT.test(cls.value) && !/(^|\s)(toolbar|log)(\s|$)/.test(cls.value)
        && !ctx.has(next, 'data-demo-wrap') && !ctx.has(next, 'data-demo-only')) {
        out.push({ el: next, message: `<div class="${cls.value}"> only lays out the example: mark it data-demo-wrap (or data-demo-only for demo controls), so the Code tile leaves it out.` });
      }
    }
    return out;
  },
};
