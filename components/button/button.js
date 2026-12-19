/**
 * <kakao-button>
 * ============================================================================
 * Light-DOM button web component with variants, sizes, icons, toggle, a
 * dropdown menu form and async loading states (via .run(promise)). Load
 * button.css in the page.
 *
 * ----------------------------------------------------------------------------
 * CATALOG
 * ----------------------------------------------------------------------------
 *  for        Every action: buttons, toggles, dropdown buttons, links that
 *             look like buttons (href: a real link), POST / DELETE actions
 *             (method, confirm, hold), .run(), progress, countdowns.
 *  not for    Links in text: <a>; copying: kakao-copy-button.
 *
 * ----------------------------------------------------------------------------
 * FILES
 * ----------------------------------------------------------------------------
 *  script     button.js
 *  css        button.css   (light DOM: load it in the page head)
 *  requires   none
 *  enhanced   tooltip   (used when loaded, optional)
 *
 * ----------------------------------------------------------------------------
 * USAGE
 * ----------------------------------------------------------------------------
 *   <link rel="stylesheet" href="button.css">
 *   <script src="button.js"><\/script>
 *
 *   <kakao-button label="Save"></kakao-button>
 *   <kakao-button label="Delete" variant="danger" size="sm"></kakao-button>
 *   <kakao-button label="Save"><svg slot="icon" viewBox="0 0 24 24"
 *     aria-hidden="true">…</svg></kakao-button>
 *
 * ----------------------------------------------------------------------------
 * ATTRIBUTES
 * ----------------------------------------------------------------------------
 *  label           The button's text (and its name).
 *  variant         primary (default) · secondary · ghost · success · danger
 *  size            sm · md (default) · lg
 *  icon            Optional shortcut: icon-font classes put on an <i>, e.g.
 *                  icon="fas fa-gear". Only draws when the page loads that icon
 *                  font (Font Awesome is not part of the library). A slotted icon
 *                  wins over it.
 *  icon-position   left · right · only: left is the default with a label, only
 *                  without one (give it an aria-label or a label, which then
 *                  names the button and is shown as its hover tooltip).
 *  disabled        Not clickable, dimmed.
 *  blocked         Dimmed (--kakao-button-blocked-opacity, lighter than
 *                  disabled), but still focusable and clickable:
 *                  something stands in its way that a click explains (a
 *                  kakao-error-summary sets it on its form's submit buttons
 *                  while errors are open). No change for assistive tech.
 *  toggle          A toggle button: off dimmed at weight 400, pressed full at 600.
 *  pressed         The toggle's state.
 *  type            button (default) · submit · reset
 *  name · value · form   Form participation, as on a native button.
 *  href            Where the button goes. A plain link (GET, no confirm) renders
 *                  a real <a href> that looks like the button, so middle-click,
 *                  Ctrl/Cmd-click and "open in new tab" work as on any link.
 *                  With method (not get), confirm, data-method (not get) or
 *                  data-confirm it stays a <button>: an action is never opened
 *                  in a new tab by accident.
 *  target · rel · download   Passed on to the link (target also to the form
 *                  a method sends).
 *  method          get (default) · post · put · patch · delete: with href, a
 *                  click sends a hidden form to href. put / patch / delete go
 *                  as POST with a _method field. The CSRF token comes from
 *                  <meta name="csrf-param"> / <meta name="csrf-token"> when the
 *                  page has them (the field is _token without csrf-param).
 *  confirm         A question asked before the click does anything (follow,
 *                  send, submit, toggle, kakao-button-action): in a kakao-dialog
 *                  when one is loaded (the button's label as its confirm
 *                  button), else the browser's confirm().
 *  aria-label      The name when there is no visible label.
 *  title           Hover tooltip. An icon-only button defaults it to its name;
 *                  title="" turns that off. With kakao-tooltip loaded (before
 *                  or after this script), every button with a title (its own,
 *                  on any button, or the icon-only default) puts that text in
 *                  data-tooltip on the inner <button> instead, so the themed
 *                  tooltip shows it (also on focus and touch long-press) and no
 *                  native one; a data-tooltip of your own on the host wins. The
 *                  button reacts to the tooltip's "tooltip-ready" trigger.
 *  progress        A number from 0 to 1: how far something is, drawn as a border
 *                  around the button (a ring on an icon-only one) from the top
 *                  centre, clockwise, round-capped. It fades in, eases to each
 *                  new value and fades out when removed. A screen reader hears
 *                  "40%" after the name.
 *  countdown       Seconds: the button is off and counts down ("Resend (0:30)"),
 *                  the border running round; then it is usable again and the
 *                  attribute is removed (also on cancelCountdown()). Also
 *                  countdown() from a script.
 *  countdown-label  The countdown's label: {label} and {time} are filled in.
 *                  Default "{label} ({time})".
 *  hold            Press and hold to confirm: seconds to hold (empty: 1). The
 *                  border runs round while held (pointer, or Space / Enter);
 *                  letting go early drains it and nothing happens; held to the end, the
 *                  click goes through. Stays a <button>, like confirm.
 *  list-data       JSON array of items (never "data"):
 *                  [{ "value": "light", "label": "Light", "disabled"?: true }, …]
 *                  Turns the button into a menu button: a trailing chevron, and a
 *                  click (or ↓ / ↑ / Enter / Space) opens the list below it.
 *                  The list stays on screen: it opens upwards when there is no
 *                  room below, and from the button's right edge when it would
 *                  run off the right side (shifted in if neither edge fits).
 *  selected        Value of the checked item (role="menuitemradio"). Updated on pick.
 *  show-selected   Show the selected item's label instead of label (label is
 *                  then the menu's accessible name: "Theme: Dark").
 *  no-chevron      Hide the chevron (e.g. a "⋯" actions button). An icon-only
 *                  dropdown then stays a circle; with the chevron it is a pill.
 *
 * data-* attributes on the host are mirrored onto the inner element, so page
 * scripts that read them (custom hooks, and conventions such as data-method /
 * data-confirm read by yii.js or rails-ujs) keep working. The button itself
 * only reads data-method / data-confirm to stay a <button> (no link to open in
 * a new tab) and leaves the confirm and the request to that script; href is
 * then set on the inner <button> for it to read. Use method / confirm instead
 * to have the button do it, whatever the framework.
 *
 * ----------------------------------------------------------------------------
 * SLOTS
 * ----------------------------------------------------------------------------
 *  icon            A child with slot="icon" is the icon: an inline <svg> (sized
 *                  1em, coloured with currentColor), an <img>, or an icon-font
 *                  element. Light DOM has no real slots, so the button moves that
 *                  child into the icon position and keeps it there across updates.
 *                  The button draws its own glyphs (chevron, spinner, success
 *                  check) as inline SVG: no icon font needed.
 *
 * ----------------------------------------------------------------------------
 * KEYBOARD (open menu)
 * ----------------------------------------------------------------------------
 *  ↑ / ↓ / Home / End move, a letter jumps, Enter / Space pick, Escape closes
 *  and returns focus, Tab closes.
 *
 * ----------------------------------------------------------------------------
 * EVENTS (bubble)
 * ----------------------------------------------------------------------------
 *  kakao-button-action       on click (not while loading; not for menu buttons;
 *                            after a confirm was answered yes; not for a link
 *                            opened in a new tab or window). Cancelable:
 *                            preventDefault() stops the link, the form send
 *                            or the submit, e.g. for a router or fetch.
 *  kakao-button-select       { value, label, previous, x, y }  a menu item was
 *                            picked (x / y: viewport point of the pick, for
 *                            effects that start there)
 *  kakao-button-menu         { open }  the menu opened or closed
 *  countdown-end   the countdown ran out (not when cancelled)
 *  kakao-button-menu-hover   { value, label, index }  the pointer moved onto a
 *                            different menu item. Mouse only (keys and taps
 *                            don't fire it), so a listener can follow the
 *                            pointer, e.g. a theme menu switching the page as
 *                            the pointer passes. It fires again after the
 *                            pointer left the menu or the menu was reopened.
 *
 * ----------------------------------------------------------------------------
 * METHODS
 * ----------------------------------------------------------------------------
 *  run(promiseOrFactory, { successHold? })   loading → a check on success, a cross
 *                                            on failure; a factory gets
 *                                            report(fraction): the border shows how
 *                                            far it is, run((report) => upload(report))
 *  countdown(seconds, { label? })            the countdown from a script; resolves
 *                                            true when it ran out, false when cancelled
 *  cancelCountdown()                         ends it at once
 *  openMenu() · closeMenu()                  menu buttons only
 *
 * ----------------------------------------------------------------------------
 * PROPERTIES
 * ----------------------------------------------------------------------------
 *  progress   The progress attribute as a number from 0 to 1, or null.
 *
 * ----------------------------------------------------------------------------
 * STATIC
 * ----------------------------------------------------------------------------
 *  KakaoButton.texts  The words: { confirmTitle, cancel } of the confirm dialog,
 *                     hold (what a screen reader hears on a hold button).
 *
 * Press: the squash and bounce come from the shared tokens --kakao-press-scale,
 * --kakao-press-duration, --kakao-release-duration, --kakao-ease-press and
 * --kakao-ease-release (tokens.css), as for every button-like component.
 *
 * ----------------------------------------------------------------------------
 * CSS CUSTOM PROPERTIES (defaults in the settings block of button.css)
 * ----------------------------------------------------------------------------
 *  --kakao-button-*: see the settings block; edit on construction.html.
 *
 * SERVER-RENDERED (no shift on load): the server may write the inner <button>
 * itself; the component adopts it on upgrade instead of building a new one,
 * and adds the parts it left out (hidden icon spans, spinner, check, menu).
 * The least that shows the button at its final size before the script runs:
 *   <kakao-button label="Save" variant="primary"><button type="button"
 *     class="kakao-button-inner"><span class="kakao-button-content"><span
 *     class="kakao-button-label">Save</span></span></button></kakao-button>
 * With an icon, write only the icon span in use, holding the slotted icon:
 *   <span class="kakao-button-content"><span class="kakao-button-icon
 *     kakao-button-icon-left"><svg slot="icon" …></svg></span><span
 *     class="kakao-button-label">Add</span></span>
 * An icon-only button also needs icon-position="only" on the host (and its
 * aria-label on the inner <button>); a menu button needs data-menu on the host,
 * the selected label (with show-selected) and, after the content,
 * <span class="kakao-button-chevron">(the chevron svg)</span>. Everything else
 * (data-* mirroring, title, aria) is set on upgrade. A plain link writes
 * <a class="kakao-button-inner" href="…"> in place of the <button>, so it is a
 * link before the script runs too.
 *
 * force: a boolean attribute read only by the style checker
 * (tools/style-check.js). It marks this placement as a deliberate exception
 * to the style rules and has no effect in the browser.
 * ============================================================================
 */
(function () {
  'use strict';

  if (customElements.get('kakao-button')) {
    return;
  }

  const BOUNCE = 'cubic-bezier(0.34, 1.3, 0.64, 1)';
  const SOFT = 'cubic-bezier(0.25, 1.0, 0.5, 1)';
  const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /**
   * The press, from the shared tokens (tokens.css): every button-like control
   * (this one, kakao-copy-button, the audio player's play button) squashes and
   * bounces back with the same numbers. Read per press, so a theme or page
   * that changes a token is followed at once.
   */
  const pressMotion = (el) => {
    const cs = getComputedStyle(el);
    const raw = (name) => cs.getPropertyValue(name).trim();
    const num = (name, d) => { const v = parseFloat(raw(name)); return Number.isFinite(v) ? v : d; };
    const ms = (name, d) => {
      const v = raw(name);
      const f = parseFloat(v);
      if (!Number.isFinite(f)) return d;
      return /ms$/.test(v) ? f : /s$/.test(v) ? f * 1000 : d;
    };
    return {
      scale: num('--kakao-press-scale', 0.94),
      down: ms('--kakao-press-duration', 110),
      up: ms('--kakao-release-duration', 220),
      easeDown: raw('--kakao-ease-press') || SOFT,
      easeUp: raw('--kakao-ease-release') || BOUNCE,
    };
  };

  const CHEVRON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6"/></svg>';
  // The progress border: one path along the button's own outline (its rounded
  // rectangle, a circle when icon-only), drawn by _sizeRing() in pixels from the
  // top centre, clockwise; pathLength 100 makes the progress the dash.
  const RING = '<svg class="kakao-button-ring" aria-hidden="true" focusable="false">'
    + '<path class="kakao-button-ring-track"/>'
    + '<path class="kakao-button-ring-arc" pathLength="100"/></svg>';
  const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const CROSS = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 7l10 10M17 7L7 17"/></svg>';
  let menuSeq = 0;

  /** Host attributes mirrored onto the native button for forms / a11y. */
  const MIRROR_ATTRS = ['type', 'name', 'value', 'form', 'disabled', 'title'];
  /** Host attributes passed on to the inner <a> of a plain link. */
  const LINK_ATTRS = ['target', 'rel', 'download'];
  /** Attributes that decide whether the inner element is an <a> or a <button>. */
  const TAG_ATTRS = ['href', 'type', 'method', 'confirm', 'hold', 'data-method', 'data-confirm', 'list-data'];

  const TEXTS = { confirmTitle: 'Are you sure?', cancel: 'Cancel', hold: 'Press and hold to confirm' };
  let texts = { ...TEXTS };

  const notGet = (method) => !!method && method.trim().toLowerCase() !== 'get';

  class KakaoButton extends HTMLElement {
    static get TEXTS() { return { ...TEXTS }; }
    static get texts() { return { ...texts }; }
    static set texts(value) {
      texts = { ...TEXTS, ...(value && typeof value === 'object' ? value : {}) };
    }

    static get observedAttributes() {
      return [
        'label',
        'icon',
        'icon-position',
        'disabled',
        'pressed',
        'aria-label',
        'type',
        'name',
        'value',
        'form',
        'href',
        'target',
        'rel',
        'download',
        'method',
        'confirm',
        'hold',
        'progress',
        'countdown',
        'countdown-label',
        'title',
        'list-data',
        'selected',
        'show-selected',
      ];
    }

    constructor() {
      super();
      this._initialized = false;
      this._listeners = new Map();
      this._pressAnim = null;
      this._contentAnim = null;
      this._rafId = null;
      this._loading = false;
      this._dataObserver = null;
      this._items = [];
      this._menuOpen = false;
      this._typed = '';
      this._typedAt = 0;
      this._hovered = -1; // menu item the pointer is over (for kakao-button-menu-hover)
    }

    connectedCallback() {
      if (!this._initialized) {
        this._initialized = true;
        this._buildDom();
        this._observeDataAttrs();
      }
      this._wireEvents();
      if (typeof KakaoComponents !== 'undefined' && !this._offTooltip) {
        this._offTooltip = KakaoComponents.on('tooltip-ready', () => this._syncTitle());
      }
      this._rafId = requestAnimationFrame(() => {
        this._syncFromAttributes();
        this._mirrorButtonAttrs();
        this._mirrorDataAttrs();
        this._syncProgress();
        if (this.hasAttribute('countdown') && !this._countdown) this.countdown(parseFloat(this.getAttribute('countdown')));
      });
    }

    disconnectedCallback() {
      for (const [el, handlers] of this._listeners) {
        for (const [type, fn, opts] of handlers) {
          el.removeEventListener(type, fn, opts);
        }
      }
      this._listeners.clear();
      if (this._rafId) {
        cancelAnimationFrame(this._rafId);
      }
      if (this._pressAnim) {
        this._pressAnim.cancel();
      }
      if (this._contentAnim) {
        this._contentAnim.cancel();
      }
      if (this._dataObserver) {
        this._dataObserver.disconnect();
        this._dataObserver = null;
      }
      if (this._offTooltip) {
        this._offTooltip();
        this._offTooltip = null;
      }
      this._eventsWired = false;
      this._stopHold(true);
      if (this._progRaf) cancelAnimationFrame(this._progRaf);
      this._progRaf = 0;
      if (this._ringObserver) this._ringObserver.disconnect();
      this._ringObserver = null;
      this._ringKey = '';
      if (this._countdown) cancelAnimationFrame(this._countdown.raf);
      this._countdown = null;
      this.classList.remove('kakao-button-counting');
      this._menuOpen = false;
      if (this._menu) this._menu.hidden = true;
    }

    attributeChangedCallback(name, oldValue, newValue) {
      if (!this._initialized) {
        return;
      }
      if (name === 'progress' || name === 'hold') this._syncProgress();
      if (name === 'countdown') {
        if (newValue === null) {
          if (this._countdown && !this._countdown.ending) this.cancelCountdown();
        } else if (this.isConnected) {
          this.countdown(parseFloat(newValue));
        }
        return;
      }
      if (name === 'progress' || name === 'countdown-label') return;
      // Newly pressed: play the brief settle shadow (segmented toggles).
      if (name === 'pressed' && oldValue === null && newValue !== null && this.isConnected) {
        this.classList.add('kakao-button-settling'); // a class, so it isn't mirrored like data-*
        clearTimeout(this._settleTimer);
        const ms = parseFloat(getComputedStyle(this).getPropertyValue('--_segment-settle-duration')) || 700;
        this._settleTimer = setTimeout(() => this.classList.remove('kakao-button-settling'), ms + 50);
      }
      if (name === 'disabled' || name === 'pressed') {
        this._btn.setAttribute('aria-pressed', this.hasAttribute('pressed') ? 'true' : 'false');
        this._setOff(this._wantOff());
        this._mirrorButtonAttrs();
      } else if (name === 'list-data' || name === 'selected' || name === 'show-selected') {
        if (name === 'list-data') this._readItems();
        this._syncMenu();
        this._syncFromAttributes();
      } else if (MIRROR_ATTRS.indexOf(name) !== -1 || LINK_ATTRS.indexOf(name) !== -1
        || name === 'href' || name === 'method' || name === 'confirm') {
        this._mirrorButtonAttrs();
      } else {
        this._syncFromAttributes();
      }
      if (TAG_ATTRS.indexOf(name) !== -1) this._syncTag();
    }

    // ---- internal DOM (light DOM only) ----
    _buildDom() {
      // Server-written markup (see SERVER-RENDERED above): adopt its inner
      // <button> and the parts it has, add the ones it left out.
      const own = this.querySelector(':scope > :is(button, a).kakao-button-inner');
      const part = (cls) => (own ? own.querySelector(`.${cls}`) : null);
      const make = (cls, tag = 'span') => {
        const el = document.createElement(tag);
        el.className = cls;
        return el;
      };

      const btn = own || document.createElement(this._wantsLink() && !this.hasAttribute('list-data') ? 'a' : 'button');
      if (!own && btn.localName === 'button') btn.type = 'button';
      btn.className = 'kakao-button-inner';

      const content = part('kakao-button-content') || make('kakao-button-content');

      // The icon spans start hidden; _syncFromAttributes() shows the one in use.
      const icon = (side) => {
        const found = part(`kakao-button-icon-${side}`);
        const el = found || make(`kakao-button-icon kakao-button-icon-${side}`);
        if (!found) el.style.display = 'none';
        const glyph = el.querySelector(':scope > i:not([slot])') || document.createElement('i');
        if (!found) el.appendChild(glyph);
        return [el, glyph];
      };
      const [iconLeft, iconLeftGlyph] = icon('left');
      const label = part('kakao-button-label') || make('kakao-button-label');
      const [iconRight, iconRightGlyph] = icon('right');
      content.prepend(iconLeft);
      if (label.parentNode !== content) iconLeft.after(label);
      content.append(iconRight);

      const spinner = part('kakao-button-spinner') || make('kakao-button-spinner');
      spinner.setAttribute('aria-hidden', 'true');
      if (!spinner.firstElementChild) spinner.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/></svg>';

      const check = part('kakao-button-check') || make('kakao-button-check');
      check.setAttribute('aria-hidden', 'true');
      if (!check.firstElementChild) check.innerHTML = CHECK;

      const chevron = part('kakao-button-chevron') || make('kakao-button-chevron');
      if (!chevron.firstElementChild) chevron.innerHTML = CHEVRON;

      const fail = part('kakao-button-fail') || make('kakao-button-fail');
      fail.setAttribute('aria-hidden', 'true');
      if (!fail.firstElementChild) fail.innerHTML = CROSS;

      let ring = own ? own.querySelector(':scope > svg.kakao-button-ring') : null;
      if (!ring) {
        const holder = document.createElement('span');
        holder.innerHTML = RING;
        ring = holder.firstElementChild;
      }
      const desc = part('kakao-button-desc') || make('kakao-button-desc');
      if (!desc.id) desc.id = `kakao-button-desc-${++menuSeq}`;

      btn.prepend(content);
      content.after(chevron);
      chevron.after(spinner);
      spinner.after(check);
      check.after(fail);
      btn.prepend(ring);
      btn.append(desc);
      if (!own) this.appendChild(btn);

      // Menu (only shown with list-data)
      const menu = this.querySelector(':scope > .kakao-button-menu') || document.createElement('div');
      menu.className = 'kakao-button-menu';
      menu.setAttribute('role', 'menu');
      if (!menu.id) menu.id = `kakao-button-menu-${++menuSeq}`;
      menu.hidden = true;
      if (!menu.parentNode) this.appendChild(menu);
      this._menu = menu;

      this._btn = btn;
      this._content = content;
      this._iconLeft = iconLeft;
      this._iconLeftGlyph = iconLeftGlyph;
      this._label = label;
      this._iconRight = iconRight;
      this._iconRightGlyph = iconRightGlyph;
      this._spinner = spinner;
      this._check = check;
      this._fail = fail;
      this._ring = ring;
      this._ringArc = ring.querySelector('.kakao-button-ring-arc');
      this._progShown = 0;
      this._progTarget = 0;
      this._desc = desc;

      // A child given as slot="icon" (there before the upgrade). It is placed by
      // _placeIcon(); later additions are picked up by _observeDataAttrs().
      this._slottedIcon = this.querySelector(':scope > [slot="icon"]')
        || (own && own.querySelector('.kakao-button-icon > [slot="icon"]'));
      if (this._slottedIcon) this._placeIcon(this.getAttribute('icon-position') === 'right' ? 'right' : 'left');

      // After the refs above: _readItems → _syncMenu marks the host as a menu
      // button (chevron, aria-haspopup) right away.
      this._readItems();
      // A server-written element of the other kind (a <button> for a plain link,
      // or the other way round) is swapped for the right one.
      this._syncTag();
    }

    // ---- link or button ----

    /**
     * Whether the inner element is an <a>: a plain link that only navigates, so
     * it may be opened in a new tab. Anything that sends, submits, asks first
     * or opens a menu stays a <button>, which has no link to open.
     */
    _wantsLink() {
      if (!this.hasAttribute('href')) return false;
      const type = (this.getAttribute('type') || 'button').toLowerCase();
      if (type === 'submit' || type === 'reset') return false;
      if (this._items.length > 0) return false;
      if (this.hasAttribute('confirm') || this.hasAttribute('hold') || this.hasAttribute('data-confirm')) return false;
      return !notGet(this.getAttribute('method')) && !notGet(this.getAttribute('data-method'));
    }

    _isLink() {
      return !!this._btn && this._btn.localName === 'a';
    }

    /** Swaps the inner element when it is of the wrong kind; children, listeners and attributes move along. */
    _syncTag() {
      const old = this._btn;
      if (!old) return;
      const want = this._wantsLink() ? 'a' : 'button';
      if (old.localName === want) return;
      const next = document.createElement(want);
      Array.from(old.attributes).forEach((attr) => {
        if (attr.name !== 'type' && attr.name !== 'disabled' && attr.name !== 'href') next.setAttribute(attr.name, attr.value);
      });
      next.removeAttribute('aria-disabled');
      if (want === 'button') next.type = 'button';
      while (old.firstChild) next.appendChild(old.firstChild);
      const hadFocus = document.activeElement === old;
      old.replaceWith(next);
      const handlers = this._listeners.get(old);
      if (handlers) {
        this._listeners.delete(old);
        for (const [type, fn, opts] of handlers) {
          old.removeEventListener(type, fn, opts);
          this._on(next, type, fn, opts);
        }
      }
      if (this._pressAnim) {
        this._pressAnim.cancel();
        this._pressAnim = null;
      }
      this._btn = next;
      this._mirrorButtonAttrs();
      this._mirrorDataAttrs();
      this._syncFromAttributes();
      this._syncMenu();
      if (hadFocus) next.focus({ preventScroll: true });
    }

    /** Whether the inner element is out of use (disabled, or busy loading). */
    _isOff() {
      const btn = this._btn;
      return btn.localName === 'a' ? btn.getAttribute('aria-disabled') === 'true' : btn.disabled;
    }

    /**
     * Turns the inner element off or on. A <button> uses disabled; a link has
     * no such attribute, so it loses its href (an <a> without href is neither
     * focusable nor followed) and says aria-disabled.
     */
    _setOff(off) {
      const btn = this._btn;
      if (btn.localName !== 'a') {
        btn.disabled = off;
        return;
      }
      if (off) {
        btn.removeAttribute('href');
        btn.setAttribute('aria-disabled', 'true');
      } else {
        btn.setAttribute('href', this.getAttribute('href') || '');
        btn.removeAttribute('aria-disabled');
      }
    }

    /**
     * Puts the icon into the span of the current icon-position: the page's own
     * slot="icon" child when there is one (moved, never copied, so it exists
     * once), else the <i> that carries the `icon` attribute's classes.
     * @param {string} iconPos left | right | only
     * @returns {boolean} whether there is an icon to show
     */
    _placeIcon(iconPos) {
      // Pick up a slot="icon" child added after the upgrade, and let go of one
      // that was removed (or lost its slot attribute).
      const own = this._slottedIcon;
      if (own && (!this.contains(own) || own.getAttribute('slot') !== 'icon')) this._slottedIcon = null;
      const added = this.querySelector(':scope > [slot="icon"]');
      if (added && added !== this._slottedIcon) {
        if (this._slottedIcon) this._slottedIcon.remove(); // one icon: the newest wins
        this._slottedIcon = added;
      }

      const target = iconPos === 'right' ? this._iconRight : this._iconLeft;
      const iconClass = this.getAttribute('icon');
      if (this._slottedIcon) {
        this._iconLeftGlyph.remove();
        this._iconRightGlyph.remove();
        if (this._slottedIcon.parentNode !== target) target.appendChild(this._slottedIcon);
        return true;
      }
      // The class shortcut: each span keeps its own <i>.
      if (this._iconLeftGlyph.parentNode !== this._iconLeft) this._iconLeft.appendChild(this._iconLeftGlyph);
      if (this._iconRightGlyph.parentNode !== this._iconRight) this._iconRight.appendChild(this._iconRightGlyph);
      if (iconClass) {
        this._iconLeftGlyph.className = iconClass;
        this._iconRightGlyph.className = iconClass;
      }
      return !!iconClass;
    }

    _on(el, type, fn, opts) {
      el.addEventListener(type, fn, opts);
      if (!this._listeners.has(el)) {
        this._listeners.set(el, []);
      }
      this._listeners.get(el).push([type, fn, opts]);
    }

    _wireEvents() {
      if (this._eventsWired) {
        return;
      }
      this._eventsWired = true;

      // Handlers read this._btn, never a captured one: _syncTag() may swap the
      // inner element (<a> ↔ <button>) and moves these listeners along.
      const btn = this._btn;

      this._on(btn, 'pointerdown', (e) => {
        if (this._isOff() || this._loading) {
          return;
        }
        if (e.button === 0) {
          try {
            this._btn.setPointerCapture(e.pointerId);
          } catch (_) { /* ignore */ }
        }
        this._animatePress(true);
      });
      const release = () => {
        if (!this._isOff()) {
          this._animatePress(false);
        }
      };
      this._on(btn, 'pointerup', release);
      this._on(btn, 'pointercancel', release);
      this._on(btn, 'pointerleave', release);

      this._on(btn, 'click', (e) => this._onClick(e));

      // hold: press and hold (pointer, or Space / Enter) fills the button; letting
      // go early drains it, holding to the end clicks.
      this._on(btn, 'pointerdown', (e) => { if (e.button === 0) this._startHold(); });
      for (const t of ['pointerup', 'pointercancel', 'pointerleave']) this._on(btn, t, () => this._stopHold());
      this._on(btn, 'keydown', (e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) this._startHold();
      });
      this._on(btn, 'keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') this._stopHold(); });

      // ---- menu wiring ----
      this._on(btn, 'keydown', (e) => {
        if (!this._isMenu() || this._isOff()) return;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          this.openMenu(e.key === 'ArrowUp' ? 'last' : 'selected');
        }
      });
      this._on(this._menu, 'click', (e) => {
        const el = e.target.closest('[role="menuitemradio"]');
        if (el) this._pick(Number(el.dataset.index), e);
      });
      this._on(this._menu, 'keydown', (e) => this._onMenuKey(e));
      this._on(this._menu, 'pointermove', (e) => {
        const el = e.target.closest('[role="menuitemradio"]');
        const usable = el && el.getAttribute('aria-disabled') !== 'true';
        if (usable && el !== document.activeElement) el.focus({ preventScroll: true });
        this._reportHover(usable ? Number(el.dataset.index) : -1);
      });
      this._on(this._menu, 'pointerleave', () => this._reportHover(-1));
      this._on(this, 'focusout', (e) => {
        if (this._menuOpen && !this.contains(e.relatedTarget)) this.closeMenu(false);
      });
      this._onDocPointer = (e) => {
        if (this._menuOpen && !e.composedPath().includes(this)) this.closeMenu(false);
      };
      this._on(document, 'pointerdown', this._onDocPointer, true);
    }

    // ---- menu ----
    /**
     * A click: confirm first (when asked), then toggle, kakao-button-action and
     * what the button means: a plain link is left to the browser, a link with a
     * method sends its form, a submit / reset button does its native job.
     */
    _onClick(e) {
      if (this._loading) {
        e.preventDefault();
        return;
      }
      if (this._isMenu()) {
        if (this._menuOpen) this.closeMenu();
        else this.openMenu();
        return;
      }
      // hold: nothing happens until the press has been held to the end.
      if (this.hasAttribute('hold') && !this._holdDone) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      // A link opened in a new tab or window: the browser's job, not an action.
      if (this._isLink() && (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button > 0)) return;

      const question = this.getAttribute('confirm');
      if (question && !this._confirmed) {
        // Nothing happens until the answer; then the click is replayed, so a
        // submit button submits and listeners see one confirmed click.
        e.preventDefault();
        e.stopPropagation();
        this._ask(question).then((yes) => {
          if (!yes || !this.isConnected) return;
          this._confirmed = true;
          try {
            this._btn.click();
          } finally {
            this._confirmed = false;
          }
        });
        return;
      }

      if (this.hasAttribute('toggle')) {
        this.toggleAttribute('pressed');
      }
      const go = this.dispatchEvent(new CustomEvent('kakao-button-action', { bubbles: true, cancelable: true }));
      if (!go) {
        e.preventDefault();
        return;
      }

      const href = this.getAttribute('href');
      const type = (this.getAttribute('type') || 'button').toLowerCase();
      if (!href || type === 'submit' || type === 'reset' || this._isLink()) return; // native behaviour
      const method = (this.getAttribute('method') || '').trim().toLowerCase();
      // data-method / data-confirm without method / confirm: a page script
      // (yii.js, rails-ujs, …) owns this click and reads href from the button.
      if (!method && !question && (this.hasAttribute('data-method') || this.hasAttribute('data-confirm'))) return;
      e.preventDefault();
      this._follow(href, method || 'get');
    }

    /** Goes to href: a GET in this window (or target), any other method as a hidden form. */
    _follow(href, method) {
      const target = this.getAttribute('target');
      if (method === 'get') {
        if (target && target !== '_self') window.open(href, target, 'noopener');
        else window.location.assign(href);
        return;
      }
      const form = document.createElement('form');
      form.method = 'post';
      form.action = href;
      form.hidden = true;
      if (target) form.target = target;
      const add = (name, value) => {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = name;
        input.value = value;
        form.appendChild(input);
      };
      const param = document.querySelector('meta[name="csrf-param"]');
      const token = document.querySelector('meta[name="csrf-token"]');
      if (token) add(param ? param.content : '_token', token.content);
      if (method !== 'post') add('_method', method);
      document.body.appendChild(form);
      form.submit();
      form.remove();
    }

    /** The confirmation: a kakao-dialog when one is loaded, else the browser's. */
    _ask(question) {
      if (!customElements.get('kakao-dialog')) {
        return Promise.resolve(window.confirm(question));
      }
      let dialog = KakaoButton._dialog;
      if (!dialog || !dialog.isConnected) {
        dialog = document.createElement('kakao-dialog');
        dialog.setAttribute('size', 'sm');
        dialog.setAttribute('data-button-confirm', '');
        dialog.innerHTML = '<h2 slot="header"></h2><p></p><div slot="footer">'
          + '<kakao-button variant="secondary" data-close="cancel"></kakao-button>'
          + '<kakao-button data-close="confirm"></kakao-button></div>';
        document.body.appendChild(dialog);
        KakaoButton._dialog = dialog;
      }
      const [heading, message, footer] = dialog.children;
      const [cancel, ok] = footer.children;
      heading.textContent = texts.confirmTitle;
      message.textContent = question;
      cancel.setAttribute('label', texts.cancel);
      ok.setAttribute('label', this.getAttribute('label') || this.getAttribute('aria-label') || 'OK');
      const v = this.getAttribute('variant');
      ok.setAttribute('variant', v === 'danger' || v === 'success' ? v : 'primary');
      return new Promise((resolve) => {
        dialog.addEventListener('dialog-close', (ev) => resolve(!!ev.detail && ev.detail.returnValue === 'confirm'), { once: true });
        dialog.open();
      });
    }

    // ---- progress, countdown, hold ----

    _wantOff() {
      return this.hasAttribute('disabled') || this._loading || !!this._countdown;
    }

    /** The progress shown: the countdown's, the hold's or run()'s, else the attribute's. Null for none. */
    _progressValue() {
      if (this._progressOwn !== undefined && this._progressOwn !== null) return this._progressOwn;
      const raw = this.getAttribute('progress');
      if (raw === null || raw.trim() === '') return null;
      const v = parseFloat(raw);
      return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : null;
    }

    /** Shows the progress border (or hides it) and its description. */
    _syncProgress() {
      if (!this._btn || !this._ring) return;
      const p = this._progressValue();
      const on = p !== null;
      this.classList.toggle('kakao-button-has-progress', on);
      this._showProgress(p, this._progressLive);
      let text = '';
      if (this.hasAttribute('hold') && !this._countdown) text = texts.hold;
      else if (on && !this._countdown) text = `${Math.round(p * 100)}%`;
      if (this._desc.textContent !== text) this._desc.textContent = text;
      if (text) this._btn.setAttribute('aria-describedby', this._desc.id);
      else if (this._btn.getAttribute('aria-describedby') === this._desc.id) this._btn.removeAttribute('aria-describedby');
    }

    /**
     * The border fades in when progress starts and out when it ends. In between
     * it follows the value: driven every frame (countdown, hold) it is drawn as
     * it comes; a value that jumps (the attribute, run()'s report) is eased to
     * over a few frames, so the border never jumps.
     */
    _showProgress(p, live) {
      clearTimeout(this._ringFade);
      if (p === null) {
        if (!this._ring.classList.contains('on')) return;
        this._ring.classList.remove('on');
        // Keep the arc while it fades, then start from nothing next time.
        this._ringFade = setTimeout(() => {
          if (this._ring.classList.contains('on')) return;
          if (this._progRaf) cancelAnimationFrame(this._progRaf);
          this._progRaf = 0;
          this._progShown = this._progTarget = 0;
          this._drawProgress(0);
        }, 240);
        return;
      }
      if (!this._ring.classList.contains('on')) {
        this._sizeRing();
        this._watchRing();
        this._ring.classList.add('on');
      }
      this._progTarget = p;
      if (live) {
        if (this._progRaf) cancelAnimationFrame(this._progRaf);
        this._progRaf = 0;
        this._progShown = p;
        this._drawProgress(p);
        return;
      }
      if (this._progRaf) return;
      let last = 0;
      const step = (now) => {
        const dt = last ? Math.min(64, now - last) : 16;
        last = now;
        const gap = this._progTarget - this._progShown;
        this._progShown = Math.abs(gap) < 0.002 ? this._progTarget : this._progShown + gap * (1 - Math.exp(-dt / 90));
        this._drawProgress(this._progShown);
        this._progRaf = this._progShown === this._progTarget ? 0 : requestAnimationFrame(step);
      };
      this._progRaf = requestAnimationFrame(step);
    }

    _drawProgress(v) {
      const arc = this._ringArc;
      arc.style.strokeDasharray = `${(v * 100).toFixed(3)} 200`;
      // A round cap draws a dot at length 0: nothing before anything is done.
      arc.style.visibility = v > 0.001 ? 'visible' : 'hidden';
    }

    /** The border's path: the button's outline grown by the gap, from the top centre clockwise. */
    _sizeRing() {
      const btn = this._btn;
      const w = btn.offsetWidth;
      const h = btn.offsetHeight;
      if (!w || !h) return;
      const cs = getComputedStyle(btn);
      const host = getComputedStyle(this);
      const sw = parseFloat(host.getPropertyValue('--_ring-width')) || 3;
      const gap = parseFloat(host.getPropertyValue('--_progress-gap')) || 0;
      const raw = cs.borderTopLeftRadius;
      let radius = parseFloat(raw) || 0;
      if (raw.endsWith('%')) radius = (radius / 100) * Math.min(w, h);
      const key = `${w} ${h} ${radius} ${sw} ${gap}`;
      if (key === this._ringKey) return;
      this._ringKey = key;
      // The stroke's middle line: outside the edge by the gap and half the stroke.
      const out = gap + sw / 2;
      const x = -out;
      const W = w + 2 * out;
      const H = h + 2 * out;
      const r = Math.max(0, Math.min(radius + out, W / 2, H / 2));
      const f = (n) => +n.toFixed(2);
      const d = `M${f(x + W / 2)} ${f(x)}H${f(x + W - r)}`
        + `A${f(r)} ${f(r)} 0 0 1 ${f(x + W)} ${f(x + r)}V${f(x + H - r)}`
        + `A${f(r)} ${f(r)} 0 0 1 ${f(x + W - r)} ${f(x + H)}H${f(x + r)}`
        + `A${f(r)} ${f(r)} 0 0 1 ${f(x)} ${f(x + H - r)}V${f(x + r)}`
        + `A${f(r)} ${f(r)} 0 0 1 ${f(x + r)} ${f(x)}Z`;
      this._ring.querySelectorAll('path').forEach((path) => path.setAttribute('d', d));
    }

    /** Redraws the border when the button changes size (a label, a font, a container). */
    _watchRing() {
      if (this._ringObserver || typeof ResizeObserver === 'undefined') return;
      this._ringObserver = new ResizeObserver(() => this._sizeRing());
      this._ringObserver.observe(this._btn);
    }

    _setOwnProgress(p, live) {
      this._progressOwn = p;
      this._progressLive = !!live;
      this._syncProgress();
    }

    /** The progress as a number from 0 to 1, or null for none (reflects the attribute). */
    get progress() {
      return this._progressValue();
    }

    set progress(v) {
      if (v === null || v === undefined || v === '') this.removeAttribute('progress');
      else this.setAttribute('progress', String(Math.max(0, Math.min(1, Number(v) || 0))));
    }

    /**
     * Disables the button for `seconds`, its label counting down ("{label} ({time})",
     * or opts.label / the countdown-label attribute with {label} and {time}) and
     * the progress filling up. Resolves true when it ran out, false when cancelled.
     */
    countdown(seconds, opts) {
      this.cancelCountdown();
      const total = Number(seconds);
      if (!(total > 0) || !this._btn) return Promise.resolve(true);
      opts = opts || {};
      return new Promise((resolve) => {
        const start = performance.now();
        const state = {
          total, end: start + total * 1000, resolve, text: '', raf: 0, shownSecond: -1,
          template: opts.label || this.getAttribute('countdown-label') || '{label} ({time})',
        };
        this._countdown = state;
        this.classList.add('kakao-button-counting');
        this._setOff(true);
        const step = (now) => {
          if (this._countdown !== state) return;
          const left = Math.max(0, (state.end - now) / 1000);
          const second = Math.ceil(left);
          if (second !== state.shownSecond) {
            const first = state.shownSecond === -1;
            state.shownSecond = second;
            const from = first ? this._btn.offsetWidth : 0;
            state.text = state.template
              .replace(/\{label\}/g, this.getAttribute('label') || '')
              .replace(/\{time\}/g, `${Math.floor(second / 60)}:${String(second % 60).padStart(2, '0')}`)
              .trim();
            this._syncFromAttributes();
            if (first) this._glideWidth(from);
          }
          // Every frame, also under reduced motion: a steady fill is information, not decoration.
          this._setOwnProgress(1 - left / total, true);
          if (left <= 0) {
            this._endCountdown(true);
            return;
          }
          state.raf = requestAnimationFrame(step);
        };
        state.raf = requestAnimationFrame(step);
      });
    }

    /** The label just changed its width (a countdown starts or ends): glide there instead of jumping. */
    _glideWidth(from) {
      const to = this._btn.offsetWidth;
      if (!from || Math.abs(to - from) < 1 || reduceMotion() || this._loading) return;
      this._btn.animate([{ width: `${from}px` }, { width: `${to}px` }], { duration: 240, easing: SOFT });
    }

    /** Stops a running countdown at once; its promise resolves false. */
    cancelCountdown() {
      if (this._countdown) this._endCountdown(false);
    }

    _endCountdown(done) {
      const state = this._countdown;
      if (!state) return;
      cancelAnimationFrame(state.raf);
      state.ending = true;
      this._countdown = null;
      this.classList.remove('kakao-button-counting');
      this._setOwnProgress(null, false);
      const from = this._btn.offsetWidth;
      this._syncFromAttributes();
      this._glideWidth(from);
      this._mirrorButtonAttrs();
      if (this.hasAttribute('countdown')) this.removeAttribute('countdown'); // it ran its course
      state.resolve(done);
      if (done) this.dispatchEvent(new CustomEvent('countdown-end', { bubbles: true }));
    }

    /** hold: seconds to hold (the attribute's number, 1 when empty). */
    _holdSeconds() {
      const v = parseFloat(this.getAttribute('hold'));
      return Number.isFinite(v) && v > 0 ? v : 1;
    }

    _startHold() {
      if (!this.hasAttribute('hold') || this._holding || this._isOff() || this._loading || this._isMenu()) return;
      clearTimeout(this._holdDrain);
      const total = this._holdSeconds() * 1000;
      const from = this._progressOwn || 0; // pressed again while draining: go on from there
      const start = performance.now() - from * total;
      this._holding = true;
      const step = (now) => {
        if (!this._holding) return;
        const p = Math.min(1, (now - start) / total);
        this._setOwnProgress(p, true);
        if (p >= 1) {
          this._holding = false;
          this._holdDone = true;
          try {
            this._btn.click();
          } finally {
            this._holdDone = false;
          }
          this._setOwnProgress(null, false);
          return;
        }
        this._holdRaf = requestAnimationFrame(step);
      };
      this._holdRaf = requestAnimationFrame(step);
    }

    /** Let go early: the border eases back to nothing, then fades. */
    _stopHold(now) {
      if (!this._holding) return;
      this._holding = false;
      cancelAnimationFrame(this._holdRaf);
      if (now) {
        this._setOwnProgress(null, false);
        return;
      }
      this._setOwnProgress(0, false);
      clearTimeout(this._holdDrain);
      this._holdDrain = setTimeout(() => { if (!this._holding) this._setOwnProgress(null, false); }, 320);
    }

    _isMenu() {
      return this._items.length > 0;
    }

    _readItems() {
      const raw = this.getAttribute('list-data');
      let list = [];
      if (raw) {
        try {
          list = JSON.parse(raw);
        } catch (err) {
          console.error('<kakao-button> failed to parse list-data as JSON:', err);
        }
      }
      this._items = (Array.isArray(list) ? list : [])
        .map((it) => (typeof it === 'object' && it !== null ? it : { value: it }))
        .filter((it) => it.value != null)
        .map((it) => ({ value: String(it.value), label: it.label != null ? String(it.label) : String(it.value), disabled: !!it.disabled }));
      if (this._menu) this._renderMenu();
    }

    _renderMenu() {
      const menu = this._menu;
      menu.textContent = '';
      this._items.forEach((it, i) => {
        const el = document.createElement('div');
        el.className = 'kakao-button-menu-item';
        el.setAttribute('role', 'menuitemradio');
        el.tabIndex = -1;
        el.dataset.index = String(i);
        el.dataset.value = it.value;
        if (it.disabled) el.setAttribute('aria-disabled', 'true');
        const mark = document.createElement('span');
        mark.className = 'kakao-button-menu-check';
        mark.innerHTML = CHECK;
        const text = document.createElement('span');
        text.textContent = it.label;
        el.append(mark, text);
        menu.append(el);
      });
      this._syncMenu();
    }

    _selectedItem() {
      const v = this.getAttribute('selected');
      return this._items.find((it) => it.value === v) || null;
    }

    _syncMenu() {
      if (!this._btn) return;
      const isMenu = this._isMenu();
      this.toggleAttribute('data-menu', isMenu);
      if (!isMenu) {
        this._btn.removeAttribute('aria-haspopup');
        this._btn.removeAttribute('aria-expanded');
        this._btn.removeAttribute('aria-controls');
        this._menu.hidden = true;
        this._menuOpen = false;
        return;
      }
      this._btn.setAttribute('aria-haspopup', 'menu');
      this._btn.setAttribute('aria-expanded', String(this._menuOpen));
      this._btn.setAttribute('aria-controls', this._menu.id);
      this._menu.setAttribute('aria-label', this.getAttribute('label') || this.getAttribute('aria-label') || 'Menu');
      const sel = this.getAttribute('selected');
      this._menu.querySelectorAll('[role="menuitemradio"]').forEach((el) => {
        el.setAttribute('aria-checked', String(el.dataset.value === sel));
      });
    }

    /**
     * Announces the menu item the pointer is over, once per item: mouse only, so
     * a listener can follow the pointer (the theme menu previews the theme the
     * pointer is on). Disabled items and the gap between items report -1.
     * @param {number} index item index, or -1 for "none"
     */
    _reportHover(index) {
      if (index === this._hovered) return;
      this._hovered = index;
      const it = this._items[index];
      if (!it || !this._menuOpen) return;
      this.dispatchEvent(new CustomEvent('kakao-button-menu-hover', {
        bubbles: true,
        detail: { value: it.value, label: it.label, index },
      }));
    }

    _menuItems() {
      return Array.from(this._menu.querySelectorAll('[role="menuitemradio"]:not([aria-disabled="true"])'));
    }

    openMenu(focus = 'selected') {
      if (!this._isMenu() || this._menuOpen || this._isOff()) return;
      this._menuOpen = true;
      this._hovered = -1;
      this._menu.hidden = false;
      // Open upwards when there is no room below.
      const r = this._btn.getBoundingClientRect();
      const below = window.innerHeight - r.bottom;
      this.toggleAttribute('data-menu-up', below < this._menu.offsetHeight + 16 && r.top > below);
      // the menu is positioned against the host, so measure the host
      this._placeMenuX(this.getBoundingClientRect());
      this._syncMenu();
      if (!reduceMotion()) {
        this._menu.animate(
          [{ opacity: 0, transform: 'translateY(var(--_menu-from, -4px)) scale(0.97)' }, { opacity: 1, transform: 'none' }],
          { duration: 180, easing: BOUNCE }
        );
      }
      const items = this._menuItems();
      const sel = items.find((el) => el.dataset.value === this.getAttribute('selected'));
      const target = focus === 'last' ? items[items.length - 1] : (sel || items[0]);
      if (target) target.focus({ preventScroll: true });
      this.dispatchEvent(new CustomEvent('kakao-button-menu', { bubbles: true, detail: { open: true } }));
    }

    /**
     * Keep the open menu inside the viewport sideways. It starts at the
     * button's left edge; if it would run off the right, it lines up with the
     * button's right edge instead; if neither fits (a wide menu on a narrow
     * screen), it is shifted just enough to stay on screen.
     */
    _placeMenuX(r) {
      const MARGIN = 8;
      const menu = this._menu;
      menu.style.left = '';
      const width = menu.offsetWidth;
      const room = document.documentElement.clientWidth; // excludes a scrollbar
      const fitsStart = r.left + width <= room - MARGIN;
      const fitsEnd = r.right - width >= MARGIN;
      const end = !fitsStart && fitsEnd;
      this.toggleAttribute('data-menu-end', end);
      if (fitsStart || end) return;
      // Neither edge works: place it from the left, clamped to the viewport.
      const left = Math.max(MARGIN, Math.min(r.left, room - MARGIN - width));
      menu.style.left = `${Math.round(left - r.left)}px`;
    }

    closeMenu(returnFocus = true) {
      if (!this._menuOpen) return;
      this._menuOpen = false;
      this._hovered = -1;
      this._menu.hidden = true;
      this._syncMenu();
      if (returnFocus) this._btn.focus();
      this.dispatchEvent(new CustomEvent('kakao-button-menu', { bubbles: true, detail: { open: false } }));
    }

    _pick(index, e) {
      const it = this._items[index];
      if (!it || it.disabled) return;
      const el = this._menu.querySelector(`[data-index="${index}"]`);
      const rect = el ? el.getBoundingClientRect() : this._btn.getBoundingClientRect();
      const fromPointer = e && e.detail > 0 && (e.clientX || e.clientY);
      const previous = this.getAttribute('selected');
      this.setAttribute('selected', it.value);
      this.closeMenu(true);
      this.dispatchEvent(new CustomEvent('kakao-button-select', {
        bubbles: true,
        detail: {
          value: it.value,
          label: it.label,
          previous,
          x: fromPointer ? e.clientX : rect.left + rect.width / 2,
          y: fromPointer ? e.clientY : rect.top + rect.height / 2,
        },
      }));
    }

    _onMenuKey(e) {
      const items = this._menuItems();
      const i = items.indexOf(document.activeElement);
      const go = (n) => {
        e.preventDefault();
        const t = items[(n + items.length) % items.length];
        if (t) t.focus();
      };
      switch (e.key) {
        case 'ArrowDown': go(i + 1); break;
        case 'ArrowUp': go(i < 0 ? items.length - 1 : i - 1); break;
        case 'Home': go(0); break;
        case 'End': go(items.length - 1); break;
        case 'Escape': e.preventDefault(); this.closeMenu(true); break;
        case 'Tab': this.closeMenu(false); break;
        case 'Enter':
        case ' ':
          e.preventDefault();
          if (i >= 0) this._pick(Number(items[i].dataset.index), e);
          break;
        default:
          if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
            const now = Date.now();
            this._typed = (now - this._typedAt > 700 ? '' : this._typed) + e.key.toLowerCase();
            this._typedAt = now;
            const start = i < 0 ? 0 : i + (this._typed.length === 1 ? 1 : 0);
            const order = items.slice(start).concat(items.slice(0, start));
            const hit = order.find((el) => el.textContent.trim().toLowerCase().startsWith(this._typed));
            if (hit) hit.focus();
          }
      }
    }

    _mirrorButtonAttrs() {
      if (!this._btn) {
        return;
      }
      const btn = this._btn;
      const link = btn.localName === 'a';
      const copy = (name, wanted) => {
        if (wanted && this.hasAttribute(name)) btn.setAttribute(name, this.getAttribute(name));
        else btn.removeAttribute(name);
      };
      if (link) {
        LINK_ATTRS.forEach((name) => copy(name, true));
      } else {
        const type = (this.getAttribute('type') || 'button').toLowerCase();
        btn.type = type === 'submit' || type === 'reset' ? type : 'button';
        ['name', 'value', 'form'].forEach((name) => copy(name, true));
        LINK_ATTRS.forEach((name) => copy(name, false));
        // href stays readable on the <button> for page scripts that send it
        // (data-method conventions); the button never navigates by it itself
        // unless clicked.
        copy('href', true);
      }
      this._setOff(this._wantOff());
      if (link && !this._isOff()) btn.setAttribute('href', this.getAttribute('href') || '');

      this._syncTitle();
    }

    _mirrorDataAttrs() {
      if (!this._btn) {
        return;
      }
      // Drop previous mirrored data-* that are no longer on the host
      Array.from(this._btn.attributes).forEach((attr) => {
        if (attr.name.indexOf('data-') === 0 && !this.hasAttribute(attr.name)) {
          this._btn.removeAttribute(attr.name);
        }
      });
      Array.from(this.attributes).forEach((attr) => {
        if (attr.name.indexOf('data-') === 0) {
          this._btn.setAttribute(attr.name, attr.value);
        }
      });
      this._syncTitle(); // puts back a data-tooltip the button sets itself
    }

    _observeDataAttrs() {
      if (typeof MutationObserver === 'undefined') {
        return;
      }
      this._dataObserver = new MutationObserver((records) => {
        this._mirrorDataAttrs();
        // data-method / data-confirm are not observed attributes but decide the tag.
        if (records.some((r) => r.attributeName === 'data-method' || r.attributeName === 'data-confirm')) this._syncTag();
        // A slot="icon" child added (or one removed) after the upgrade: re-place it.
        const iconChange = records.some((r) => r.type === 'childList'
          && [...r.addedNodes, ...r.removedNodes].some((n) => n === this._slottedIcon
            || (n.nodeType === 1 && n.getAttribute('slot') === 'icon')));
        if (iconChange) this._syncFromAttributes();
      });
      this._dataObserver.observe(this, {
        attributes: true,
        attributeFilter: undefined,
        childList: true,
      });
    }

    // Hover tooltip on the inner <button>. An own title wins (title="" turns the
    // tooltip off); an icon-only button otherwise shows its accessible name, since
    // the label is hidden and aria-label alone shows nothing on hover.
    // With kakao-tooltip loaded the text goes to data-tooltip instead (its
    // public opt-in), for every button with a title, not only icon-only ones,
    // so the themed tooltip shows it and the native one does not.
    _syncTitle() {
      if (!this._btn) return;
      const own = this.getAttribute('title');
      const tip = own !== null ? own
        : (this._iconPosition() === 'only' ? this._btn.getAttribute('aria-label') || '' : '');
      const themed = !!customElements.get('kakao-tooltip');
      if (tip && !themed) {
        this._btn.setAttribute('title', tip);
      } else {
        this._btn.removeAttribute('title');
      }
      if (this.hasAttribute('data-tooltip')) return; // the page's own, mirrored as is
      if (tip && themed) {
        this._btn.setAttribute('data-tooltip', tip);
      } else {
        this._btn.removeAttribute('data-tooltip');
      }
    }

    // The icon position, with its default: left with a label, only without one.
    _iconPosition() {
      return this.getAttribute('icon-position') || (this.getAttribute('label') ? 'left' : 'only');
    }

    _syncFromAttributes() {
      const iconPos = this._iconPosition();
      const labelText = this.getAttribute('label') || '';
      const shownItem = this.hasAttribute('show-selected') ? this._selectedItem() : null;

      // Write it back only when it really changes: icon-position is observed, so an
      // unconditional set would call attributeChangedCallback → this method → set…
      // again, recursing hundreds of times per button (a visible stutter on load).
      if (this.getAttribute('icon-position') !== iconPos) this.setAttribute('icon-position', iconPos);

      const label = this._countdown ? this._countdown.text : shownItem ? shownItem.label : labelText;
      if (this._label.textContent !== label) this._label.textContent = label;
      this._label.style.display = iconPos === 'only' ? 'none' : '';

      const hasIcon = this._placeIcon(iconPos);
      this._iconLeft.style.display = hasIcon && iconPos !== 'right' ? 'inline-flex' : 'none';
      this._iconRight.style.display = hasIcon && iconPos === 'right' ? 'inline-flex' : 'none';

      const aria = this.getAttribute('aria-label')
        || (shownItem && labelText ? `${labelText}: ${shownItem.label}` : '')
        || (iconPos === 'only' ? labelText : '');
      if (aria) {
        this._btn.setAttribute('aria-label', aria);
      } else {
        this._btn.removeAttribute('aria-label');
      }
      this._syncTitle();

      this._setOff(this._wantOff());
      if (this.hasAttribute('toggle')) {
        this._btn.setAttribute('aria-pressed', this.hasAttribute('pressed') ? 'true' : 'false');
      }
    }

    // ---- press squash animation, interruption-safe ----
    _currentScale() {
      const t = getComputedStyle(this._btn).transform;
      if (!t || t === 'none') {
        return 1;
      }
      const m = t.match(/matrix\(([^)]+)\)/);
      if (!m) {
        return 1;
      }
      const parts = m[1].split(',').map(parseFloat);
      return parts[0] || 1;
    }

    /** Squash while pressed, bounce back on release (the shared press tokens). */
    _animatePress(pressed) {
      const m = pressMotion(this);
      const target = pressed ? m.scale : 1;
      if (reduceMotion()) {
        this._btn.style.transform = `scale(${target})`;
        return;
      }
      const from = this._currentScale();
      if (this._pressAnim) {
        this._pressAnim.cancel();
      }
      this._pressAnim = this._btn.animate(
        [{ transform: `scale(${from})` }, { transform: `scale(${target})` }],
        { duration: pressed ? m.down : m.up, easing: pressed ? m.easeDown : m.easeUp, fill: 'forwards' }
      );
    }

    // ---- public API: wire a promise to the loading/success animation ----
    run(promiseOrFactory, opts) {
      opts = opts || {};
      const successHold = opts.successHold ?? 900;
      // A factory gets report(fraction): the first report swaps the spinner for
      // the progress border (the label comes back), later ones move it.
      const report = (v) => {
        if (!this._loading || this._finishing) return;
        const n = Number(v);
        if (!Number.isFinite(n)) return;
        if (!this._determinate) {
          this._determinate = true;
          const dur = reduceMotion() ? 1 : 160;
          this._spinner.animate([{ opacity: 0, transform: 'scale(0.85)' }], { duration: dur, easing: SOFT, fill: 'forwards' });
          if (this._contentAnim) this._contentAnim.cancel();
          this._contentAnim = this._content.animate([{ opacity: 1, transform: 'scale(1)' }], { duration: 220, easing: BOUNCE, fill: 'forwards' });
        }
        this._setOwnProgress(Math.max(0, Math.min(1, n)), false);
      };

      this._startLoading();
      let p;
      try {
        p = typeof promiseOrFactory === 'function' ? promiseOrFactory(report) : promiseOrFactory;
      } catch (err) {
        p = Promise.reject(err);
      }
      return Promise.resolve(p)
        .then((value) => {
          this._finishLoading(true, successHold);
          return value;
        })
        .catch((err) => {
          this._finishLoading(false, successHold);
          throw err;
        });
    }

    _startLoading() {
      if (this._loading) {
        return;
      }
      this._loading = true;
      this._determinate = false;
      const btn = this._btn;

      // Lock the layout width so the label swap can't resize the button. Read the
      // computed width, not getBoundingClientRect(): the latter includes the
      // press-squash scale still animating at click time, which would shrink the
      // button and shift its neighbours.
      btn.style.width = getComputedStyle(btn).width;

      this._setOff(true);
      btn.setAttribute('data-loading', '');

      if (this._contentAnim) {
        this._contentAnim.cancel();
      }
      const dur = reduceMotion() ? 1 : 180;

      this._contentAnim = this._content.animate(
        [
          { opacity: 1, transform: 'scale(1)' },
          { opacity: 0, transform: 'scale(0.9)' },
        ],
        { duration: dur, easing: SOFT, fill: 'forwards' }
      );
      this._spinner.animate(
        [
          { opacity: 0, transform: 'scale(0.85)' },
          { opacity: 1, transform: 'scale(1)' },
        ],
        { duration: dur, delay: dur * 0.3, easing: BOUNCE, fill: 'forwards' }
      );
    }

    /**
     * The outcome: with a progress border, it first runs to the end (success)
     * and fades; then the spinner or label gives way to the check (success) or
     * the cross (failure), which holds a moment before the label comes back.
     * Resolves when the button is usable again (run() itself resolves as soon
     * as the task does, with its value).
     */
    _finishLoading(success, hold) {
      const btn = this._btn;
      const quick = reduceMotion();
      const dur = quick ? 1 : 160;
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      this._finishing = true;
      const hadBorder = this._progressOwn !== null && this._progressOwn !== undefined;

      const out = (el) => el.animate([{ opacity: 0, transform: 'scale(0.85)' }], { duration: dur, easing: SOFT, fill: 'forwards' });
      const glyph = success ? this._check : this._fail;

      return (async () => {
        if (hadBorder && success) {
          this._setOwnProgress(1, false);
          await wait(quick ? 0 : 280);
        }
        if (hadBorder) this._setOwnProgress(null, false);
        out(this._spinner);
        if (this._contentAnim) this._contentAnim.cancel();
        this._contentAnim = this._content.animate([{ opacity: 0, transform: 'scale(0.9)' }], { duration: dur, easing: SOFT, fill: 'forwards' });
        glyph.animate(
          [
            { opacity: 0, transform: 'scale(0.7)' },
            { opacity: 1, transform: 'scale(1)' },
          ],
          { duration: dur, delay: dur * 0.3, easing: BOUNCE, fill: 'forwards' }
        );
        if (!success && !quick) {
          glyph.animate(
            [{ translate: '0' }, { translate: '-3px' }, { translate: '3px' }, { translate: '-2px' }, { translate: '0' }],
            { duration: 320, delay: dur, easing: 'ease-out', composite: 'add' }
          );
        }
        await wait(hold);
        out(glyph);
        this._contentAnim = this._content.animate(
          [
            { opacity: 0, transform: 'scale(0.9)' },
            { opacity: 1, transform: 'scale(1)' },
          ],
          { duration: 220, easing: BOUNCE, fill: 'forwards' }
        );
        btn.removeAttribute('data-loading');
        this._loading = false;
        this._finishing = false;
        this._determinate = false;
        this._setOff(this._wantOff());
        btn.style.width = '';
      })();
    }
  }

  if (typeof KakaoComponents !== 'undefined') {
    KakaoComponents.register('kakao-button', {
      triggers: [],
      reactions: { 'tooltip-ready': 'the title (own, or an icon-only name) moves to data-tooltip' },
    });
  }

  customElements.define('kakao-button', KakaoButton);
})();
