/**
 * <kakao-floating-window>
 * ============================================================================
 * A draggable, non-modal floating utility panel: a debug inspector, tool
 * palette, mini calculator or live preview that stays open while the visitor
 * interacts with the page. Includes a drag handle (pointer, touch and arrow
 * keys), viewport clamping, optional corner resizing and localStorage position
 * persistence. Vanilla JS, Shadow DOM, no deps.
 *
 * ----------------------------------------------------------------------------
 * CATALOG
 * ----------------------------------------------------------------------------
 *  for        A draggable, non-modal utility panel that remembers its position.
 *  not for    A confirmation: kakao-dialog; a panel at an edge:
 *             kakao-aside-sheet.
 *
 * ----------------------------------------------------------------------------
 * FILES
 * ----------------------------------------------------------------------------
 *  script     floating-window.js
 *  css        none
 *  requires   none
 *  enhanced   none
 *
 * ----------------------------------------------------------------------------
 * USAGE
 * ----------------------------------------------------------------------------
 *   <script src="floating-window.js"><\/script>
 *
 *   <kakao-floating-window id="inspector" open resizable minimizable
 *     placement="bottom-end" persist="inspector-pos" label="Inspector">
 *     <h2 slot="header">Inspector</h2>
 *     <p>Drag the handle at the top to move this window anywhere.</p>
 *     <div slot="footer">
 *       <kakao-button label="Close" variant="secondary" size="sm" data-close></kakao-button>
 *     </div>
 *   </kakao-floating-window>
 *
 * ----------------------------------------------------------------------------
 * ATTRIBUTES (all observed)
 * ----------------------------------------------------------------------------
 *  open             Boolean. Present = shown. Kept in sync with open() / close().
 *  label            Accessible name when there is no slot="header" element.
 *  placement        center (default) · bottom-end · bottom-start · top-end · top-start:
 *                   initial position when no saved position exists.
 *  persist          Saves and restores the window's position (and size when
 *                   resizable) in localStorage. Give a storage key string, or
 *                   leave empty to use "kakao-floating-window:<id>".
 *  resizable        Adds a bottom-end corner handle to resize the window.
 *  minimizable      Adds a button in the header to collapse the window to its
 *                   title bar.
 *  minimized        Boolean. Present while collapsed to its title bar.
 *  no-dismiss       Escape does not close the window.
 *  no-close-button  Hides the built-in close button in the header.
 *  close-label      Accessible name of the close button. Default "Close".
 *  handle-label     Accessible name of the drag handle. Default "Move window".
 *  minimize-label   Accessible name of the minimize button. Default "Minimize".
 *  contained        Render inside the nearest positioned ancestor instead of
 *                   the viewport (for previews).
 *  hidden           Hides the component.
 *
 * ----------------------------------------------------------------------------
 * SLOTS
 * ----------------------------------------------------------------------------
 *  (default)       The scrollable body.
 *  header          The title row, e.g. <h2 slot="header">; names the window.
 *  footer          Optional action row at the bottom of the window.
 *
 * ----------------------------------------------------------------------------
 * PROPERTIES
 * ----------------------------------------------------------------------------
 *  isOpen          true while open (read-only).
 *  minimized       Reflects the minimized attribute (boolean).
 *  position        Current { x, y } in pixels relative to the viewport (read-only).
 *
 * ----------------------------------------------------------------------------
 * METHODS
 * ----------------------------------------------------------------------------
 *  open()                  Show the window (restoring persisted position if set).
 *  close(returnValue?)     Hide the window; returnValue reaches window-close.
 *  toggle()                Open or close the window.
 *  setPosition(x, y)       Move the window (clamped to viewport) and persist.
 *  resetPosition()         Clear saved storage and move back to placement.
 *
 * ----------------------------------------------------------------------------
 * EVENTS (bubble, composed)
 * ----------------------------------------------------------------------------
 *  window-open     { x, y } the window opened.
 *  window-close    { reason, returnValue } the window closed. reason: button ·
 *                  escape · method · attribute.
 *  window-move     { x, y, source } the window moved. source: drag · keyboard · api.
 *  window-resize   { width, height } the window was resized.
 *
 * ----------------------------------------------------------------------------
 * TRIGGERS
 * ----------------------------------------------------------------------------
 * Through KakaoComponents (shared/component-api.js):
 *  window-open · window-close   The same details as the events.
 *  window-move · window-resize  The same details as the events.
 *
 * ----------------------------------------------------------------------------
 * ACCESSIBILITY
 * ----------------------------------------------------------------------------
 *  The panel uses role="dialog" without aria-modal (non-modal, so the page
 *  stays usable). The drag handle is keyboard-focusable: Arrow keys nudge the
 *  window by 16px (48px with Shift) and Home resets to the initial placement.
 *  Escape closes while focus is inside unless no-dismiss is set.
 *
 * ----------------------------------------------------------------------------
 * CSS CUSTOM PROPERTIES (defaults in the settings block; edit on construction.html)
 * ----------------------------------------------------------------------------
 *  --kakao-floating-window-bg / -header-bg / -text / -line / -handle-color / -focus
 *  --kakao-floating-window-radius / -padding / -header-padding / -footer-padding
 *  --kakao-floating-window-gap / -footer-gap / -width / -min-width / -max-width
 *  --kakao-floating-window-min-height / -max-height / -margin
 *  --kakao-floating-window-control-size / -control-radius
 *  --kakao-floating-window-shadow / -z / -duration / -easing
 *
 * Parts: panel, header, handle, title, controls, minimize, close, body,
 * footer, resizer.
 *
 * Server-rendered: paste floating-window.frame.html (generated by
 * node tools/export-first-frames.js) inside the element: a declarative shadow
 * root, painted before the script runs and adopted on upgrade (no rebuild).
 *
 * force: a boolean attribute read only by the style checker
 * (tools/style-check.js). It marks this placement as a deliberate exception
 * to the style rules and has no effect in the browser.
 * ============================================================================
 */
(function () {
  'use strict';

  const TAG_NAME = 'kakao-floating-window';
  if (customElements.get(TAG_NAME)) return;

  let topZOffset = 0;
  let seq = 0;

  const FIRST_FRAME = `
    <style>
      :host([hidden]) { display: none; }
      :host {
        /* @kakao-settings:start prefix=--kakao-floating-window- (written by construction.html, edit there) */
        --_bg: var(--kakao-floating-window-bg, var(--kakao-color-overlay, var(--kakao-color-raised, #ffffff)));
        --_header-bg: var(--kakao-floating-window-header-bg, var(--kakao-color-subtle, #f0f0f1));
        --_text: var(--kakao-floating-window-text, var(--kakao-color-text, #18181b));
        --_line: var(--kakao-floating-window-line, var(--kakao-color-line, #e5e7eb));
        --_handle-color: var(--kakao-floating-window-handle-color, var(--kakao-color-border, #82828b));
        --_focus: var(--kakao-floating-window-focus, var(--kakao-color-focus, #2563eb));
        --_radius: var(--kakao-floating-window-radius, var(--kakao-radius-lg, 14px));
        --_padding: var(--kakao-floating-window-padding, 1rem);
        --_header-padding: var(--kakao-floating-window-header-padding, 6px);
        --_footer-padding: var(--kakao-floating-window-footer-padding, 8px);
        --_gap: var(--kakao-floating-window-gap, 0.5rem);
        --_footer-gap: var(--kakao-floating-window-footer-gap, 0.5rem);
        --_width: var(--kakao-floating-window-width, 34rem);
        --_min-width: var(--kakao-floating-window-min-width, 18rem);
        --_max-width: var(--kakao-floating-window-max-width, 56rem);
        --_min-height: var(--kakao-floating-window-min-height, 12rem);
        --_max-height: var(--kakao-floating-window-max-height, 78dvh);
        --_margin: var(--kakao-floating-window-margin, 12px);
        --_control-size: var(--kakao-floating-window-control-size, 1.75rem);
        --_control-radius: var(--kakao-floating-window-control-radius, calc(var(--kakao-radius-lg, 14px) - var(--kakao-floating-window-header-padding, 6px)));
        --_shadow: var(--kakao-floating-window-shadow, 0 12px 32px rgb(0 0 0 / .14));
        --_z: var(--kakao-floating-window-z, 55);
        --_duration: var(--kakao-floating-window-duration, 180ms);
        --_easing: var(--kakao-floating-window-easing, var(--kakao-ease-standard, cubic-bezier(.2, 0, 0, 1)));
        /* @kakao-settings:end */

        position: fixed;
        inset: 0;
        margin: 0 !important;
        z-index: var(--_z);
        display: block;
        pointer-events: none;
        visibility: hidden;
        transition: visibility 0s linear var(--_duration);
      }
      :host([contained]) { position: absolute; }
      :host([open]) {
        visibility: visible;
        transition: visibility 0s;
      }

      .panel {
        position: absolute;
        top: 0;
        left: 0;
        display: flex;
        flex-direction: column;
        box-sizing: border-box;
        width: min(var(--_width), calc(100% - var(--_margin) * 2));
        min-width: min(var(--_min-width), calc(100% - var(--_margin) * 2));
        max-width: min(var(--_max-width), calc(100% - var(--_margin) * 2));
        max-height: min(var(--_max-height), calc(100% - var(--_margin) * 2));
        border-top-left-radius: var(--_radius);
        border-top-right-radius: var(--_radius);
        border-bottom-right-radius: var(--_corner-br, var(--_radius));
        border-bottom-left-radius: var(--_corner-bl, var(--_radius));
        background: var(--_bg);
        color: var(--_text);
        box-shadow: var(--_shadow);
        pointer-events: auto;
        opacity: 0;
        translate: var(--_x, 0px) var(--_y, 0px);
        transform: scale(0.97);
        transition:
          opacity var(--_duration) var(--_easing),
          transform var(--_duration) var(--_easing);
      }
      .panel[data-shown] {
        opacity: 1;
        transform: scale(1);
      }
      .panel[data-dragging],
      .panel[data-resizing] {
        transition: none;
        user-select: none;
      }
      :host([minimized]) .panel {
        height: auto !important;
        min-height: 0 !important;
      }

      /* Draggable title bar with subtle surface tint and centered horizontal grabber.
         Top, bottom and end padding are equal (--_header-padding) so the close button
         sits equidistant from the top, end and divider edges, with concentric corners. */
      .header {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
        align-items: center;
        gap: var(--_gap);
        padding: var(--_header-padding) var(--_header-padding) var(--_header-padding) 0.75rem;
        border-bottom: 1px solid var(--_line);
        border-radius: var(--_radius) var(--_radius) 0 0;
        background: var(--_header-bg);
        touch-action: none;
        cursor: grab;
        flex: none;
      }
      .header:active { cursor: grabbing; }
      :host([minimized]) .header {
        border-bottom-color: transparent;
        border-radius: var(--_radius);
      }

      .title {
        justify-self: start;
        min-width: 0;
        max-width: 100%;
        display: flex;
        align-items: center;
        gap: 0.45rem;
        font-family: var(--kakao-font-family, inherit);
      }
      /* The title bar owns the spacing. Normal page declarations (h2 { margin: … })
         beat ::slotted(), so only !important holds the heading to the bar's one line. */
      .title ::slotted(*) {
        margin: 0 !important;
        padding-block: 0 !important;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .handle {
        justify-self: center;
        display: inline-grid;
        place-items: center;
        padding: 0.25rem 0.45rem;
        border: 0;
        border-radius: var(--_control-radius);
        background: transparent;
        color: var(--_handle-color);
        opacity: 0.65;
        cursor: inherit;
        transition: opacity 140ms var(--_easing), color 140ms var(--_easing);
      }
      .header:hover .handle,
      .handle:focus-visible {
        opacity: 1;
        color: var(--_text);
      }
      .handle:focus-visible {
        outline: 2px solid var(--_focus);
        outline-offset: 2px;
      }
      .handle svg {
        width: 1rem;
        height: 1rem;
        transform: rotate(90deg);
      }

      .controls {
        justify-self: end;
        display: inline-flex;
        align-items: center;
        gap: 0.2rem;
        flex: none;
        cursor: default;
      }
      .ctrl-btn {
        display: inline-grid;
        place-items: center;
        width: var(--_control-size);
        height: var(--_control-size);
        padding: 0;
        border: 0;
        border-radius: var(--_control-radius);
        background: transparent;
        color: var(--kakao-color-muted, #62626c);
        cursor: pointer;
        transition: background-color 140ms var(--_easing), color 140ms var(--_easing);
      }
      .ctrl-btn:hover {
        background: var(--kakao-color-subtle-strong, #e6e6e8);
        color: var(--_text);
      }
      .ctrl-btn:focus-visible {
        outline: 2px solid var(--_focus);
        outline-offset: 2px;
      }
      .ctrl-btn[hidden] { display: none; }
      .ctrl-btn svg { width: 0.95rem; height: 0.95rem; }

      .body {
        flex: 1 1 auto;
        min-height: 0;
        overflow: auto;
        padding: var(--_padding);
        overscroll-behavior: contain;
      }
      :host([minimized]) .body,
      :host([minimized]) .footer,
      :host([minimized]) .resizer { display: none; }

      .footer {
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        align-items: center;
        gap: var(--_footer-gap);
        padding: var(--_footer-padding);
        border-top: 1px solid var(--_line);
        flex: none;
      }
      .footer[hidden] { display: none; }

      /* Corner resizer: a concentric arc hugging the outside of the bottom-end
         rounded corner at an even gap, clear of footer buttons inside the window. */
      .resizer {
        position: absolute;
        inset-inline-end: -9px;
        bottom: -9px;
        width: 23px;
        height: 23px;
        display: block;
        color: var(--_handle-color);
        opacity: 0.5;
        cursor: nwse-resize;
        touch-action: none;
        transition: opacity 140ms var(--_easing), color 140ms var(--_easing);
      }
      .resizer:hover { opacity: 1; color: var(--_text); }
      .resizer[hidden] { display: none; }
      .resizer svg { display: block; width: 100%; height: 100%; overflow: visible; }
      :host(:dir(rtl)) .resizer svg { transform: scaleX(-1); }

      @media (prefers-reduced-motion: reduce) {
        :host, .panel, .handle, .ctrl-btn, .resizer { transition: none; }
      }
      @media (forced-colors: active) {
        .panel { border: 1px solid CanvasText; }
      }
    </style>
    <div class="panel" part="panel" role="dialog">
      <div class="header" part="header">
        <div class="title" part="title"><slot name="header"></slot></div>
        <button type="button" class="handle" part="handle" aria-roledescription="drag handle">
          <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="5.5" cy="4.5" r="1.2"/><circle cx="10.5" cy="4.5" r="1.2"/><circle cx="5.5" cy="8" r="1.2"/><circle cx="10.5" cy="8" r="1.2"/><circle cx="5.5" cy="11.5" r="1.2"/><circle cx="10.5" cy="11.5" r="1.2"/></svg>
        </button>
        <div class="controls" part="controls">
          <button type="button" class="ctrl-btn minimize" part="minimize" hidden>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3.5 11h9"/></svg>
          </button>
          <button type="button" class="ctrl-btn close" part="close">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>
          </button>
        </div>
      </div>
      <div class="body" part="body"><slot></slot></div>
      <div class="footer" part="footer" hidden><slot name="footer"></slot></div>
      <div class="resizer" part="resizer" aria-hidden="true" hidden>
        <svg viewBox="0 0 23 23" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M19.9 3.5A20.25 20.25 0 0 1 3.5 19.9"/></svg>
      </div>
    </div>
  `;
  const TEMPLATE = document.createElement('template');
  TEMPLATE.innerHTML = FIRST_FRAME;

  const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), Math.max(lo, hi));

  class KakaoFloatingWindow extends HTMLElement {
    static get observedAttributes() {
      return [
        'open', 'label', 'placement', 'persist', 'resizable', 'minimizable',
        'minimized', 'no-dismiss', 'no-close-button', 'close-label',
        'handle-label', 'minimize-label', 'contained',
      ];
    }

    constructor() {
      super();
      let shadow = this.shadowRoot;
      const adopted = !!shadow && !!shadow.querySelector('div.panel');
      if (!adopted) {
        shadow = shadow || this.attachShadow({ mode: 'open' });
        shadow.replaceChildren(TEMPLATE.content.cloneNode(true));
      }
      this._panel = shadow.querySelector('.panel');
      this._handleBtn = shadow.querySelector('.handle');
      this._header = shadow.querySelector('.header');
      this._titleSlot = shadow.querySelector('slot[name="header"]');
      this._footerWrap = shadow.querySelector('.footer');
      this._footerSlot = shadow.querySelector('slot[name="footer"]');
      this._minBtn = shadow.querySelector('.minimize');
      this._closeBtn = shadow.querySelector('.close');
      this._resizer = shadow.querySelector('.resizer');

      this._x = 0;
      this._y = 0;
      this._hasPos = false;
      this._closingByApi = false;
      this._drag = null;
      this._resize = null;
      this._titleId = `kfw-title-${++seq}`;

      this._onViewportResize = () => {
        if (this.isOpen && this._hasPos) this._applyPosition(this._x, this._y, false);
      };
      this._ro = typeof ResizeObserver === 'function'
        ? new ResizeObserver(() => {
            if (!this.isOpen || !this._hasPos || this._panel.hasAttribute('data-dragging') || this._panel.hasAttribute('data-resizing')) return;
            this._applyPosition(this._x, this._y, false);
            this._fitCorners();
          })
        : null;

      this._panel.addEventListener('pointerdown', () => this._bringToFront(), { passive: true });
      this._header.addEventListener('pointerdown', (e) => this._startDrag(e));
      this._resizer.addEventListener('pointerdown', (e) => this._startResize(e));

      this._handleBtn.addEventListener('keydown', (e) => this._onHandleKey(e));
      this._minBtn.addEventListener('click', () => { this.minimized = !this.minimized; });
      this._closeBtn.addEventListener('click', () => this._closeWith('button', 'cancel'));

      this.addEventListener('click', (e) => {
        const trigger = e.target && e.target.closest ? e.target.closest('[data-close]') : null;
        if (!trigger || !this.contains(trigger)) return;
        this._closeWith('button', trigger.getAttribute('data-close') || '');
      });

      this.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.isOpen && !this.hasAttribute('no-dismiss')) {
          e.stopPropagation();
          this._closeWith('escape', 'cancel');
        }
      });

      this._titleSlot.addEventListener('slotchange', () => this._syncAria());
      this._footerSlot.addEventListener('slotchange', () => this._syncFooter());
    }

    // ---------------------------------------------------------------- API

    get isOpen() { return this.hasAttribute('open'); }

    get minimized() { return this.hasAttribute('minimized'); }
    set minimized(v) { this.toggleAttribute('minimized', Boolean(v)); }

    get position() { return { x: Math.round(this._x), y: Math.round(this._y) }; }

    open() {
      if (this.isOpen) {
        this._bringToFront();
        return;
      }
      this.setAttribute('open', '');
    }

    close(returnValue = '') {
      if (!this.isOpen) return;
      this._closeWith('method', returnValue);
    }

    toggle() {
      if (this.isOpen) this.close();
      else this.open();
    }

    setPosition(x, y) {
      this._applyPosition(Number(x) || 0, Number(y) || 0, true);
      this._emit('window-move', { x: Math.round(this._x), y: Math.round(this._y), source: 'api' });
    }

    resetPosition() {
      const key = this._storageKey();
      if (key) {
        try { localStorage.removeItem(key); } catch (_) {}
      }
      this._panel.style.removeProperty('width');
      this._panel.style.removeProperty('height');
      this._hasPos = false;
      if (this.isOpen) {
        this._placeInitial();
        this._emit('window-move', { x: Math.round(this._x), y: Math.round(this._y), source: 'api' });
      }
    }

    // ---------------------------------------------------------- lifecycle

    connectedCallback() {
      this._syncControls();
      this._syncAria();
      this._syncFooter();
      window.addEventListener('resize', this._onViewportResize, { passive: true });
      if (this._ro) this._ro.observe(this._panel);
      if (this.isOpen) this._onOpen();
    }

    disconnectedCallback() {
      window.removeEventListener('resize', this._onViewportResize);
      if (this._ro) this._ro.disconnect();
    }

    attributeChangedCallback(name, oldValue, newValue) {
      if (oldValue === newValue) return;
      if (name === 'open') {
        if (newValue !== null) {
          if (this.isConnected) this._onOpen();
        } else {
          this._panel.removeAttribute('data-shown');
          if (!this._closingByApi) {
            this._emit('window-close', { reason: 'attribute', returnValue: '' });
          }
        }
        return;
      }
      if (name === 'minimized') {
        this._syncControls();
        if (this.isOpen && this._hasPos) this._applyPosition(this._x, this._y, false);
        if (this.isOpen) this._fitCorners();
        return;
      }
      this._syncControls();
      this._syncAria();
    }

    // ------------------------------------------------------------ helpers

    _emit(name, detail) {
      this.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true, detail }));
      if (window.KakaoComponents && typeof window.KakaoComponents.emit === 'function') {
        window.KakaoComponents.emit(this, name, detail);
      }
    }

    _bringToFront() {
      topZOffset += 1;
      const base = parseInt(getComputedStyle(this).getPropertyValue('--_z'), 10) || 55;
      this.style.zIndex = String(base + topZOffset);
    }

    _storageKey() {
      if (!this.hasAttribute('persist')) return null;
      const raw = (this.getAttribute('persist') || '').trim();
      if (raw) return raw;
      return this.id ? `kakao-floating-window:${this.id}` : null;
    }

    _readSaved() {
      const key = this._storageKey();
      if (!key) return null;
      try {
        const parsed = JSON.parse(localStorage.getItem(key) || 'null');
        if (!parsed || typeof parsed !== 'object') return null;
        return parsed;
      } catch (_) {
        return null;
      }
    }

    _writeSaved() {
      const key = this._storageKey();
      if (!key) return;
      const data = { x: Math.round(this._x), y: Math.round(this._y) };
      if (this.hasAttribute('resizable')) {
        if (this._panel.style.width) data.width = Math.round(parseFloat(this._panel.style.width));
        if (this._panel.style.height) data.height = Math.round(parseFloat(this._panel.style.height));
      }
      try { localStorage.setItem(key, JSON.stringify(data)); } catch (_) {}
    }

    _bounds() {
      const hostRect = this.getBoundingClientRect();
      const vw = hostRect.width || window.innerWidth;
      const vh = hostRect.height || window.innerHeight;
      const cs = getComputedStyle(this);
      const margin = parseFloat(cs.getPropertyValue('--_margin')) || 12;
      // Use offsetWidth/offsetHeight so scale(0.97) before open doesn't skew bounds.
      const pw = this._panel.offsetWidth || 320;
      const ph = this._panel.offsetHeight || 200;
      return { vw, vh, margin, pw, ph };
    }

    _applyPosition(x, y, persist) {
      const { vw, vh, margin, pw, ph } = this._bounds();
      const maxX = Math.max(margin, vw - pw - margin);
      const maxY = Math.max(margin, vh - ph - margin);
      this._x = clamp(x, margin, maxX);
      this._y = clamp(y, margin, maxY);
      this._hasPos = true;
      this._panel.style.setProperty('--_x', `${Math.round(this._x)}px`);
      this._panel.style.setProperty('--_y', `${Math.round(this._y)}px`);
      if (persist) this._writeSaved();
    }

    _placeInitial() {
      const saved = this._readSaved();
      if (saved && this.hasAttribute('resizable')) {
        const { vw, vh, margin } = this._bounds();
        if (Number.isFinite(saved.width) && saved.width > 120) {
          this._panel.style.width = `${Math.min(saved.width, vw - margin * 2)}px`;
        }
        if (Number.isFinite(saved.height) && saved.height > 100) {
          this._panel.style.height = `${Math.min(saved.height, vh - margin * 2)}px`;
        }
      }
      if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
        this._applyPosition(saved.x, saved.y, false);
        return;
      }
      const { vw, vh, margin, pw, ph } = this._bounds();
      const placement = (this.getAttribute('placement') || 'center').trim();
      const rtl = getComputedStyle(this).direction === 'rtl';
      const startX = rtl ? vw - pw - margin : margin;
      const endX = rtl ? margin : vw - pw - margin;
      let x = (vw - pw) / 2;
      let y = (vh - ph) / 2;
      if (placement === 'top-start') { x = startX; y = margin; }
      else if (placement === 'top-end') { x = endX; y = margin; }
      else if (placement === 'bottom-start') { x = startX; y = vh - ph - margin; }
      else if (placement === 'bottom-end') { x = endX; y = vh - ph - margin; }
      this._applyPosition(x, y, false);
    }

    _onOpen() {
      this._bringToFront();
      // Place and fit corners while still invisible (no data-shown yet) so the
      // first open fades and scales cleanly in place instead of flying from (0, 0).
      if (!this._hasPos) this._placeInitial();
      else this._applyPosition(this._x, this._y, false);
      this._fitCorners();
      void this._panel.offsetWidth;
      this._panel.setAttribute('data-shown', '');
      if (!customElements.get('kakao-button')) {
        customElements.whenDefined('kakao-button').then(() => { if (this.isOpen) this._fitCorners(); });
      }
      this._emit('window-open', { x: Math.round(this._x), y: Math.round(this._y) });
    }

    _closeWith(reason, returnValue) {
      if (!this.isOpen) return;
      this._panel.removeAttribute('data-shown');
      this._closingByApi = true;
      this.removeAttribute('open');
      this._closingByApi = false;
      this._emit('window-close', { reason, returnValue: returnValue || '' });
    }

    _syncAria() {
      const assigned = this._titleSlot.assignedElements({ flatten: true });
      if (assigned.length) {
        const heading = assigned[0];
        if (!heading.id) heading.id = this._titleId;
        this._panel.setAttribute('aria-labelledby', heading.id);
        this._panel.removeAttribute('aria-label');
      } else {
        this._panel.removeAttribute('aria-labelledby');
        this._panel.setAttribute('aria-label', this.getAttribute('label') || 'Floating window');
      }
    }

    _syncFooter() {
      const hasFooter = this._footerSlot.assignedNodes({ flatten: true })
        .some((n) => n.nodeType === 1 || (n.nodeType === 3 && n.textContent.trim() !== ''));
      this._footerWrap.hidden = !hasFooter;
      if (this.isOpen) requestAnimationFrame(() => this._fitCorners());
    }

    /**
     * Nesting rule for the bottom corners (same as <kakao-dialog>): a corner
     * gets (button radius + footer padding) when a filled footer button sits
     * right in it, so the two curves stay concentric.
     */
    _fitCorners() {
      if (!this.isOpen) return;
      const panel = this._panel;
      const corners = { bl: null, br: null };
      if (!this._footerWrap.hidden && !this.minimized && panel.offsetWidth) {
        const box = panel.getBoundingClientRect();
        const scale = box.width / panel.offsetWidth || 1;
        const fcs = getComputedStyle(this._footerWrap);
        const pad = {
          left: parseFloat(fcs.paddingLeft) || 0,
          right: parseFloat(fcs.paddingRight) || 0,
          bottom: parseFloat(fcs.paddingBottom) || 0,
        };
        const near = (a, b) => Math.abs(a - b) <= 2;
        const buttons = this._footerSlot.assignedElements({ flatten: true })
          .flatMap((node) => (node.localName === 'kakao-button' ? [node] : [...node.querySelectorAll('kakao-button')]));
        buttons.forEach((btn) => {
          if (btn.getAttribute('variant') === 'ghost') return;
          const face = btn.querySelector('.kakao-button-inner') || btn;
          const r = face.getBoundingClientRect();
          if (!r.width) return;
          if (!near((box.bottom - r.bottom) / scale, pad.bottom)) return;
          const fs = getComputedStyle(face);
          // The radius as drawn: CSS caps a corner at half the shorter side, so a
          // pill (999px) curves at half its height.
          const half = Math.min(face.offsetWidth, face.offsetHeight) / 2;
          const radiusOf = (v) => Math.min(half, v.trim().endsWith('%')
            ? (half * 2 * parseFloat(v)) / 100
            : parseFloat(v) || 0);
          if (near((box.right - r.right) / scale, pad.right)) {
            const rr = radiusOf(fs.borderBottomRightRadius);
            corners.br = `${rr + pad.right}px ${rr + pad.bottom}px`;
          }
          if (near((r.left - box.left) / scale, pad.left)) {
            const rl = radiusOf(fs.borderBottomLeftRadius);
            corners.bl = `${rl + pad.left}px ${rl + pad.bottom}px`;
          }
        });
      }
      Object.entries(corners).forEach(([corner, radius]) => {
        if (radius == null) panel.style.removeProperty(`--_corner-${corner}`);
        else panel.style.setProperty(`--_corner-${corner}`, radius);
      });
      this._fitResizer();
    }

    /**
     * Size and position the outer resizer arc so its curve is concentric with
     * the panel's actual bottom-end corner radius at a uniform 5px gap.
     */
    _fitResizer() {
      if (!this.hasAttribute('resizable') || !this._resizer) return;
      const cs = getComputedStyle(this._panel);
      const rtl = cs.direction === 'rtl';
      const raw = rtl ? cs.borderBottomLeftRadius : cs.borderBottomRightRadius;
      const R = Math.max(4, parseFloat(raw) || 14);
      const stroke = 2.5;
      const gap = 5;
      const r = R + gap + stroke / 2;
      const size = Math.ceil(r + stroke);
      const offset = R - size;
      const a1 = (10 * Math.PI) / 180;
      const a2 = (80 * Math.PI) / 180;
      const f = (n) => n.toFixed(2);
      const d = `M${f(r * Math.cos(a1))} ${f(r * Math.sin(a1))}A${f(r)} ${f(r)} 0 0 1 ${f(r * Math.cos(a2))} ${f(r * Math.sin(a2))}`;

      this._resizer.style.width = `${size}px`;
      this._resizer.style.height = `${size}px`;
      this._resizer.style.insetInlineEnd = `${offset}px`;
      this._resizer.style.bottom = `${offset}px`;
      const svgEl = this._resizer.querySelector('svg');
      const pathEl = svgEl && svgEl.querySelector('path');
      if (svgEl) svgEl.setAttribute('viewBox', `0 0 ${size} ${size}`);
      if (pathEl) pathEl.setAttribute('d', d);
    }

    _syncControls() {
      this._closeBtn.hidden = this.hasAttribute('no-close-button');
      this._closeBtn.setAttribute('aria-label', this.getAttribute('close-label') || 'Close');
      this._closeBtn.title = this.getAttribute('close-label') || 'Close';

      const handleLabel = this.getAttribute('handle-label') || 'Move window';
      this._handleBtn.setAttribute('aria-label', handleLabel);
      this._handleBtn.title = `${handleLabel} (drag or use arrow keys)`;

      const canMin = this.hasAttribute('minimizable');
      this._minBtn.hidden = !canMin;
      const isMin = this.minimized;
      const minLabel = isMin ? 'Restore' : (this.getAttribute('minimize-label') || 'Minimize');
      this._minBtn.setAttribute('aria-label', minLabel);
      this._minBtn.title = minLabel;
      this._minBtn.setAttribute('aria-expanded', String(!isMin));
      this._minBtn.innerHTML = isMin
        ? '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="4.5" width="9" height="7" rx="1.5"/></svg>'
        : '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3.5 11h9"/></svg>';

      this._resizer.hidden = !this.hasAttribute('resizable');
    }

    // ----------------------------------------------------- drag & resize

    _startDrag(e) {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      // Don't start dragging when pressing interactive controls inside the header.
      const path = e.composedPath();
      if (path.some((n) => n instanceof Element && n !== this._handleBtn && n.matches('button, a, input, select, textarea, kakao-button'))) {
        return;
      }
      e.preventDefault();
      this._bringToFront();
      const target = e.currentTarget;
      if (target.setPointerCapture) {
        try { target.setPointerCapture(e.pointerId); } catch (_) {}
      }
      this._panel.setAttribute('data-dragging', '');
      const startX = e.clientX;
      const startY = e.clientY;
      const origX = this._x;
      const origY = this._y;

      const onMove = (ev) => {
        this._applyPosition(origX + (ev.clientX - startX), origY + (ev.clientY - startY), false);
      };
      const onEnd = () => {
        this._panel.removeAttribute('data-dragging');
        target.removeEventListener('pointermove', onMove);
        target.removeEventListener('pointerup', onEnd);
        target.removeEventListener('pointercancel', onEnd);
        this._writeSaved();
        this._emit('window-move', { x: Math.round(this._x), y: Math.round(this._y), source: 'drag' });
      };
      target.addEventListener('pointermove', onMove);
      target.addEventListener('pointerup', onEnd);
      target.addEventListener('pointercancel', onEnd);
    }

    _onHandleKey(e) {
      const step = e.shiftKey ? 48 : 16;
      if (e.key === 'ArrowLeft') { e.preventDefault(); this._applyPosition(this._x - step, this._y, true); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); this._applyPosition(this._x + step, this._y, true); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); this._applyPosition(this._x, this._y - step, true); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); this._applyPosition(this._x, this._y + step, true); }
      else if (e.key === 'Home') { e.preventDefault(); this.resetPosition(); return; }
      else return;
      this._emit('window-move', { x: Math.round(this._x), y: Math.round(this._y), source: 'keyboard' });
    }

    _startResize(e) {
      if (!this.hasAttribute('resizable') || (e.button !== 0 && e.pointerType === 'mouse')) return;
      e.preventDefault();
      e.stopPropagation();
      this._bringToFront();
      const target = this._resizer;
      if (target.setPointerCapture) {
        try { target.setPointerCapture(e.pointerId); } catch (_) {}
      }
      this._panel.setAttribute('data-resizing', '');
      const rect = this._panel.getBoundingClientRect();
      const startX = e.clientX;
      const startY = e.clientY;
      const startW = rect.width;
      const startH = rect.height;
      const cs = getComputedStyle(this);
      const minW = parseFloat(cs.getPropertyValue('--_min-width')) || 280;
      const minH = parseFloat(cs.getPropertyValue('--_min-height')) || 180;
      const rtl = cs.direction === 'rtl';

      const onMove = (ev) => {
        const { vw, vh, margin } = this._bounds();
        const dx = rtl ? (startX - ev.clientX) : (ev.clientX - startX);
        const dy = ev.clientY - startY;
        const maxW = Math.max(minW, vw - this._x - margin);
        const maxH = Math.max(minH, vh - this._y - margin);
        const nextW = clamp(startW + dx, minW, maxW);
        const nextH = clamp(startH + dy, minH, maxH);
        this._panel.style.width = `${Math.round(nextW)}px`;
        this._panel.style.height = `${Math.round(nextH)}px`;
      };
      const onEnd = () => {
        this._panel.removeAttribute('data-resizing');
        target.removeEventListener('pointermove', onMove);
        target.removeEventListener('pointerup', onEnd);
        target.removeEventListener('pointercancel', onEnd);
        this._writeSaved();
        const finalRect = this._panel.getBoundingClientRect();
        this._emit('window-resize', { width: Math.round(finalRect.width), height: Math.round(finalRect.height) });
      };
      target.addEventListener('pointermove', onMove);
      target.addEventListener('pointerup', onEnd);
      target.addEventListener('pointercancel', onEnd);
    }
  }

  /** The first frame (see FIRST_FRAME), for tools/export-first-frames.js. */
  KakaoFloatingWindow.firstFrame = () => FIRST_FRAME.trim();

  if (window.KakaoComponents && typeof window.KakaoComponents.register === 'function') {
    window.KakaoComponents.register(TAG_NAME, ['window-open', 'window-close', 'window-move', 'window-resize']);
  }

  customElements.define(TAG_NAME, KakaoFloatingWindow);
})();
