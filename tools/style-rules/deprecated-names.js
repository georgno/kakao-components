/**
 * Renamed API: an old name still works for one minor release, but a page
 * should use the new one before it goes. Each entry says what replaces it.
 * Old names leave this list (and the components) in the release after next.
 */
'use strict';

const OLD = {
  'kakao-setting': [{ attr: 'variant', value: 'danger', use: 'tone="danger"' }],
  'kakao-spinner': [{ attr: 'stacked', use: 'layout="stacked"' }],
};

module.exports = {
  id: 'deprecated-names',
  level: 'warning',
  description: 'Renamed attributes use their new name.',
  tags: Object.keys(OLD),
  check(el, ctx) {
    const out = [];
    for (const old of OLD[el.tag] || []) {
      const a = ctx.attr(el, old.attr);
      if (!a || a.dynamic) continue;
      if (old.value !== undefined && a.value.trim() !== old.value) continue;
      const was = old.value !== undefined ? `${old.attr}="${old.value}"` : old.attr;
      out.push({ line: a.line, column: a.column, message: `${was} on <${el.tag}> is deprecated: use ${old.use}.` });
    }
    return out;
  },
};
