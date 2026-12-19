'use strict';
/*
 * Form fields in the browser: a required field draws a red asterisk after its
 * label, and a failed check (form submit, checkValidity()) shows each invalid
 * field's message and the `invalid` attribute until the value is valid, the
 * form resets, or an `error` attribute takes over. Runs in Chromium when
 * Playwright is installed (not a dependency of this repo; skipped without it).
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.join(__dirname, '../..');
let playwright = null;
try { playwright = require('playwright'); } catch { playwright = null; }
const skip = !playwright && 'Playwright is not installed';

// Every field with a label and an error row; the value that makes it valid.
const FIELDS = [
  ['kakao-text-input', '', (el) => { el.value = 'Ada'; }],
  ['kakao-textarea', '', (el) => { el.value = 'Hello'; }],
  ['kakao-password-input', '', (el) => { el.value = 'secret'; }],
  ['kakao-select', ' list-data=\'["a","b"]\'', (el) => { el.value = 'a'; }],
  ['kakao-combobox', ' list-data=\'["a","b"]\'', (el) => { el.value = 'a'; }],
  ['kakao-radio-group', ' list-data=\'["a","b"]\'', (el) => { el.value = 'a'; }],
  ['kakao-checkbox', '', (el) => { el.checked = true; }],
  ['kakao-tag-input', '', (el) => { el.add('x'); }],
  ['kakao-date-input', '', (el) => { el.value = '2026-12-19'; }],
  ['kakao-time-input', '', (el) => { el.value = '09:30'; }],
  ['kakao-code-input', ' length="4"', (el) => { el.value = '1234'; }],
  ['kakao-rating', '', (el) => { el.value = 3; }],
];

async function open(browser, body) {
  const loader = pathToFileURL(path.join(ROOT, 'shared/kakao.js')).href;
  const css = pathToFileURL(path.join(ROOT, 'shared/kakao.css')).href;
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'kakao-fields-')), 'page.html');
  fs.writeFileSync(file, `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${css}"><script src="${loader}"></script></head><body>${body}</body></html>`);
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(pathToFileURL(file).href);
  await page.evaluate(() => window.kakaoLoader.ready);
  return { page, errors };
}

const fieldsMarkup = (required) => FIELDS.map(([tag, extra], i) =>
  `<${tag} id="f${i}" label="Field ${i}" name="f${i}"${required ? ' required' : ''}${extra}></${tag}>`).join('\n');

test('a required field draws an asterisk after its label; an optional one does not', { skip }, async () => {
  const browser = await playwright.chromium.launch();
  try {
    const body = `${fieldsMarkup(true)}<kakao-text-input id="optional" label="Optional"></kakao-text-input>
      <kakao-color-picker id="colour" label="Colour" required></kakao-color-picker>
      <kakao-number-input label="Count"><input type="number" required></kakao-number-input>`;
    const { page, errors } = await open(browser, body);
    const marks = await page.evaluate(() => [...document.querySelectorAll('[id^="f"], #colour')].filter((el) => /^(f\d+|colour)$/.test(el.id)).map((el) => {
      const mark = el.shadowRoot.querySelector('.required');
      return [el.localName, mark && mark.textContent, mark && mark.getAttribute('aria-hidden'), mark && getComputedStyle(mark).color];
    }));
    for (const [tag, text, hidden, color] of marks) {
      assert.equal(text, '*', `${tag} shows the asterisk`);
      assert.equal(hidden, 'true', `${tag}: the asterisk is aria-hidden`);
      assert.notEqual(color, 'rgb(0, 0, 0)', `${tag}: the asterisk is coloured`);
    }
    assert.equal(await page.evaluate(() => document.querySelector('#optional').shadowRoot.querySelector('.required')), null);
    assert.equal(await page.evaluate(() => document.querySelector('.kakao-number-input-required')?.textContent), '*');
    // Toggling required redraws the label.
    const toggled = await page.evaluate(() => {
      const el = document.querySelector('#optional');
      el.setAttribute('required', '');
      const on = !!el.shadowRoot.querySelector('.required');
      el.removeAttribute('required');
      return [on, !!el.shadowRoot.querySelector('.required')];
    });
    assert.deepEqual(toggled, [true, false]);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});

test('a failed check shows each field invalid until it is valid, reset or given an error', { skip }, async () => {
  const browser = await playwright.chromium.launch();
  try {
    const { page, errors } = await open(browser, `<form novalidate>${fieldsMarkup(true)}
      <kakao-number-input id="num" label="Count"><input type="number" name="n" required></kakao-number-input></form>`);
    const state = () => page.evaluate(() => [...document.querySelectorAll('form > *')].map((el) => {
      const err = el.shadowRoot ? el.shadowRoot.querySelector('.error') : el.querySelector('.kakao-number-input-error');
      return { tag: el.localName, invalid: el.hasAttribute('invalid'), message: err ? err.textContent : '' };
    }));

    let s = await state();
    assert.ok(s.every((f) => !f.invalid && !f.message), 'nothing shows before a check');

    await page.evaluate(() => document.querySelector('form').checkValidity());
    s = await state();
    for (const f of s) {
      assert.ok(f.invalid, `${f.tag} is marked invalid after the check`);
      assert.ok(f.message.length > 0, `${f.tag} shows a message`);
    }
    const described = await page.evaluate(() => {
      const el = document.querySelector('kakao-text-input');
      const input = el.shadowRoot.querySelector('input');
      return [input.getAttribute('aria-invalid'), (input.getAttribute('aria-describedby') || '').includes(el.shadowRoot.querySelector('.error').id)];
    });
    assert.deepEqual(described, ['true', true], 'the message describes the control');

    // A valid value clears its field, and only that field.
    await page.evaluate((fills) => {
      fills.forEach((src, i) => { (0, eval)(`(${src})`)(document.getElementById(`f${i}`)); });
      const n = document.querySelector('#num input');
      n.value = '3';
      n.dispatchEvent(new Event('input', { bubbles: true }));
    }, FIELDS.map(([, , fill]) => fill.toString()));
    s = await state();
    for (const f of s) assert.ok(!f.invalid && !f.message, `${f.tag} clears once valid (${f.message})`);

    // Emptied again: no message until the next check.
    await page.evaluate(() => { document.querySelector('kakao-text-input').value = ''; });
    s = await state();
    assert.ok(!s[0].invalid, 'a field does not turn red again before the next check');

    // Reset clears what a check showed.
    await page.evaluate(() => { const f = document.querySelector('form'); f.checkValidity(); f.reset(); });
    await page.waitForTimeout(20);
    s = await state();
    for (const f of s) assert.ok(!f.invalid && !f.message, `${f.tag} clears on reset`);

    // An error attribute wins over the shown message.
    const own = await page.evaluate(() => {
      const el = document.querySelector('kakao-text-input');
      document.querySelector('form').checkValidity();
      el.setAttribute('error', 'Taken');
      return [el.hasAttribute('invalid'), el.shadowRoot.querySelector('.error').textContent];
    });
    assert.deepEqual(own, [false, 'Taken']);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});

test('an error summary marks the fields it lists', { skip }, async () => {
  const browser = await playwright.chromium.launch();
  try {
    const { page, errors } = await open(browser, `<kakao-error-summary><form novalidate>
      <kakao-text-input label="Name" name="name" required></kakao-text-input>
      <kakao-select label="Team" name="team" required list-data='["a","b"]'></kakao-select>
      <kakao-text-input label="Note" name="note"></kakao-text-input>
      <button type="submit">Send</button></form></kakao-error-summary>`);
    await page.click('button');
    await page.waitForTimeout(50);
    const marked = await page.evaluate(() => [...document.querySelectorAll('form > [name]')].map((el) => el.hasAttribute('invalid')));
    assert.deepEqual(marked, [true, true, false]);
    const listed = await page.evaluate(() => document.querySelector('kakao-error-summary').errors.length);
    assert.equal(listed, 2, 'the summary lists them once');
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});

test('an error summary groups fields with the same message into one row, one link each', { skip }, async () => {
  const browser = await playwright.chromium.launch();
  try {
    const { page, errors } = await open(browser, `<kakao-error-summary live><form novalidate>
      <kakao-text-input id="a" label="Name" name="name" required></kakao-text-input>
      <kakao-text-input id="b" label="Email" name="email" type="email" required></kakao-text-input>
      <kakao-checkbox id="c" label="Terms" name="terms" required></kakao-checkbox>
      <kakao-text-input id="d" label="City" name="city" required></kakao-text-input>
      <button type="submit">Send</button></form></kakao-error-summary>`);
    await page.click('button');
    await page.waitForTimeout(50);
    const rows = () => page.evaluate(() => [...document.querySelector('kakao-error-summary').shadowRoot.querySelectorAll('.item')]
      .map((li) => ({ links: [...li.querySelectorAll('a')].map((a) => a.textContent), text: li.textContent })));
    let r = await rows();
    assert.equal(r.length, 2, 'two messages, two rows');
    assert.deepEqual(r[0].links, ['Name', 'Email', 'City']);
    assert.match(r[0].text, /^Name, Email, City: /);
    assert.deepEqual(r[1].links, ['Terms']);
    assert.equal(await page.evaluate(() => document.querySelector('kakao-error-summary').errors.length), 4, 'errors stay one per field');

    // Each link still goes to its own field.
    await page.evaluate(() => document.querySelector('kakao-error-summary').shadowRoot.querySelectorAll('a')[1].click());
    assert.equal(await page.evaluate(() => document.activeElement.id), 'b');

    // live: a fixed field leaves its row; the row stays for the rest.
    await page.locator('#b input').fill('x');
    await page.waitForTimeout(100);
    r = await rows();
    assert.deepEqual(r.map((row) => row.links), [['Name', 'City'], ['Email'], ['Terms']], 'a new message gets its own row');
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});

test('an error summary marks the submit button blocked, shakes on a repeated submit and folds away when fixed', { skip }, async () => {
  const browser = await playwright.chromium.launch();
  try {
    const { page, errors } = await open(browser, `<form novalidate>
      <kakao-text-input id="a" label="Name" name="name" required></kakao-text-input>
      <kakao-error-summary live><div><kakao-button id="go" type="submit" label="Send"></kakao-button></div></kakao-error-summary>
      </form>`);
    const submit = () => page.click('#go button');
    const look = () => page.evaluate(() => {
      const s = document.querySelector('kakao-error-summary');
      const box = s.shadowRoot.querySelector('.box');
      return { blocked: document.getElementById('go').hasAttribute('blocked'), hidden: box.hidden, wobble: box.classList.contains('wobble'),
        anims: box.getAnimations().map((a) => a.animationName || 'fold') };
    });
    await submit(); await page.waitForTimeout(50);
    let l = await look();
    assert.equal(l.blocked, true, 'blocked while errors are open');
    assert.equal(l.wobble, false, 'no shake the first time');

    await submit(); await page.waitForTimeout(30);
    l = await look();
    assert.equal(l.wobble, true, 'a repeated submit shakes');
    const duration = await page.evaluate(() => document.querySelector('kakao-error-summary').shadowRoot.querySelector('.box').getAnimations()[0].effect.getTiming().duration);
    assert.equal(duration, 320, 'the shake takes the summary\'s motion duration');

    await page.locator('#a input').fill('Ada'); await page.waitForTimeout(60);
    l = await look();
    assert.equal(l.blocked, false, 'the button is back as the box folds');
    assert.ok(l.anims.includes('fold') && !l.hidden, 'the box folds away');
    await page.waitForTimeout(500);
    l = await look();
    assert.equal(l.hidden, true, 'and is gone after the fold');
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});

test('under reduced motion the summary neither shakes nor folds', { skip }, async () => {
  const browser = await playwright.chromium.launch();
  try {
    const { page } = await open(browser, `<form novalidate>
      <kakao-text-input id="a" label="Name" name="name" required></kakao-text-input>
      <kakao-error-summary live><kakao-button id="go" type="submit" label="Send"></kakao-button></kakao-error-summary></form>`);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.click('#go button'); await page.click('#go button'); await page.waitForTimeout(30);
    const shaking = await page.evaluate(() => document.querySelector('kakao-error-summary').shadowRoot.querySelector('.box').getAnimations().length);
    assert.equal(shaking, 0);
    await page.locator('#a input').fill('Ada'); await page.waitForTimeout(60);
    assert.equal(await page.evaluate(() => document.querySelector('kakao-error-summary').shadowRoot.querySelector('.box').hidden), true, 'gone at once');
  } finally {
    await browser.close();
  }
});
