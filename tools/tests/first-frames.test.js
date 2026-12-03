'use strict';
/* tools/export-first-frames.js: inherited frames and the frame-or-note rule. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { frames } = require('../export-first-frames');

const ROOT = path.join(__dirname, '../..');

test('a subclass gets its frame from the inherited firstFrame(), with its own styles', () => {
  const list = frames(ROOT);
  const toast = list.find((f) => f.file === 'components/toast/toast.frame.html');
  const stack = list.find((f) => f.file === 'components/stack/stack.frame.html');
  assert.ok(toast, 'toast.frame.html is generated');
  assert.match(toast.text, /<style class="extra">/);
  assert.match(toast.text, /--kakao-toast-gap/);
  assert.doesNotMatch(stack.text, /--kakao-toast-/, "the stack's own frame stays without subclass styles");
});

test('a shadow component with neither a frame nor a header note stops --check', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'frames-'));
  fs.cpSync(path.join(ROOT, 'components'), path.join(dir, 'components'), { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'index.html'), path.join(dir, 'index.html'));
  fs.mkdirSync(path.join(dir, 'shared'));
  fs.copyFileSync(path.join(ROOT, 'shared/tokens.css'), path.join(dir, 'shared/tokens.css'));
  const run = () => spawnSync(process.execPath, [path.join(ROOT, 'tools/export-first-frames.js'), '--root', dir, '--check'], { encoding: 'utf8' });
  assert.equal(run().status, 0);
  const f = path.join(dir, 'components/description-list/description-list.js');
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/No first frame/, 'Not framed'));
  const r = run();
  assert.equal(r.status, 1);
  assert.match(r.stderr, /kakao-description-list renders into a shadow root but has no first frame/);
});
