#!/usr/bin/env node
/**
 * manifest.js
 * ============================================================================
 * Writes custom-elements.json (the Custom Elements Manifest format, schema
 * 2.1.0) from the components' header doc comments and settings blocks. Node
 * only, no packages.
 *
 *   node tools/manifest.js           write custom-elements.json
 *   node tools/manifest.js --check   exit 1 when it is out of date
 *   node tools/manifest.js --strict  list every header problem (file:line)
 *                                    and exit 1 when there is any
 *
 * What it reads, per components/<name>/<name>.js:
 *  - The header comment (the first block comment). Sections are a title
 *    on one line between two lines of dashes. The API titles are
 *      ATTRIBUTES, PROPERTIES, METHODS, EVENTS, SLOTS
 *    optionally followed by "· kakao-x" (the section belongs to that tag)
 *    and a parenthesised note: "EVENTS · kakao-tab (bubble, composed)".
 *    CATALOG and FILES are read too. Other sections (USAGE, STATIC,
 *    TRIGGERS, ACCESSIBILITY, …) are prose and are not read.
 *  - An entry is a line indented 1–4 spaces: the name(s), two or more
 *    spaces, the description; deeper lines continue it. Several names are
 *    joined with " · " ("name · value · form"), never ", ". A method names
 *    its call ("setChecked(index, checked)"); an event's description starts
 *    with its detail ("{ name, index }  fired when …"). Names in one entry
 *    are at most 64 characters: split a longer list into several entries.
 *    An optional type column follows the name (string, number, boolean, JSON).
 *    A line indented 1–4 that is no entry is a problem; prose in an API
 *    section starts at indent 0.
 *  - Allowed attribute values: a list joined with " · " or " | " at the start
 *    of the description, "(default)" after one of them ("sm · md (default) · lg").
 *  - An event's detail: the { … } in its description.
 *  - Parts: a line "Parts: a, b." (or "Part: a.").
 *  - FILES: script, css (light-DOM CSS the page must load, or none), requires
 *    (components to load first, in this order), enhanced (components used
 *    when loaded).
 *  - CSS custom properties: the component's settings block (public name and
 *    default), not the prose.
 *  - CATALOG: "for" (one line, what the component is for) becomes the main
 *    element's summary; "not for" (when not to use it, and what to use
 *    instead) becomes kakao.notFor. CATALOG.md is built from them
 *    (tools/catalog.js).
 *
 * Each declaration carries the library's own fields under "kakao":
 *   { script, css: [], frames: [], lightDom, requires: [tags], enhancedBy: [tags], notFor }.
 * frames are the generated first frames in the folder (<name>.frame.html,
 * tools/export-first-frames.js), declarative shadow roots for servers.
 * A header that doesn't follow the format is fixed in the header, never
 * special-cased here. --strict reports, with file and line, everything the
 * parser would otherwise skip: a non-canonical API title (PUBLIC API, API,
 * …), a title over two lines, an "EVENTS: …"-style heading outside a dashed
 * title, an indented line that is no entry, and a name its kind rejects.
 * (The default run and --check don't fail on these yet.)
 * ============================================================================
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { readComponents } = require('./export-tokens/sources');

const ROOT = path.join(__dirname, '..');
const OUT = 'custom-elements.json';

class ManifestError extends Error {}

/* ---- header ------------------------------------------------------------- */

/** The header comment's lines, without the leading " * ". */
function headerLines(src, file) {
  const start = src.indexOf('/*');
  const end = src.indexOf('*/', start);
  if (start < 0 || end < 0) throw new ManifestError(`${file}: no header comment`);
  return src
    .slice(start + 2, end)
    .split('\n')
    .map((l) => l.replace(/^\s*\*? ?/, ''));
}

const isRule = (l) => /^-{20,}$/.test(l.trim()) || /^={20,}$/.test(l.trim());

const isDash = (l) => /^-{20,}$/.test(l.trim());
/** An API keyword starting a line in capitals: a section title, or a heading that should be one. */
const API_WORD = /^(ATTRIBUTES|PROPERTIES|METHODS|EVENTS|SLOTS)\b/;

/**
 * { intro: [lines], sections: [{ title, line, first, lines }] }. line is the
 * title's index in `lines`, first the index of the section's first line.
 * report(index, message) hears about titles split over two lines and API
 * headings written as plain lines (both make the parser lose entries).
 */
function sectionsOf(lines, report = () => {}) {
  const sections = [];
  const intro = [];
  let cur = null;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (isDash(l) && i + 2 < lines.length && isDash(lines[i + 2])) {
      cur = { title: lines[i + 1].trim(), line: i + 1, first: i + 3, lines: [] };
      sections.push(cur);
      i += 2;
      continue;
    }
    if (isDash(l) && i + 3 < lines.length && lines[i + 1].trim() && lines[i + 2].trim() && isDash(lines[i + 3])) {
      report(i + 1, `section title spans two lines ("${lines[i + 1].trim()}" / "${lines[i + 2].trim()}"): put it on one line`);
    } else if (API_WORD.test(l.trim()) && !isDash(lines[i - 1] || '')) {
      report(i, `"${l.trim()}" is an API heading outside a dashed title: make it a section`);
    }
    if (cur) cur.lines.push(l);
    else intro.push(l);
  }
  return { intro, sections };
}

/** A canonical API title: the kind, then optionally "· kakao-x" and a (note). */
const CANONICAL = /^(ATTRIBUTES|PROPERTIES|METHODS|EVENTS|SLOTS)(?: · kakao-[a-z-]+)?(?: \([^()]*\))?$/;

const KIND = [
  [/^ATTRIBUTES\b|\bATTRIBUTES\b/, 'attributes'],
  [/^EVENTS\b|\bEVENTS$/, 'events'],
  [/^SLOTS\b|\bSLOTS$/, 'slots'],
  [/^FILES$/, 'files'],
  [/^CATALOG$/, 'catalog'],
  [/^(PROPERTIES|METHODS|PUBLIC API|PUBLIC METHODS|API)\b/, 'members'],
];

function kindOf(title) {
  for (const [re, kind] of KIND) if (re.test(title)) return kind;
  return null;
}

/** Splits at a separator that is not inside (), {} or []. */
function splitTop(text, sepRe) {
  const out = [];
  let depth = 0;
  let cur = '';
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if ('({['.includes(c)) depth++;
    if (')}]'.includes(c)) depth--;
    if (depth === 0) {
      const m = sepRe.exec(text.slice(i));
      if (m && m.index === 0) {
        out.push(cur);
        cur = '';
        i += m[0].length - 1;
        continue;
      }
    }
    cur += c;
  }
  out.push(cur);
  return out.map((s) => s.trim()).filter(Boolean);
}

/**
 * Entries of an API section: [{ names: [], type?, description, index }].
 * report(index, message) hears about indented lines that are no entry.
 */
function entriesOf(lines, report = () => {}) {
  const entries = [];
  let cur = null;
  let curIndent = 0;
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    if (!raw.trim()) {
      cur = null;
      continue;
    }
    const indent = raw.match(/^ */)[0].length;
    const text = raw.trim();
    if (cur && indent > curIndent) {
      cur.description += ` ${text}`;
      continue;
    }
    // name(s)  [type]  description
    const m = indent <= 4 && /^(\S(?:.*?\S)?)(?:\s{2,}(.*))?$/.exec(text);
    const next = lines[i + 1] || '';
    const nextIndent = next.match(/^ */)[0].length;
    if (m && m[2] !== undefined && m[1].length <= 64 && !/[.;!?]$/.test(m[1])) {
      cur = { names: m[1], description: m[2], index: i };
    } else if (m && /^"?[a-z][\w-]*"?(?: · "?[a-z][\w-]*"?)*$/.test(text) && next.trim() && nextIndent > indent) {
      cur = { names: text, description: '', index: i };
    } else {
      // Prose: allowed at indent 0. An indented line here was meant as an
      // entry and would be lost.
      if (indent >= 1 && indent <= 4) report(i, `not an entry (want "name  description", two spaces): "${text}"`);
      cur = null;
      continue;
    }
    curIndent = indent;
    const t = /^(string|number|boolean|JSON)\s{2,}(.*)$/.exec(cur.description);
    if (t) {
      cur.type = t[1];
      cur.description = t[2];
    }
    entries.push(cur);
  }
  return entries.map((e) => ({
    ...e,
    names: splitTop(e.names, /^\s*(·|\s\/\s)\s*/).map((n) => n.replace(/^"|"$/g, '')),
    description: e.description.trim(),
  }));
}

/** "sm · md (default) · lg: …" → { values, default } */
function enumOf(description) {
  const head = description.split(/: |\. |\.$|;/)[0];
  const parts = head.split(/\s+(?:·|\|)\s+/);
  if (parts.length < 2) return null;
  let def = null;
  const values = [];
  for (let p of parts) {
    p = p.trim();
    if (/\(default\)$/.test(p)) {
      p = p.replace(/\s*\(default\)$/, '');
      def = p.replace(/^"|"$/g, '');
    }
    p = p.replace(/^"|"$/g, '');
    if (!/^[a-z0-9][a-z0-9-]*$/.test(p)) return null;
    values.push(p);
  }
  return { values, default: def };
}

function detailOf(description) {
  const i = description.indexOf('{');
  if (i < 0 || i > 12) return null;
  let depth = 0;
  for (let k = i; k < description.length; k++) {
    if (description[k] === '{') depth++;
    if (description[k] === '}' && --depth === 0) return description.slice(i, k + 1);
  }
  return null;
}

/* ---- files ---------------------------------------------------------------- */

function filesOf(section, file) {
  const out = {};
  for (const l of section.lines) {
    const m = /^\s*(script|css|requires|enhanced)\s{2,}(\S.*?)(\s{2,}\(.*\))?\s*$/.exec(l);
    if (m) out[m[1]] = m[2] === 'none' ? [] : m[2].split(/,\s*/);
  }
  for (const k of ['script', 'css', 'requires', 'enhanced']) {
    if (!out[k]) throw new ManifestError(`${file}: FILES has no "${k}" line`);
  }
  return out;
}

/* ---- catalog -------------------------------------------------------------- */

/** CATALOG: "for" (what it is for) and "not for" (what to use instead). */
function catalogOf(section, file) {
  const out = {};
  let cur = null;
  for (const l of section.lines) {
    const m = /^ {1,4}(for|not for)\s{2,}(\S.*)$/.exec(l);
    if (m) {
      cur = m[1];
      out[cur] = m[2].trim();
    } else if (cur && /^ {5,}\S/.test(l)) out[cur] += ` ${l.trim()}`;
    else cur = null;
  }
  for (const k of ['for', 'not for']) {
    if (!out[k]) throw new ManifestError(`${file}: CATALOG has no "${k}" line`);
  }
  return { summary: out.for, notFor: out['not for'] };
}

/* ---- tags ------------------------------------------------------------------ */

function tagsOf(src) {
  // Code only: a header may show customElements.define() in an example.
  src = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const consts = new Map();
  for (const m of src.matchAll(/const\s+(\w+)\s*=\s*'(kakao-[a-z-]+)'/g)) consts.set(m[1], m[2]);
  const tags = [];
  for (const m of src.matchAll(/customElements\.define\(\s*([^,]+?)\s*,\s*(\w+)/g)) {
    const a = m[1].trim();
    const tag = /^['"]/.test(a) ? a.slice(1, -1) : consts.get(a);
    if (tag && !tags.some((t) => t.tag === tag)) tags.push({ tag, className: m[2] });
  }
  return tags;
}

/* ---- build ------------------------------------------------------------------ */

/**
 * Builds the manifest. Every header problem the format rules catch (see
 * --strict) is pushed onto `problems` as { file, line, message } instead of
 * being skipped silently.
 */
function build(root = ROOT, problems = []) {
  const settings = new Map(readComponents(root).map((c) => [c.component, c]));
  const dirs = fs.readdirSync(path.join(root, 'components')).filter((n) =>
    fs.existsSync(path.join(root, 'components', n, `${n}.js`)),
  );
  dirs.sort();
  const modules = [];
  for (const name of dirs) {
    const rel = `components/${name}/${name}.js`;
    const src = fs.readFileSync(path.join(root, rel), 'utf8');
    const tags = tagsOf(src);
    if (!tags.length) throw new ManifestError(`${rel}: defines no kakao-* element`);
    const primary = tags.find((t) => t.tag === `kakao-${name}`) || tags[0];
    const headerAt = src.slice(0, src.indexOf('/*')).split('\n').length; // file line of the header's first line
    const problem = (index, message) => problems.push({ file: rel, line: headerAt + index, message });
    const { intro, sections } = sectionsOf(headerLines(src, rel), problem);

    const description = intro
      .filter((l) => !isRule(l) && !/^<kakao-/.test(l.trim()) && !/^@/.test(l.trim()))
      .join('\n')
      .trim()
      .split(/\n\s*\n/)[0]
      .replace(/\s+/g, ' ')
      .trim();

    const filesSection = sections.find((s) => kindOf(s.title) === 'files');
    if (!filesSection) throw new ManifestError(`${rel}: header has no FILES section`);
    const files = filesOf(filesSection, rel);
    const catalogSection = sections.find((s) => kindOf(s.title) === 'catalog');
    if (!catalogSection) throw new ManifestError(`${rel}: header has no CATALOG section`);
    const catalog = catalogOf(catalogSection, rel);
    const parts = (/(?:^|\n)\s*Parts?:\s*([^\n]+?)\.?\s*(?:\n|$)/.exec(sections.map((s) => s.lines.join('\n')).join('\n') + '\n' + intro.join('\n')) || [])[1];

    const decls = new Map(
      tags.map((t) => [
        t.tag,
        { kind: 'class', customElement: true, name: t.className, tagName: t.tag, ...(t === primary ? { summary: catalog.summary } : {}), description: t === primary ? description : '', attributes: [], members: [], events: [], slots: [], cssProperties: [], cssParts: [] },
      ]),
    );
    for (const s of sections) {
      const kind = kindOf(s.title);
      if (!kind || kind === 'files' || kind === 'catalog') continue;
      if (!CANONICAL.test(s.title)) problem(s.line, `section title "${s.title}" is not canonical (ATTRIBUTES, PROPERTIES, METHODS, EVENTS or SLOTS, optionally "· kakao-x" and a (note))`);
      const at = (e) => s.first + e.index;
      const named = /\bkakao-[a-z-]+/.exec(s.title);
      const decl = decls.get(named ? named[0] : primary.tag);
      if (!decl) throw new ManifestError(`${rel}: section "${s.title}" names a tag this file doesn't define`);
      for (const e of entriesOf(s.lines, (i, msg) => problem(s.first + i, msg))) {
        const reject = (n, want) => problem(at(e), `${kind}: "${n}" is not ${want}${/,/.test(n) ? ' (join names with " · ", not ", ")' : ''}`);
        for (const n of e.names) {
          if (kind === 'attributes') {
            if (!/^[a-z][a-z0-9-]*\*?$/.test(n)) { reject(n, 'an attribute name'); continue; }
            const a = { name: n, description: e.description };
            const en = enumOf(e.description);
            if (en) {
              a.type = { text: en.values.map((v) => `'${v}'`).join(' | ') };
              if (en.default) a.default = `'${en.default}'`;
            } else if (e.type === 'boolean' || /^Boolean\b/.test(e.description)) a.type = { text: 'boolean' };
            else if (e.type) a.type = { text: e.type };
            decl.attributes.push(a);
          } else if (kind === 'events') {
            if (!/^[a-z][a-z0-9-]*$/.test(n)) { reject(n, 'an event name'); continue; }
            const ev = { name: n, description: e.description };
            const d = detailOf(e.description);
            if (d) ev.type = { text: `CustomEvent<${d}>` };
            decl.events.push(ev);
          } else if (kind === 'slots') {
            const slot = n.replace(/^slot="?|"$/g, '');
            decl.slots.push({ name: /default|^\(/.test(slot) ? '' : slot, description: e.description });
          } else if (kind === 'members') {
            const call = /^([a-zA-Z_]\w*)\s*\((.*)\)$/.exec(n);
            if (call) decl.members.push({ kind: 'method', name: call[1], description: e.description, ...(call[2] ? { parameters: splitTop(call[2], /^\s*,\s*/).map((p) => ({ name: p })) } : {}) });
            else if (/^[a-zA-Z_]\w*$/.test(n)) decl.members.push({ kind: 'field', name: n, description: e.description });
            else reject(n, 'a property or a method call');
          }
        }
      }
    }
    const main = decls.get(primary.tag);
    const block = settings.get(name);
    if (block) {
      for (const s of block.settings) main.cssProperties.push({ name: s.property, default: s.value });
    }
    if (parts) main.cssParts.push(...parts.split(/,\s*/).map((p) => ({ name: p.trim() })).filter((p) => /^[a-z][\w-]*$/.test(p.name)));

    const toTag = (n) => `kakao-${n}`;
    const kakao = {
      script: `components/${name}/${files.script[0]}`,
      css: files.css.map((c) => `components/${name}/${c}`),
      frames: fs.readdirSync(path.join(root, 'components', name))
        .filter((f) => f.endsWith('.frame.html')).sort()
        .map((f) => `components/${name}/${f}`),
      lightDom: !/attachShadow\(/.test(src),
      requires: files.requires.map(toTag),
      enhancedBy: files.enhanced.map(toTag),
      notFor: catalog.notFor,
    };
    for (const d of decls.values()) {
      d.kakao = kakao;
      for (const k of ['attributes', 'members', 'events', 'slots', 'cssProperties', 'cssParts']) if (!d[k].length) delete d[k];
      if (!d.description) delete d.description;
    }
    modules.push({
      kind: 'javascript-module',
      path: rel,
      declarations: [...decls.values()],
      exports: tags.map((t) => ({ kind: 'custom-element-definition', name: t.tag, declaration: { name: t.className, module: rel } })),
    });
  }
  // Every requires / enhanced name must be a component.
  const known = new Set(modules.flatMap((m) => m.exports.map((e) => e.name)));
  for (const m of modules) {
    for (const d of m.declarations) {
      for (const t of [...d.kakao.requires, ...d.kakao.enhancedBy]) {
        if (!known.has(t)) throw new ManifestError(`${m.path}: FILES names unknown component ${t}`);
      }
    }
  }
  const version = (/<li><b>v(\d+\.\d+\.\d+)<\/b>/.exec(fs.readFileSync(path.join(root, 'index.html'), 'utf8')) || [])[1];
  return { schemaVersion: '2.1.0', readme: 'CATALOG.md', kakao: { version }, modules };
}

function main(argv, root = ROOT) {
  const file = path.join(root, OUT);
  let text;
  const problems = [];
  try {
    text = `${JSON.stringify(build(root, problems), null, 2)}\n`;
  } catch (e) {
    if (e instanceof ManifestError) {
      process.stderr.write(`manifest: ${e.message}\n`);
      return 1;
    }
    throw e;
  }
  if (argv.includes('--strict')) {
    if (!problems.length) {
      process.stdout.write('manifest: every header follows the format.\n');
      return 0;
    }
    let last = '';
    for (const p of problems) {
      if (p.file !== last) process.stderr.write(`${p.file}\n`);
      last = p.file;
      process.stderr.write(`  ${p.line}: ${p.message}\n`);
    }
    const files = new Set(problems.map((p) => p.file)).size;
    process.stderr.write(`manifest: ${problems.length} header problem(s) in ${files} file(s).\n`);
    return 1;
  }
  if (argv.includes('--check')) {
    const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
    if (current === text) {
      process.stdout.write(`${OUT} is up to date.\n`);
      return 0;
    }
    process.stderr.write(`manifest: ${OUT} is out of date. Run node tools/manifest.js.\n`);
    return 1;
  }
  fs.writeFileSync(file, text);
  process.stdout.write(`Wrote ${OUT}.\n`);
  return 0;
}

if (require.main === module) {
  const r = process.argv.indexOf('--root');
  process.exitCode = main(process.argv.slice(2), r > 0 ? path.resolve(process.argv[r + 1]) : ROOT);
}

module.exports = { build, main, entriesOf, enumOf, sectionsOf, CANONICAL, ManifestError };
