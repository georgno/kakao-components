#!/usr/bin/env node
/**
 * icons.js
 * ============================================================================
 * The site's Font Awesome subset. The project's own pages (top-level, demo and
 * construction pages) draw a few dozen solid icons; loading the whole of Font
 * Awesome for them cost more than half of most pages' bytes. This tool finds
 * the icons the site's sources name and writes, from the vendored copy in
 * shared/vendor/fontawesome/:
 *
 *   subset.json                    the icon list (name -> codepoint) and the
 *                                  base and utility classes the sources use
 *   css/subset.css                 those icons' rules, those classes' rules and
 *                                  the solid @font-face, from css/all.min.css
 *   webfonts/fa-solid-subset.woff2 fa-solid-900.ttf cut down to those glyphs
 *
 * All three are generated and committed, never edited by hand. The library
 * itself needs no icon font (components take icon classes or slotted icons
 * from the page), and tools/vendor.js copies none of this: consumers bring
 * their own icons.
 *
 *   node tools/icons.js           write the list and the stylesheet, and the
 *                                 font when its glyphs differ (needs pyftsubset)
 *   node tools/icons.js --check   exit 1 when any of the three is out of date
 *                                 (Node only: the font's character map is read
 *                                 here, no Python needed)
 *   --root <dir>                  read and write there (tests, hooks)
 *
 * The font needs fonttools with brotli (Python):
 *   pip install --user fonttools brotli        (or in a venv)
 * pyftsubset is taken from $PYFTSUBSET, else from PATH. Without it the list
 * and the stylesheet are still written, the command that rebuilds the font is
 * printed and the exit code is 1.
 *
 * ----------------------------------------------------------------------------
 * SOURCES
 * ----------------------------------------------------------------------------
 * Every .html, .js, .mjs, .css and .json file the site publishes: the
 * top-level files, components/, shared/ (not shared/vendor/), templates/ and
 * recipes/. An icon counts wherever its class is written, in markup, in an
 * attribute (kakao-button icon="fas fa-gear"), in a string in a script or in
 * a comment: a few unused glyphs cost bytes, a missing one draws nothing. A
 * class built at run time from pieces ("fa-" + name) is not seen: write the
 * whole class in the source.
 *
 * A token "fa-…" that is neither a Font Awesome icon nor one of its classes,
 * or an icon that the solid font does not have (a brand or regular-only
 * icon), is an error.
 * ============================================================================
 */
'use strict';

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { spawnSync } = require('child_process');

const FA = 'shared/vendor/fontawesome';
const FILES = {
  css: `${FA}/css/all.min.css`,
  ttf: `${FA}/webfonts/fa-solid-900.ttf`,
  list: `${FA}/subset.json`,
  subsetCss: `${FA}/css/subset.css`,
  woff2: `${FA}/webfonts/fa-solid-subset.woff2`,
};
const SCAN_DIRS = ['components', 'shared', 'templates', 'recipes'];
const SCAN_SKIP = new Set(['shared/vendor']);
const SCAN_EXT = /\.(html|js|mjs|css|json)$/;
const STYLE_PREFIXES = new Set(['fa', 'fas', 'far', 'fab']);
// Also kept in the font, though no icon names it: the "o" glyph (fa-o). FreeType's
// autohinter (Chrome and Firefox on Linux) measures a font's "o" to hint its
// Latin-range glyphs (fa-hashtag is "#", fa-plus "+", fa-at "@"); without it they
// draw half a pixel off from the full font. 100 bytes buys identical rendering.
const HINTING_REFERENCE = ['6f'];

class IconError extends Error {}

/* ---- sources ------------------------------------------------------------- */

/** The site's source files under root: [relative path, text]. */
function sourceFiles(root) {
  const out = [];
  for (const f of fs.readdirSync(root).sort()) {
    if (SCAN_EXT.test(f) && fs.statSync(path.join(root, f)).isFile()) out.push(f);
  }
  const walk = (rel) => {
    if (SCAN_SKIP.has(rel)) return;
    const dir = path.join(root, rel);
    if (!fs.existsSync(dir)) return;
    for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const r = `${rel}/${e.name}`;
      if (e.isDirectory()) walk(r);
      else if (SCAN_EXT.test(e.name)) out.push(r);
    }
  };
  SCAN_DIRS.forEach(walk);
  return out.map((f) => [f, fs.readFileSync(path.join(root, f), 'utf8')]);
}

/**
 * What the sources use: `tokens` maps each fa-* class token to the files that
 * name it; `prefixes` the style classes (fa, fas, far, fab) written next to an
 * fa-* class in one string; `vars` the --fa-* custom properties they read.
 */
function scan(files) {
  const tokens = new Map();
  const prefixes = new Set();
  const vars = new Set();
  const add = (t, file) => {
    if (!tokens.has(t)) tokens.set(t, new Set());
    tokens.get(t).add(file);
  };
  for (const [file, text] of files) {
    // Not after a slash: a file path (webfonts/fa-solid-subset.woff2), never a class.
    for (const m of text.matchAll(/(^|[^\w$.\\/-])(-?-?)(fa-[a-z0-9]+(?:-[a-z0-9]+)*)(?![\w-])/g)) {
      if (m[2] === '--') vars.add(m[3]);
      else if (!m[2]) add(m[3], file);
    }
    // "fa" / "fas" are English-looking words; count them only inside a
    // quoted string that also holds an fa-* class.
    for (const m of text.matchAll(/(["'`])([^"'`\n]*?)\1/g)) {
      if (!/(^|\s)fa-[a-z0-9]/.test(m[2])) continue;
      for (const w of m[2].split(/\s+/)) if (STYLE_PREFIXES.has(w)) prefixes.add(w);
    }
  }
  return { tokens, prefixes, vars };
}

/* ---- the Font Awesome stylesheet ----------------------------------------- */

/** Top-level rules of a stylesheet: { prelude, body } (body without braces). */
function parseRules(css) {
  const rules = [];
  let i = 0;
  let header = '';
  while (i < css.length) {
    if (css.startsWith('/*', i)) {
      const end = css.indexOf('*/', i + 2) + 2;
      if (!rules.length && !header) header = css.slice(i, end);
      i = end;
      continue;
    }
    if (/\s/.test(css[i])) { i++; continue; }
    const open = css.indexOf('{', i);
    if (open < 0) break;
    let depth = 1;
    let j = open + 1;
    for (; j < css.length && depth; j++) {
      if (css[j] === '{') depth++;
      else if (css[j] === '}') depth--;
      else if (css[j] === '"' || css[j] === "'") j = css.indexOf(css[j], j + 1);
    }
    rules.push({ prelude: css.slice(i, open).trim(), body: css.slice(open + 1, j - 1) });
    i = j;
  }
  return { header, rules };
}

/** Selectors of a list, split on top-level commas. */
function splitSelectors(prelude) {
  const out = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < prelude.length; i++) {
    const c = prelude[i];
    if (c === '(') depth++;
    else if (c === ')') depth--;
    else if (c === ',' && !depth) { out.push(prelude.slice(start, i).trim()); start = i + 1; }
  }
  out.push(prelude.slice(start).trim());
  return out;
}

const ICON_SELECTOR = /^\.(fa-[a-z0-9-]+)::?before$/;

/** Icon names -> codepoint (lower-case hex), and every other class Font Awesome defines. */
function iconTable(rules) {
  const icons = new Map();
  const classes = new Set();
  const visit = (list) => {
    for (const r of list) {
      if (r.prelude.startsWith('@media')) { visit(parseRules(r.body).rules); continue; }
      if (r.prelude.startsWith('@')) continue;
      const sels = splitSelectors(r.prelude);
      const content = /^content:"\\([0-9a-f]{1,6})"$/i.exec(r.body);
      if (content && sels.every((s) => ICON_SELECTOR.test(s))) {
        for (const s of sels) icons.set(ICON_SELECTOR.exec(s)[1], content[1].toLowerCase());
        continue;
      }
      for (const s of sels) for (const m of s.matchAll(/\.([\w-]+)/g)) classes.add(m[1]);
    }
  };
  visit(rules);
  return { icons, classes };
}

/* ---- font files: character maps ------------------------------------------ */

/** Codepoints a cmap table maps to a glyph (formats 4 and 12). */
function cmapCodepoints(buf) {
  const n = buf.readUInt16BE(2);
  let best = null;
  for (let k = 0; k < n; k++) {
    const platform = buf.readUInt16BE(4 + k * 8);
    const encoding = buf.readUInt16BE(6 + k * 8);
    const offset = buf.readUInt32BE(8 + k * 8);
    const format = buf.readUInt16BE(offset);
    const unicode = platform === 0 || (platform === 3 && (encoding === 1 || encoding === 10));
    if (!unicode || (format !== 4 && format !== 12)) continue;
    if (!best || (format === 12 && best.format === 4)) best = { format, offset };
  }
  if (!best) throw new IconError('the font has no Unicode character map');
  const cps = new Set();
  const o = best.offset;
  if (best.format === 12) {
    const groups = buf.readUInt32BE(o + 12);
    for (let g = 0; g < groups; g++) {
      const start = buf.readUInt32BE(o + 16 + g * 12);
      const end = buf.readUInt32BE(o + 20 + g * 12);
      const glyph = buf.readUInt32BE(o + 24 + g * 12);
      for (let c = start; c <= end; c++) if (glyph + c - start) cps.add(c);
    }
    return cps;
  }
  const segs = buf.readUInt16BE(o + 6) / 2;
  const ends = o + 14;
  const starts = ends + segs * 2 + 2;
  const deltas = starts + segs * 2;
  const ranges = deltas + segs * 2;
  for (let s = 0; s < segs; s++) {
    const end = buf.readUInt16BE(ends + s * 2);
    const start = buf.readUInt16BE(starts + s * 2);
    const delta = buf.readInt16BE(deltas + s * 2);
    const range = buf.readUInt16BE(ranges + s * 2);
    for (let c = start; c <= end && c !== 0xffff; c++) {
      let glyph;
      if (!range) glyph = (c + delta) & 0xffff;
      else {
        glyph = buf.readUInt16BE(ranges + s * 2 + range + (c - start) * 2);
        if (glyph) glyph = (glyph + delta) & 0xffff;
      }
      if (glyph) cps.add(c);
    }
  }
  return cps;
}

/** The cmap table of a TrueType/OpenType file. */
function sfntCmap(buf) {
  const n = buf.readUInt16BE(4);
  for (let k = 0; k < n; k++) {
    const rec = 12 + k * 16;
    if (buf.toString('latin1', rec, rec + 4) === 'cmap') {
      const off = buf.readUInt32BE(rec + 8);
      return buf.subarray(off, off + buf.readUInt32BE(rec + 12));
    }
  }
  throw new IconError('the font has no cmap table');
}

/** The cmap table of a WOFF2 file (its tables are one brotli stream; cmap is never transformed). */
function woff2Cmap(buf) {
  if (buf.toString('latin1', 0, 4) !== 'wOF2') throw new IconError('not a WOFF2 file');
  const numTables = buf.readUInt16BE(12);
  const compressed = buf.readUInt32BE(20);
  let p = 48;
  const base128 = () => {
    let v = 0;
    for (let k = 0; k < 5; k++) {
      const b = buf[p++];
      v = v * 128 + (b & 0x7f);
      if (!(b & 0x80)) return v;
    }
    throw new IconError('bad WOFF2 table directory');
  };
  let at = 0;
  let cmap = null;
  for (let k = 0; k < numTables; k++) {
    const flags = buf[p++];
    const tagIndex = flags & 0x3f;
    if (tagIndex === 0x3f) p += 4;
    const version = flags >> 6;
    const orig = base128();
    // glyf (10) and loca (11) are transformed at version 0, hmtx (3) at version 1.
    const transformed = ((tagIndex === 10 || tagIndex === 11) && version === 0) || (tagIndex === 3 && version === 1);
    const length = transformed ? base128() : orig;
    if (tagIndex === 0) cmap = { at, length };
    at += length;
  }
  if (!cmap) throw new IconError('the font has no cmap table');
  const data = zlib.brotliDecompressSync(buf.subarray(p, p + compressed));
  return data.subarray(cmap.at, cmap.at + cmap.length);
}

const fontCodepoints = (buf) => cmapCodepoints(buf.toString('latin1', 0, 4) === 'wOF2' ? woff2Cmap(buf) : sfntCmap(buf));
const hex = (cp) => cp.toString(16);

/* ---- the subset ----------------------------------------------------------- */

/**
 * The subset for these sources: { list, css, codepoints, errors }.
 * faCss is all.min.css, solid the codepoints of fa-solid-900.ttf.
 */
function build(files, faCss, solid) {
  const { header, rules } = parseRules(faCss);
  const { icons, classes } = iconTable(rules);
  const used = scan(files);
  const errors = [];
  const keepIcons = new Map();
  for (const [t, where] of [...used.tokens].sort(([a], [b]) => a.localeCompare(b))) {
    const at = [...where].sort().join(', ');
    if (icons.has(t)) {
      const cp = icons.get(t);
      if (solid.has(parseInt(cp, 16))) keepIcons.set(t, cp);
      else errors.push(`${t} is not in the solid font (a brand or regular-only icon), in ${at}`);
    } else if (!classes.has(t)) errors.push(`${t} is not a Font Awesome icon or class, in ${at}`);
  }
  const keepClasses = new Set([...used.prefixes, ...[...used.tokens.keys()].filter((t) => classes.has(t))]);
  const isUsed = (c) => keepClasses.has(c) || keepIcons.has(c);

  const out = [];
  const keyframesUsed = new Set();
  const emit = (list, sink) => {
    for (const r of list) {
      if (r.prelude.startsWith('@media')) {
        const inner = [];
        emit(parseRules(r.body).rules, inner);
        if (inner.length) sink.push(`${r.prelude}{${inner.join('')}}`);
        continue;
      }
      if (/^@(-webkit-)?keyframes/.test(r.prelude)) { sink.push(r); continue; } // decided below
      if (r.prelude === '@font-face') {
        if (/font-family:"Font Awesome 6 Free"/.test(r.body) && /font-weight:900/.test(r.body)) {
          sink.push(`@font-face{${r.body.replace(/src:[^;}]*/, 'src:url(../webfonts/fa-solid-subset.woff2) format("woff2")')}}`);
        }
        continue;
      }
      if (r.prelude.startsWith('@')) continue;
      const sels = splitSelectors(r.prelude).filter((s) => {
        const cls = [...s.matchAll(/\.([\w-]+)/g)].map((m) => m[1]);
        if (cls.length) return cls.every(isUsed);
        // :host,:root custom properties: kept when a source reads one of them.
        return [...r.body.matchAll(/--(fa-[\w-]+)\s*:/g)].some((m) => used.vars.has(m[1]));
      });
      if (!sels.length) continue;
      for (const m of r.body.matchAll(/animation-name:([\w-]+)/g)) keyframesUsed.add(m[1]);
      sink.push(`${sels.join(',')}{${r.body}}`);
    }
  };
  emit(rules, out);
  const lines = out
    .filter((r) => typeof r === 'string' || keyframesUsed.has(r.prelude.split(/\s+/)[1]))
    .map((r) => (typeof r === 'string' ? r : `${r.prelude}{${r.body}}`));

  const codepoints = [...new Set([...keepIcons.values(), ...HINTING_REFERENCE])].sort();
  const version = (/Font Awesome Free ([\d.]+)/.exec(header) || [])[1] || '';
  const css = `${header.replace(/\s*\*\/$/, '')}
 *
 * Subset for this site, generated by tools/icons.js from css/all.min.css:
 * ${keepIcons.size} icons (${codepoints.length} glyphs with "o", see tools/icons.js), solid only. Never edit by hand; run
 * node tools/icons.js after using a new icon.
 */
${lines.join('\n')}
`;
  const list = {
    $comment: 'Generated by tools/icons.js from the site sources; never edit by hand.',
    source: `Font Awesome Free ${version} (css/all.min.css, webfonts/fa-solid-900.ttf)`,
    font: 'webfonts/fa-solid-subset.woff2',
    classes: [...keepClasses].sort(),
    icons: Object.fromEntries(keepIcons),
    codepoints,
  };
  return { list: `${JSON.stringify(list, null, 2)}\n`, css, codepoints, errors };
}

/** The pyftsubset command line that writes the subset font. */
function subsetCommand(root, codepoints, exe = 'pyftsubset') {
  return [exe, path.join(root, FILES.ttf),
    `--unicodes=${codepoints.map((c) => `U+${c}`).join(',')}`,
    '--flavor=woff2', '--layout-features=*', '--no-hinting', '--name-IDs=*', '--name-languages=*',
    `--output-file=${path.join(root, FILES.woff2)}`];
}

function findPyftsubset() {
  const cands = [process.env.PYFTSUBSET, 'pyftsubset'].filter(Boolean);
  for (const c of cands) {
    const r = spawnSync(c, ['--help'], { stdio: 'ignore' });
    if (!r.error && r.status === 0) return c;
  }
  return null;
}

/** Codepoints (hex) of the committed subset font, or null when it is missing. */
function subsetFontCodepoints(root) {
  const f = path.join(root, FILES.woff2);
  if (!fs.existsSync(f)) return null;
  return [...fontCodepoints(fs.readFileSync(f))].map(hex).sort();
}

const read = (root, rel) => (fs.existsSync(path.join(root, rel)) ? fs.readFileSync(path.join(root, rel), 'utf8') : null);

function generate(root) {
  const solid = fontCodepoints(fs.readFileSync(path.join(root, FILES.ttf)));
  return build(sourceFiles(root), read(root, FILES.css), solid);
}

function main(argv) {
  const check = argv.includes('--check');
  const r = argv.indexOf('--root');
  const root = r >= 0 ? path.resolve(argv[r + 1]) : path.join(__dirname, '..');
  let res;
  try {
    res = generate(root);
  } catch (e) {
    if (!(e instanceof IconError)) throw e;
    console.error(`icons: ${e.message}`);
    return 1;
  }
  for (const e of res.errors) console.error(`icons: ${e}`);
  if (res.errors.length) {
    console.error('icons: write the whole class of a solid icon (fas fa-<name>) in the source.');
    return 1;
  }
  const font = subsetFontCodepoints(root);
  const fontOk = !!font && font.join() === res.codepoints.join();
  const stale = [[FILES.list, res.list], [FILES.subsetCss, res.css]].filter(([f, text]) => read(root, f) !== text);

  if (check) {
    for (const [f] of stale) console.error(`icons: ${f} is out of date`);
    let had = {};
    try { had = JSON.parse(read(root, FILES.list) || '{}').icons || {}; } catch { /* reported as stale */ }
    const now = JSON.parse(res.list).icons;
    const added = Object.keys(now).filter((n) => !(n in had));
    const removed = Object.keys(had).filter((n) => !(n in now));
    if (added.length) console.error(`icons: new in the sources: ${added.join(' ')}`);
    if (removed.length) console.error(`icons: no longer used: ${removed.join(' ')}`);
    if (!fontOk) {
      const have = new Set(font || []);
      const want = new Set(res.codepoints);
      const missing = res.codepoints.filter((c) => !have.has(c));
      const extra = [...have].filter((c) => !want.has(c));
      console.error(`icons: ${FILES.woff2} ${font ? `does not match the icon list (missing ${missing.join(' ') || '-'}, extra ${extra.join(' ') || '-'})` : 'is missing'}`);
    }
    if (stale.length || !fontOk) {
      console.error('icons: run node tools/icons.js (the font needs pyftsubset: pip install --user fonttools brotli) and stage the result.');
      return 1;
    }
    console.log(`icons: up to date (${Object.keys(JSON.parse(res.list).icons).length} icons)`);
    return 0;
  }

  for (const [f, text] of stale) {
    fs.writeFileSync(path.join(root, f), text);
    console.log(`icons: wrote ${f}`);
  }
  if (fontOk) return 0;
  const exe = findPyftsubset();
  if (!exe) {
    console.error(`icons: ${FILES.woff2} needs rebuilding, and pyftsubset was not found (pip install --user fonttools brotli, or set PYFTSUBSET). Then run node tools/icons.js again, or:`);
    console.error(`  ${subsetCommand(root, res.codepoints).join(' ')}`);
    return 1;
  }
  const [cmd, ...args] = subsetCommand(root, res.codepoints, exe);
  const run = spawnSync(cmd, args, { stdio: 'inherit' });
  if (run.status !== 0) return 1;
  if (subsetFontCodepoints(root).join() !== res.codepoints.join()) {
    console.error(`icons: ${FILES.woff2} was written but its character map does not match the list`);
    return 1;
  }
  console.log(`icons: wrote ${FILES.woff2}`);
  return 0;
}

module.exports = { FILES, scan, parseRules, iconTable, build, fontCodepoints, woff2Cmap, sfntCmap, cmapCodepoints, sourceFiles, generate, main };

if (require.main === module) process.exitCode = main(process.argv.slice(2));
