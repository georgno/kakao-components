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
 *  for        Every action: buttons, toggles, dropdown buttons, async
 *             .run(promise).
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
 *  variant         primary (default) · secondary · ghost · danger
 *  size            sm · md (default) · lg
 *  icon            Optional shortcut: icon-font classes put on an <i>, e.g.
 *                  icon="fas fa-gear". Only draws when the page loads that icon
 *                  font (Font Awesome is not part of the library). A slotted icon
 *                  wins over it.
 *  icon-position   left · right · only: left is the default with a label, only
 *                  without one (give it an aria-label or a label, which then
 *                  names the button and is shown as its hover tooltip).
 *  disabled        Not clickable, dimmed.
 *  toggle          A toggle button: off dimmed at weight 400, pressed full at 600.
 *  pressed         The toggle's state.
 *  type            button (default) · submit · reset
 *  name · value · form   Form participation, as on a native button.
 *  href            Renders a link that looks like the button.
 *  aria-label      The name when there is no visible label.
 *  title           Hover tooltip. An icon-only button defaults it to its name;
 *                  title="" turns that off. With kakao-tooltip loaded (before
 *                  or after this script), every button with a title (its own,
 *                  on any button, or the icon-only default) puts that text in
 *                  data-tooltip on the inner <button> instead, so the themed
 *                  tooltip shows it (also on focus and touch long-press) and no
 *                  native one; a data-tooltip of your own on the host wins. The
 *                  button reacts to the tooltip's "tooltip-ready" trigger.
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
 *  data-* attributes on the host are mirrored onto the inner <button> so Yii
 *  (data-confirm / data-method) and any custom data-* hooks keep working.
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
 *  kakao-button-action       on click (not while loading; not for menu buttons)
 *  kakao-button-select       { value, label, previous, x, y }  a menu item was
 *                            picked (x / y: viewport point of the pick, for
 *                            effects that start there)
 *  kakao-button-menu         { open }  the menu opened or closed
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
 *  run(promiseOrFactory, { successHold? })   loading → success / fail animation
 *  openMenu() · closeMenu()                  menu buttons only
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
 * (data-* mirroring, title, aria) is set on upgrade.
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

  const CHEVRON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6"/></svg>';
  const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  let menuSeq = 0;

  /** Host attributes mirrored onto the native button for forms / a11y. */
  const MIRROR_ATTRS = ['type', 'name', 'value', 'form', 'disabled', 'title'];

  class KakaoButton extends HTMLElement {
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
      this._menuOpen = false;
      if (this._menu) this._menu.hidden = true;
    }

    attributeChangedCallback(name, oldValue, newValue) {
      if (!this._initialized) {
        return;
      }
      // Newly pressed: play the brief settle shadow (segmented toggles).
      if (name === 'pressed' && oldValue === null && newValue !== null && this.isConnected) {
        this.classList.add('kakao-button-settling'); // a class, so it isn't mirrored like data-*
        clearTimeout(this._settleTimer);
        const ms = parseFloat(getComputedStyle(this).getPropertyValue('--_segment-settle-duration')) || 700;
        this._settleTimer = setTimeout(() => this.classList.remove('kakao-button-settling'), ms + 50);
      }
      if (name === 'disabled' || name === 'pressed') {
        this._btn.setAttribute('aria-pressed', this.hasAttribute('pressed') ? 'true' : 'false');
        this._btn.disabled = this.hasAttribute('disabled');
        this._mirrorButtonAttrs();
      } else if (name === 'list-data' || name === 'selected' || name === 'show-selected') {
        if (name === 'list-data') this._readItems();
        this._syncMenu();
        this._syncFromAttributes();
      } else if (MIRROR_ATTRS.indexOf(name) !== -1 || name === 'href') {
        this._mirrorButtonAttrs();
      } else {
        this._syncFromAttributes();
      }
    }

    // ---- internal DOM (light DOM only) ----
    _buildDom() {
      // Server-written markup (see SERVER-RENDERED above): adopt its inner
      // <button> and the parts it has, add the ones it left out.
      const own = this.querySelector(':scope > button.kakao-button-inner');
      const part = (cls) => (own ? own.querySelector(`.${cls}`) : null);
      const make = (cls, tag = 'span') => {
        const el = document.createElement(tag);
        el.className = cls;
        return el;
      };

      const btn = own || document.createElement('button');
      if (!own) btn.type = 'button';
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

      btn.prepend(content);
      content.after(chevron);
      chevron.after(spinner);
      spinner.after(check);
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

      // A child given as slot="icon" (there before the upgrade). It is placed by
      // _placeIcon(); later additions are picked up by _observeDataAttrs().
      this._slottedIcon = this.querySelector(':scope > [slot="icon"]')
        || (own && own.querySelector('.kakao-button-icon > [slot="icon"]'));
      if (this._slottedIcon) this._placeIcon(this.getAttribute('icon-position') === 'right' ? 'right' : 'left');

      // After the refs above: _readItems → _syncMenu marks the host as a menu
      // button (chevron, aria-haspopup) right away.
      this._readItems();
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

      const btn = this._btn;

      this._on(btn, 'pointerdown', (e) => {
        if (btn.disabled || this._loading) {
          return;
        }
        try {
          btn.setPointerCapture(e.pointerId);
        } catch (_) { /* ignore */ }
        this._animatePress(0.94);
      });
      const release = () => {
        if (!btn.disabled) {
          this._animatePress(1);
        }
      };
      this._on(btn, 'pointerup', release);
      this._on(btn, 'pointercancel', release);
      this._on(btn, 'pointerleave', release);

      this._on(btn, 'click', (e) => {
        if (this._loading) {
          e.preventDefault();
          return;
        }
        if (this._isMenu()) {
          if (this._menuOpen) this.closeMenu();
          else this.openMenu();
          return;
        }
        if (this.hasAttribute('toggle')) {
          this.toggleAttribute('pressed');
        }
        this.dispatchEvent(new CustomEvent('kakao-button-action', { bubbles: true }));

        // Link-style navigation when not a submit control and Yii won't handle it
        const href = this.getAttribute('href');
        const type = (this.getAttribute('type') || 'button').toLowerCase();
        if (href && type !== 'submit' && !btn.hasAttribute('data-method') && !btn.hasAttribute('data-confirm')) {
          e.preventDefault();
          window.location.assign(href);
        }
      });

      // ---- menu wiring ----
      this._on(btn, 'keydown', (e) => {
        if (!this._isMenu() || btn.disabled) return;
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
      if (!this._isMenu() || this._menuOpen || this._btn.disabled) return;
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
      const type = (this.getAttribute('type') || 'button').toLowerCase();
      this._btn.type = type === 'submit' || type === 'reset' ? type : 'button';

      if (this.hasAttribute('name')) {
        this._btn.setAttribute('name', this.getAttribute('name'));
      } else {
        this._btn.removeAttribute('name');
      }
      if (this.hasAttribute('value')) {
        this._btn.setAttribute('value', this.getAttribute('value'));
      } else {
        this._btn.removeAttribute('value');
      }
      if (this.hasAttribute('form')) {
        this._btn.setAttribute('form', this.getAttribute('form'));
      } else {
        this._btn.removeAttribute('form');
      }
      this._btn.disabled = this.hasAttribute('disabled');

      this._syncTitle();

      // Expose href on the native button so Yii handleAction can read it
      if (this.hasAttribute('href')) {
        this._btn.setAttribute('href', this.getAttribute('href'));
      } else {
        this._btn.removeAttribute('href');
      }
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

      const label = shownItem ? shownItem.label : labelText;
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

      this._btn.disabled = this.hasAttribute('disabled');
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

    _animatePress(target) {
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
        { duration: target < 1 ? 110 : 220, easing: target < 1 ? SOFT : BOUNCE, fill: 'forwards' }
      );
    }

    // ---- public API: wire a promise to the loading/success animation ----
    run(promiseOrFactory, opts) {
      opts = opts || {};
      const successHold = opts.successHold ?? 900;
      const p = typeof promiseOrFactory === 'function' ? promiseOrFactory() : promiseOrFactory;

      this._startLoading();
      return Promise.resolve(p)
        .then(() => this._finishLoading(true, successHold))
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
      const btn = this._btn;

      // Lock the layout width so the label swap can't resize the button. Read the
      // computed width, not getBoundingClientRect(): the latter includes the
      // press-squash scale still animating at click time, which would shrink the
      // button and shift its neighbours.
      btn.style.width = getComputedStyle(btn).width;

      btn.disabled = true;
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

    _finishLoading(success, hold) {
      const btn = this._btn;
      const dur = reduceMotion() ? 1 : 160;

      this._spinner.animate(
        [
          { opacity: 1, transform: 'scale(1)' },
          { opacity: 0, transform: 'scale(0.85)' },
        ],
        { duration: dur, easing: SOFT, fill: 'forwards' }
      );

      const showBack = () => {
        this._check.animate(
          [
            { opacity: 1, transform: 'scale(1)' },
            { opacity: 0, transform: 'scale(0.85)' },
          ],
          { duration: dur, easing: SOFT, fill: 'forwards' }
        );
        this._content.animate(
          [
            { opacity: 0, transform: 'scale(0.9)' },
            { opacity: 1, transform: 'scale(1)' },
          ],
          { duration: 220, easing: BOUNCE, fill: 'forwards' }
        );
        btn.removeAttribute('data-loading');
        btn.disabled = this.hasAttribute('disabled');
        btn.style.width = '';
        this._loading = false;
      };

      if (success) {
        this._check.animate(
          [
            { opacity: 0, transform: 'scale(0.7)' },
            { opacity: 1, transform: 'scale(1)' },
          ],
          { duration: dur, delay: dur * 0.3, easing: BOUNCE, fill: 'forwards' }
        );
        setTimeout(showBack, hold);
      } else {
        this._content.animate(
          [
            { opacity: 0, transform: 'scale(0.9)' },
            { opacity: 1, transform: 'scale(1)' },
          ],
          { duration: 220, delay: dur, easing: BOUNCE, fill: 'forwards' }
        );
        btn.removeAttribute('data-loading');
        btn.disabled = this.hasAttribute('disabled');
        btn.style.width = '';
        this._loading = false;
      }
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
