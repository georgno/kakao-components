#!/usr/bin/env node
/**
 * export-first-frames.js
 * ============================================================================
 * Writes each shadow component's first frame, its initial shadow markup
 * (styles, structure, slots) for its default attributes, as a declarative
 * shadow root a server pastes inside the element:
 *
 *   components/<name>/<name>.frame.html
 *     <template shadowrootmode="open">…</template>
 *
 *   <kakao-breadcrumb list-data='…'><?= file_get_contents(…/breadcrumb.frame.html) ?></kakao-breadcrumb>
 *
 * The browser paints the frame before any script runs; the component adopts
 * it on upgrade (no rebuild) and draws what it builds from attributes.
 * Nothing runs at render time: the frames are generated and committed, like
 * tokens.json. Node only, no packages.
 *
 *   node tools/export-first-frames.js           write the frames
 *   node tools/export-first-frames.js --check   exit 1 when a frame is out of date
 *   --root <dir>                                read and write there (tests, hooks)
 *
 * ----------------------------------------------------------------------------
 * SOURCE
 * ----------------------------------------------------------------------------
 * A component takes part by defining a static firstFrame() that returns its
 * initial shadow markup, the same string its TEMPLATE is built from (one
 * source, so server and browser never drift). The component file is run in a
 * sandbox with just enough of a DOM for its top level (a template element,
 * customElements, HTMLElement, and document / window listeners that never
 * fire); firstFrame() must not need more.
 *
 * Each element with a firstFrame() gets its own file, named after its tag
 * without "kakao-" (a file defining two elements writes two frames). A root
 * created with delegatesFocus declares it as a static shadowRootOptions
 * ({ delegatesFocus: true }); the frame then carries shadowrootdelegatesfocus.
 * ============================================================================
 */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

class FrameError extends Error {}

const frameFile = (name, base = name) => `components/${name}/${base}.frame.html`;
/** The declarative root; a component whose root delegates focus says so in shadowRootOptions. */
const wrap = (markup, options = {}) =>
  `<template shadowrootmode="open"${options.delegatesFocus ? ' shadowrootdelegatesfocus' : ''}>${markup}</template>\n`;

/** The component classes a component file defines, run in a minimal DOM sandbox. */
function loadClasses(file) {
  const defined = [];
  class HTMLElement {}
  const sandbox = {
    HTMLElement,
    CustomEvent: class CustomEvent {},
    console,
    customElements: { get: () => undefined, define: (tag, cls) => defined.push({ tag, cls }) },
    document: {
      createElement: () => ({ innerHTML: '', content: { cloneNode: () => ({}) } }),
      // Page-level wiring at the top level (a theme picker, the tooltip's
      // controller) registers listeners that never fire here.
      addEventListener: () => {},
      removeEventListener: () => {},
      readyState: 'loading', // work that waits for the page waits forever
    },
    addEventListener: () => {},
    removeEventListener: () => {},
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), sandbox, { filename: file });
  return defined;
}

/** { name, file, text } for every component that defines firstFrame(). */
function frames(root) {
  const dir = path.join(root, 'components');
  const out = [];
  for (const name of fs.readdirSync(dir).sort()) {
    const src = path.join(dir, name, `${name}.js`);
    if (!fs.existsSync(src)) continue;
    if (!/\bfirstFrame\b/.test(fs.readFileSync(src, 'utf8'))) continue;
    let defined;
    try {
      defined = loadClasses(src);
    } catch (err) {
      throw new FrameError(`components/${name}/${name}.js cannot run in the frame sandbox: ${err.message}`);
    }
    const entries = defined.filter((d) => typeof d.cls.firstFrame === 'function');
    if (!entries.length) throw new FrameError(`components/${name}/${name}.js mentions firstFrame but defines no static firstFrame()`);
    for (const entry of entries) {
      const markup = entry.cls.firstFrame();
      if (typeof markup !== 'string' || !markup.trim()) throw new FrameError(`${entry.tag}.firstFrame() returned no markup`);
      if (/<\/template>/i.test(markup)) throw new FrameError(`${entry.tag}.firstFrame() must not contain </template>`);
      // One file per element, named after its tag: <kakao-setting> in
      // settings-group/ writes setting.frame.html.
      const base = entry.tag.replace(/^kakao-/, '');
      out.push({ name, file: frameFile(name, base), text: wrap(markup, entry.cls.shadowRootOptions) });
    }
  }
  return out;
}

function main(argv) {
  const check = argv.includes('--check');
  const r = argv.indexOf('--root');
  const root = r >= 0 ? path.resolve(argv[r + 1]) : path.join(__dirname, '..');
  let list;
  try {
    list = frames(root);
  } catch (err) {
    if (!(err instanceof FrameError)) throw err;
    console.error(`export-first-frames: ${err.message}`);
    return 1;
  }
  let stale = 0;
  for (const f of list) {
    const abs = path.join(root, f.file);
    const now = fs.existsSync(abs) ? fs.readFileSync(abs, 'utf8') : null;
    if (now === f.text) continue;
    if (check) {
      console.error(`export-first-frames: ${f.file} is ${now === null ? 'a missing file' : 'out of date'}; run node tools/export-first-frames.js`);
      stale++;
    } else {
      fs.writeFileSync(abs, f.text);
      console.log(`wrote ${f.file}`);
    }
  }
  return stale ? 1 : 0;
}

module.exports = { frames, frameFile, FrameError };

if (require.main === module) process.exitCode = main(process.argv.slice(2));
