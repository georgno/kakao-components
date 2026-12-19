/**
 * <kakao-segmented-control>
 * ============================================================================
 * A compact segmented picker for two to five choices on one track: filters,
 * priority or status pickers, view switchers, and (with `multiple`) formatting
 * toggles. Accepts options via `list-data` JSON or direct `<button>` children
 * (with inline `<svg>` icons and no-JS fallback). Form-associated: submits
 * under `name`. Vanilla JS, Shadow DOM, no deps.
 *
 * ----------------------------------------------------------------------------
 * CATALOG
 * ----------------------------------------------------------------------------
 *  for        A compact segmented picker for 2-5 choices (or toggles with multiple), with optional icons.
 *  not for    Many options: kakao-select; switching content panels: kakao-tabs; long labels with hints: kakao-radio-group.
 *
 * ----------------------------------------------------------------------------
 * FILES
 * ----------------------------------------------------------------------------
 *  script     segmented-control.js
 *  css        none
 *  requires   none
 *  enhanced   none
 *
 * ----------------------------------------------------------------------------
 * USAGE
 * ----------------------------------------------------------------------------
 *   <script src="segmented-control.js" defer><\/script>
 *
 *   <kakao-segmented-control label="View" name="view" value="board"
 *     list-data='[{"value":"list","label":"List"},{"value":"board","label":"Board"},{"value":"grid","label":"Grid"}]'>
 *   </kakao-segmented-control>
 *
 *   With inline SVG icons and per-icon tones (direct <button> children):
 *   <kakao-segmented-control label="Priority" size="sm" value="medium">
 *     <button value="low" data-tone="neutral"><svg viewBox="0 0 16 16" aria-hidden="true">…</svg> Low</button>
 *     <button value="medium" data-tone="warning"><svg viewBox="0 0 16 16" aria-hidden="true">…</svg> Medium</button>
 *     <button value="high" data-tone="danger"><svg viewBox="0 0 16 16" aria-hidden="true">…</svg> High</button>
 *   </kakao-segmented-control>
 *
 * ----------------------------------------------------------------------------
 * ATTRIBUTES (all observed)
 * ----------------------------------------------------------------------------
 *  list-data    JSON array of options (never "data"): strings or
 *               { value, label?, tone?, ariaLabel?, disabled? }.
 *               When omitted, direct child <button> elements supply the
 *               options (value, disabled, data-tone, aria-label, text, and
 *               any inline <svg> / <img> icon).
 *  label        Visible label above the track. With required, a red asterisk
 *               follows it (aria-hidden, part "required", colour
 *               --kakao-required-color).
 *  hint         Helper text under the track (hidden while there is an error).
 *  error        Error text: danger border and message, and validation message.
 *  invalid      Set by the component (read only) while it shows the browser's
 *               message after a failed check (form submit, checkValidity(),
 *               error summary). Gone once valid or reset; error wins.
 *  value        Selected value (or comma-separated values with `multiple`).
 *               Reflected when the user picks.
 *  name         Form field name (form-associated).
 *  size         sm · md (default) · lg. Track heights match sibling fields
 *               (36px, 44px, 52px).
 *  multiple     Allow toggling several segments independently (role="group"
 *               with aria-pressed instead of a single-choice radiogroup).
 *  full-width   Stretch the track to 100% width with equal-width segments.
 *  disabled     Disables every segment.
 *  required     With a form: blocks submitting when nothing is selected.
 *  aria-label   Accessible name when there is no visible label.
 *
 * ----------------------------------------------------------------------------
 * SLOTS
 * ----------------------------------------------------------------------------
 *  (default)    Optional <button value="…"> elements that define the options
 *               (including inline <svg> icons) when `list-data` is not used.
 *
 * ----------------------------------------------------------------------------
 * PROPERTIES
 * ----------------------------------------------------------------------------
 *  value · values · disabled  Current selection (string; array of strings)
 *                             and disabled state.
 *  validity · validationMessage · form  As on native fields.
 *
 * ----------------------------------------------------------------------------
 * METHODS
 * ----------------------------------------------------------------------------
 *  getData()            Deep copy of the current option records.
 *  setData(options)     Replace the options (same shape as list-data).
 *  focus()              Focus the selected segment (or the first enabled one).
 *  checkValidity() · reportValidity()  Constraint validation, as on native
 *                       fields.
 *
 * ----------------------------------------------------------------------------
 * EVENTS (bubble, composed; segment-change also emitted as a trigger)
 * ----------------------------------------------------------------------------
 *  input · change       Native events when the user picks or toggles.
 *  segment-change       { value, label, values, previous }
 *
 * ----------------------------------------------------------------------------
 * TRIGGERS
 * ----------------------------------------------------------------------------
 * Through KakaoComponents (shared/component-api.js):
 *  segment-change       The same detail as the event.
 *
 * Server-rendered: paste segmented-control.frame.html (generated by
 * node tools/export-first-frames.js) inside the element: a declarative shadow
 * root, painted before the script runs and adopted on upgrade.
 *
 * force: a boolean attribute read only by the style checker
 * (tools/style-check.js). It marks this placement as a deliberate exception
 * to the style rules and has no effect in the browser.
 * ============================================================================
 */
(function () {
  'use strict';

  const TAG_NAME = 'kakao-segmented-control';
  if (customElements.get(TAG_NAME)) return;

  const TONES = new Set(['neutral', 'primary', 'success', 'warning', 'danger', 'ink']);

  /* The first frame: the initial shadow markup, the one render source for the
     browser (TEMPLATE) and the server (tools/export-first-frames.js writes it to
     segmented-control.frame.html, pasted into the element as a declarative shadow root). */
  const FIRST_FRAME = `
    <style>
      :host {
        /* @kakao-settings:start prefix=--kakao-segmented-control- (written by construction.html, edit there) */
        --_track-bg: var(--kakao-segmented-control-track-bg, var(--kakao-color-subtle, #f0f0f1));
        --_active-bg: var(--kakao-segmented-control-active-bg, var(--kakao-color-raised, #ffffff));
        --_active-shadow: var(--kakao-segmented-control-active-shadow, 0 1px 4px rgb(0 0 0 / .08));
        --_hover-bg: var(--kakao-segmented-control-hover-bg, color-mix(in srgb, var(--kakao-color-ink, #18181b) 5%, transparent));
        --_text: var(--kakao-segmented-control-text, var(--kakao-color-text, #18181b));
        --_inactive-text: var(--kakao-segmented-control-inactive-text, var(--kakao-color-text-soft, #3f3f46));
        --_muted: var(--kakao-segmented-control-muted, var(--kakao-color-muted, #62626c));
        --_focus: var(--kakao-segmented-control-focus, var(--kakao-color-focus, #2563eb));
        --_danger: var(--kakao-segmented-control-danger, var(--kakao-color-danger, #dc2626));
        --_font: var(--kakao-segmented-control-font, 0.9rem/1.4 var(--kakao-font-family, system-ui, -apple-system, sans-serif));
        --_label-weight: var(--kakao-segmented-control-label-weight, 600);
        --_label-gap: var(--kakao-segmented-control-label-gap, 6px);
        --_height: var(--kakao-segmented-control-height, 44px);
        --_sm-height: var(--kakao-segmented-control-sm-height, 36px);
        --_lg-height: var(--kakao-segmented-control-lg-height, 52px);
        --_padding: var(--kakao-segmented-control-padding, 4px);
        --_gap: var(--kakao-segmented-control-gap, 2px);
        --_item-padding-x: var(--kakao-segmented-control-item-padding-x, 0.75rem);
        --_sm-item-padding-x: var(--kakao-segmented-control-sm-item-padding-x, 0.6rem);
        --_lg-item-padding-x: var(--kakao-segmented-control-lg-item-padding-x, 1rem);
        --_radius: var(--kakao-segmented-control-radius, var(--kakao-radius-lg, 14px));
        --_item-radius: var(--kakao-segmented-control-item-radius, var(--kakao-radius-md, 10px));
        --_sm-radius: var(--kakao-segmented-control-sm-radius, var(--kakao-radius-md, 10px));
        --_sm-item-radius: var(--kakao-segmented-control-sm-item-radius, var(--kakao-radius-sm, 6px));
        --_focus-width: var(--kakao-segmented-control-focus-width, 2px);
        --_focus-offset: var(--kakao-segmented-control-focus-offset, 2px);
        --_disabled-opacity: var(--kakao-segmented-control-disabled-opacity, 0.5);
        --_duration: var(--kakao-segmented-control-duration, 220ms);
        --_ease: var(--kakao-segmented-control-ease, var(--kakao-ease-standard, cubic-bezier(.2, 0, 0, 1)));
        /* @kakao-settings:end */
        display: inline-flex;
        flex-direction: column;
        align-items: flex-start;
        max-width: 100%;
        font: var(--_font);
        color: var(--_text);
      }
      :host([hidden]) { display: none; }
      :host([full-width]) { display: flex; width: 100%; align-items: stretch; }
      :host([size="sm"]) {
        --_height: var(--_sm-height);
        --_item-padding-x: var(--_sm-item-padding-x);
        --_radius: var(--_sm-radius);
        --_item-radius: var(--_sm-item-radius);
        font-size: 0.8125rem;
      }
      :host([size="lg"]) {
        --_height: var(--_lg-height);
        --_item-padding-x: var(--_lg-item-padding-x);
        font-size: 1rem;
      }
      :host([disabled]) { opacity: var(--_disabled-opacity); }

      .source { display: none; }

      .label {
        display: block;
        margin: 0 0 var(--_label-gap);
        font-size: 0.82rem;
        font-weight: var(--_label-weight);
        line-height: 1.4;
        color: var(--_text);
      }
      .label:empty { display: none; }
      :host(:not(:defined)[label]) .label:empty { display: block; }
      :host(:not(:defined)[label]) .label:empty::before { content: "\\a0"; }

      .required {
        margin-inline-start: 0.2em;
        color: var(--kakao-required-color, var(--kakao-color-danger, #dc2626));
        font-weight: inherit;
      }

      .track {
        position: relative;
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        gap: var(--_gap);
        max-width: 100%;
        height: var(--_height);
        padding: var(--_padding);
        border-radius: var(--_radius);
        background: var(--_track-bg);
        overflow-x: auto;
        scrollbar-width: none;
        isolation: isolate;
      }
      .track::-webkit-scrollbar { display: none; }
      :host([full-width]) .track { display: flex; width: 100%; }
      :host([error]) .track,
      :host([invalid]) .track {
        box-shadow: inset 0 0 0 1px var(--_danger);
      }

      /* Sliding active pill (single-select mode) */
      .indicator {
        position: absolute;
        top: var(--_padding);
        bottom: var(--_padding);
        left: 0;
        border-radius: var(--_item-radius);
        background: var(--_active-bg);
        box-shadow: var(--_active-shadow);
        pointer-events: none;
        z-index: 0;
        opacity: 0;
        transform: translateX(0);
        width: 0;
      }
      .track[data-ready] .indicator {
        transition:
          transform var(--_duration) var(--_ease),
          width var(--_duration) var(--_ease),
          opacity 120ms ease;
      }
      .indicator[data-on] { opacity: 1; }
      :host([multiple]) .indicator { display: none; }

      .segment {
        position: relative;
        z-index: 1;
        box-sizing: border-box;
        flex: 0 0 auto;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.375rem;
        height: 100%;
        padding: 0 var(--_item-padding-x);
        margin: 0;
        border: 0;
        border-radius: var(--_item-radius);
        background: transparent;
        color: var(--_inactive-text);
        font: inherit;
        font-weight: 450;
        letter-spacing: -0.01em;
        white-space: nowrap;
        cursor: pointer;
        user-select: none;
        -webkit-tap-highlight-color: transparent;
        transition: color 150ms ease, background-color 150ms ease;
      }
      :host([full-width]) .segment { flex: 1 1 0; min-width: 0; }
      .segment[data-icon-only] {
        min-width: calc(var(--_height) - 2 * var(--_padding));
        padding: 0;
      }
      .segment:hover:not(:disabled):not([data-selected]) {
        background: var(--_hover-bg);
        color: var(--_text);
      }
      .segment[data-selected] {
        color: var(--_text);
        font-weight: 600;
      }
      /* In multiple mode (or before the indicator measures), paint the pill on the button itself. */
      :host([multiple]) .segment[data-selected],
      .track:not([data-indicator]) .segment[data-selected] {
        background: var(--_active-bg);
        box-shadow: var(--_active-shadow);
      }
      .segment:focus-visible {
        outline: var(--_focus-width) solid var(--_focus);
        outline-offset: var(--_focus-offset);
        z-index: 2;
      }
      .segment:disabled {
        opacity: var(--_disabled-opacity);
        cursor: not-allowed;
      }

      /* Reserve bold width so toggling never shifts neighboring segments. */
      .text {
        display: inline-flex;
        flex-direction: column;
        align-items: center;
      }
      .text[data-text]::after {
        content: attr(data-text);
        height: 0;
        overflow: hidden;
        visibility: hidden;
        font-weight: 600;
        user-select: none;
        pointer-events: none;
      }

      .icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        font-size: 0.95em;
      }
      .icon > svg,
      .icon > img {
        width: 1em;
        height: 1em;
        display: block;
      }
      /* Per-option semantic icon tint while keeping label text at full ink contrast. */
      .segment[data-tone="neutral"] .icon { color: var(--kakao-color-muted, #62626c); }
      .segment[data-tone="primary"] .icon { color: var(--kakao-color-primary, #4f46e5); }
      .segment[data-tone="success"] .icon { color: var(--kakao-color-success, #15803d); }
      .segment[data-tone="warning"] .icon { color: var(--kakao-color-warning, #b45309); }
      .segment[data-tone="danger"] .icon { color: var(--kakao-color-danger, #dc2626); }
      .segment[data-tone="ink"] .icon { color: var(--kakao-color-ink, #18181b); }

      .hint, .error {
        margin: 6px 0 0;
        font-family: var(--kakao-font-secondary, inherit);
        font-size: 0.78rem;
        color: var(--_muted);
      }
      .hint:empty, .error:empty { display: none; }
      :host(:not(:defined)[hint]:not([error])) .hint:empty,
      :host(:not(:defined)[error]) .error:empty { display: block; }
      :host(:not(:defined)[hint]:not([error])) .hint:empty::before,
      :host(:not(:defined)[error]) .error:empty::before { content: "\\a0"; }
      .error { color: var(--_danger); }
      :host([error]) .hint, :host([invalid]) .hint { display: none; }

      @media (prefers-reduced-motion: reduce) {
        .track[data-ready] .indicator,
        .segment { transition: none; }
      }
      @media (forced-colors: active) {
        .track { border: 1px solid CanvasText; }
        .indicator { background: Highlight; box-shadow: none; }
        .segment[data-selected] { color: HighlightText; }
        :host([multiple]) .segment[data-selected],
        .track:not([data-indicator]) .segment[data-selected] {
          background: Highlight;
          color: HighlightText;
          box-shadow: none;
        }
      }
    </style>
    <div class="source" hidden><slot></slot></div>
    <span class="label" part="label"></span>
    <div class="track" part="track"><span class="indicator" part="indicator" aria-hidden="true"></span></div>
    <p class="hint" part="hint"></p>
    <p class="error" part="error" role="alert"></p>
  `;
  const TEMPLATE = document.createElement('template');
  TEMPLATE.innerHTML = FIRST_FRAME;

  let seq = 0;

  function parseList(raw) {
    if (!raw) return [];
    return String(raw).split(',').map((s) => s.trim()).filter(Boolean);
  }

  class KakaoSegmentedControl extends HTMLElement {
    static get formAssociated() {
      return true;
    }

    static get observedAttributes() {
      return ['list-data', 'label', 'hint', 'error', 'value', 'name', 'size',
        'multiple', 'full-width', 'disabled', 'required', 'aria-label'];
    }

    constructor() {
      super();
      let shadow = this.shadowRoot;
      const adopted = !!shadow && !!shadow.querySelector('.track');
      if (!adopted) {
        shadow = shadow || this.attachShadow({ mode: 'open' });
        shadow.replaceChildren(TEMPLATE.content.cloneNode(true));
      }
      this._labelEl = shadow.querySelector('.label');
      this._trackEl = shadow.querySelector('.track');
      this._indicatorEl = shadow.querySelector('.indicator');
      this._hintEl = shadow.querySelector('.hint');
      this._errorEl = shadow.querySelector('.error');
      this._slotEl = shadow.querySelector('slot');
      this._internals = typeof this.attachInternals === 'function' ? this.attachInternals() : null;

      this._base = `${TAG_NAME}-${++seq}`;
      this._labelEl.id = `${this._base}-label`;
      this._hintEl.id = `${this._base}-hint`;
      this._errorEl.id = `${this._base}-error`;

      this._items = [];
      this._buttons = [];
      this._selected = [];
      this._showInvalid = false;
      this._connected = false;
      this._reflecting = false;
      this._explicitData = null;

      this.addEventListener('invalid', () => { this._showInvalid = true; this._syncShown(); });
      this._trackEl.addEventListener('click', (e) => this._onClick(e));
      this._trackEl.addEventListener('keydown', (e) => this._onKeydown(e));

      if (this._slotEl) {
        this._slotEl.addEventListener('slotchange', () => {
          if (!this._connected || this._explicitData !== null || this.hasAttribute('list-data')) return;
          this._readItems();
          this._render();
          this._sync();
        });
      }

      this._resizeObserver = typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => this._placeIndicator(false))
        : null;
      this._childObserver = typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => {
          if (!this._connected || this._explicitData !== null || this.hasAttribute('list-data')) return;
          this._readItems();
          this._render();
          this._sync();
        })
        : null;
    }

    connectedCallback() {
      this._connected = true;
      if (this._defaultSet !== true) {
        this._defaultSet = true;
        this._defaultValue = this.getAttribute('value');
      }
      this._readItems();
      this._readValueFromAttr();
      this._render();
      this._sync();
      if (this._resizeObserver) this._resizeObserver.observe(this._trackEl);
      if (this._childObserver) {
        this._childObserver.observe(this, { childList: true, subtree: true, attributes: true, characterData: true });
      }
      requestAnimationFrame(() => {
        if (!this._connected) return;
        this._placeIndicator(false);
        this._trackEl.setAttribute('data-ready', '');
      });
    }

    disconnectedCallback() {
      this._connected = false;
      if (this._resizeObserver) this._resizeObserver.disconnect();
      if (this._childObserver) this._childObserver.disconnect();
    }

    attributeChangedCallback(name, oldValue, newValue) {
      if (oldValue === newValue || !this._connected) return;
      if (name === 'list-data') {
        this._explicitData = null;
        this._readItems();
        this._readValueFromAttr();
        this._render();
        this._sync();
        return;
      }
      if (name === 'value') {
        if (this._reflecting) return;
        this._readValueFromAttr();
        this._syncSelection();
        this._syncForm();
        this._syncShown();
        this._placeIndicator(true);
        return;
      }
      if (name === 'multiple') {
        this._readValueFromAttr();
        this._render();
        this._sync();
        return;
      }
      this._sync();
    }

    /* ------------------------------ API ------------------------------- */

    get multiple() { return this.hasAttribute('multiple'); }
    set multiple(v) { this.toggleAttribute('multiple', Boolean(v)); }

    get disabled() { return this.hasAttribute('disabled'); }
    set disabled(v) { this.toggleAttribute('disabled', Boolean(v)); }

    get value() {
      if (this.multiple) return this._selected.join(',');
      return this._selected[0] || '';
    }
    set value(v) {
      const str = v == null ? '' : String(v);
      this._setSelected(this.multiple ? parseList(str) : (str ? [str] : []), false);
    }

    get values() {
      return this._selected.slice();
    }
    set values(list) {
      const arr = Array.isArray(list) ? list.map(String).filter(Boolean) : parseList(list);
      this._setSelected(this.multiple ? arr : arr.slice(0, 1), false);
    }

    get form() { return this._internals ? this._internals.form : null; }
    get validity() { return this._internals ? this._internals.validity : { valid: true }; }
    get validationMessage() { return this._internals ? this._internals.validationMessage : ''; }

    checkValidity() {
      this._syncForm();
      if (!this._internals) return true;
      const ok = this._internals.checkValidity();
      if (!ok) { this._showInvalid = true; this._syncShown(); }
      return ok;
    }

    reportValidity() {
      this._syncForm();
      if (!this._internals) return true;
      const ok = this._internals.reportValidity();
      if (!ok) { this._showInvalid = true; this._syncShown(); }
      return ok;
    }

    formResetCallback() {
      this._showInvalid = false;
      const def = this._defaultValue;
      this._setSelected(def ? (this.multiple ? parseList(def) : [def]) : [], false);
    }

    formDisabledCallback(disabled) {
      this.toggleAttribute('disabled', Boolean(disabled));
    }

    getData() {
      return this._items.map(({ value, label, tone, ariaLabel, disabled }) => ({
        value,
        label,
        ...(tone ? { tone } : {}),
        ...(ariaLabel ? { ariaLabel } : {}),
        disabled: Boolean(disabled),
      }));
    }

    setData(options) {
      this._explicitData = Array.isArray(options) ? options : [];
      this._readItems();
      this._render();
      this._sync();
    }

    focus() {
      const target = this._buttons.find((b) => !b.disabled && b.hasAttribute('data-selected'))
        || this._buttons.find((b) => !b.disabled);
      if (target) target.focus();
    }

    /* ---------------------------- Parsing ----------------------------- */

    _normalize(entry, idx) {
      if (typeof entry === 'string' || typeof entry === 'number') {
        const s = String(entry);
        return { value: s, label: s, iconNode: null, tone: '', ariaLabel: '', disabled: false };
      }
      const obj = entry && typeof entry === 'object' ? entry : {};
      const value = obj.value != null ? String(obj.value) : String(idx);
      const label = obj.label != null ? String(obj.label) : (obj.ariaLabel ? '' : value);
      const tone = TONES.has(obj.tone) ? obj.tone : '';
      return {
        value,
        label,
        iconNode: null,
        tone,
        ariaLabel: obj.ariaLabel ? String(obj.ariaLabel) : '',
        disabled: Boolean(obj.disabled),
      };
    }

    _readItems() {
      if (this._explicitData !== null) {
        this._items = this._explicitData.map((e, i) => this._normalize(e, i));
        return;
      }
      const raw = this.getAttribute('list-data');
      if (raw != null && raw.trim() !== '') {
        try {
          const parsed = JSON.parse(raw);
          this._items = Array.isArray(parsed) ? parsed.map((e, i) => this._normalize(e, i)) : [];
        } catch (_) {
          this._items = [];
        }
        return;
      }
      // Progressive enhancement: read direct child <button> elements (with optional inline <svg> / <img>).
      const buttons = Array.from(this.children).filter((el) => el.localName === 'button');
      this._items = buttons.map((btn, idx) => {
        const clone = btn.cloneNode(true);
        const iconNode = clone.querySelector('svg, img');
        if (iconNode) iconNode.remove();
        const label = (clone.textContent || '').replace(/\s+/g, ' ').trim();
        const value = btn.hasAttribute('value') ? btn.getAttribute('value') : (label || String(idx));
        const rawTone = (btn.getAttribute('data-tone') || '').trim();
        const tone = TONES.has(rawTone) ? rawTone : '';
        return {
          value,
          label,
          iconNode,
          tone,
          ariaLabel: btn.getAttribute('aria-label') || '',
          disabled: btn.hasAttribute('disabled'),
        };
      });
    }

    _readValueFromAttr() {
      const attr = this.getAttribute('value');
      if (attr == null || attr === '') {
        this._selected = [];
        return;
      }
      const list = this.multiple ? parseList(attr) : [attr];
      const known = new Set(this._items.map((it) => it.value));
      this._selected = known.size ? list.filter((v) => known.has(v)) : list;
    }

    /* --------------------------- Rendering ---------------------------- */

    _render() {
      const multi = this.multiple;
      this._trackEl.setAttribute('role', multi ? 'group' : 'radiogroup');
      this._buttons.forEach((b) => b.remove());
      this._buttons = [];

      const frag = document.createDocumentFragment();
      this._items.forEach((item) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'segment';
        btn.setAttribute('part', 'segment');
        btn.setAttribute('role', multi ? 'button' : 'radio');
        btn.dataset.value = item.value;
        if (item.tone) btn.setAttribute('data-tone', item.tone);
        if (item.ariaLabel) btn.setAttribute('aria-label', item.ariaLabel);
        if (!item.label) btn.setAttribute('data-icon-only', '');

        if (item.iconNode) {
          const iconWrap = document.createElement('span');
          iconWrap.className = 'icon';
          iconWrap.setAttribute('part', 'icon');
          iconWrap.setAttribute('aria-hidden', 'true');
          iconWrap.append(item.iconNode.cloneNode(true));
          btn.append(iconWrap);
        }
        if (item.label) {
          const text = document.createElement('span');
          text.className = 'text';
          text.dataset.text = item.label;
          text.textContent = item.label;
          btn.append(text);
        }
        frag.append(btn);
        this._buttons.push(btn);
      });
      this._trackEl.append(frag);
    }

    _sync() {
      const label = this.getAttribute('label') || '';
      const req = this.hasAttribute('required');
      this._labelEl.textContent = label;
      if (label && req) {
        const star = document.createElement('span');
        star.className = 'required';
        star.setAttribute('part', 'required');
        star.setAttribute('aria-hidden', 'true');
        star.textContent = '*';
        this._labelEl.append(star);
      }

      if (label) {
        this._trackEl.setAttribute('aria-labelledby', this._labelEl.id);
        this._trackEl.removeAttribute('aria-label');
      } else {
        this._trackEl.removeAttribute('aria-labelledby');
        const aria = this.getAttribute('aria-label');
        if (aria) this._trackEl.setAttribute('aria-label', aria);
        else this._trackEl.removeAttribute('aria-label');
      }

      this._hintEl.textContent = this.getAttribute('hint') || '';
      this._syncSelection();
      this._syncForm();
      this._syncShown();
      this._placeIndicator(false);
    }

    _syncSelection() {
      const multi = this.multiple;
      const allDisabled = this.disabled;
      const selectedSet = new Set(this._selected);
      let firstEnabledIdx = -1;
      let checkedIdx = -1;

      this._buttons.forEach((btn, i) => {
        const item = this._items[i];
        const isDisabled = allDisabled || Boolean(item && item.disabled);
        const isSelected = selectedSet.has(btn.dataset.value);
        btn.disabled = isDisabled;
        btn.toggleAttribute('data-selected', isSelected);
        if (multi) {
          btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
          btn.removeAttribute('aria-checked');
          btn.tabIndex = isDisabled ? -1 : 0;
        } else {
          btn.setAttribute('aria-checked', isSelected ? 'true' : 'false');
          btn.removeAttribute('aria-pressed');
          if (!isDisabled && firstEnabledIdx === -1) firstEnabledIdx = i;
          if (!isDisabled && isSelected) checkedIdx = i;
        }
      });

      if (!multi) {
        const tabIdx = checkedIdx !== -1 ? checkedIdx : firstEnabledIdx;
        this._buttons.forEach((btn, i) => {
          btn.tabIndex = i === tabIdx ? 0 : -1;
        });
      }
    }

    _placeIndicator(animate) {
      if (!this._indicatorEl) return;
      if (this.multiple) {
        this._trackEl.removeAttribute('data-indicator');
        this._indicatorEl.removeAttribute('data-on');
        return;
      }
      const active = this._buttons.find((b) => b.hasAttribute('data-selected'));
      const width = active ? active.offsetWidth : 0;
      if (!active || width <= 0) {
        this._trackEl.removeAttribute('data-indicator');
        this._indicatorEl.removeAttribute('data-on');
        return;
      }
      if (!animate) this._trackEl.removeAttribute('data-ready');
      this._trackEl.setAttribute('data-indicator', '');
      this._indicatorEl.style.width = `${width}px`;
      this._indicatorEl.style.transform = `translateX(${active.offsetLeft}px)`;
      this._indicatorEl.setAttribute('data-on', '');
      if (!animate && this._connected) {
        void this._indicatorEl.offsetWidth;
        this._trackEl.setAttribute('data-ready', '');
      }
    }

    /* ------------------------- Form & Errors -------------------------- */

    _syncForm() {
      if (!this._internals) return;
      const val = this.value;
      if (this.multiple && this._selected.length > 1) {
        const fd = new FormData();
        const name = this.getAttribute('name') || '';
        if (name) this._selected.forEach((v) => fd.append(name, v));
        this._internals.setFormValue(fd);
      } else {
        this._internals.setFormValue(val || null);
      }

      const explicitError = this.getAttribute('error') || '';
      const anchor = this._buttons.find((b) => !b.disabled) || this._trackEl;
      if (explicitError) {
        this._internals.setValidity({ customError: true }, explicitError, anchor);
      } else if (this.hasAttribute('required') && !this._selected.length && !this.disabled) {
        this._internals.setValidity({ valueMissing: true }, 'Please select an option.', anchor);
      } else {
        this._internals.setValidity({});
        this._showInvalid = false;
      }
    }

    _syncShown() {
      const explicitError = this.getAttribute('error') || '';
      const msg = explicitError || (this._showInvalid && this._internals ? this._internals.validationMessage : '');
      this._errorEl.textContent = msg;
      const showInvalid = !explicitError && Boolean(msg);
      this.toggleAttribute('invalid', showInvalid);
      const described = [];
      if (msg) described.push(this._errorEl.id);
      else if (this.getAttribute('hint')) described.push(this._hintEl.id);
      if (described.length) this._trackEl.setAttribute('aria-describedby', described.join(' '));
      else this._trackEl.removeAttribute('aria-describedby');
      if (msg) this._trackEl.setAttribute('aria-invalid', 'true');
      else this._trackEl.removeAttribute('aria-invalid');
    }

    /* -------------------------- Interaction --------------------------- */

    _setSelected(nextList, emit) {
      const prevValue = this.value;
      const prevValues = this._selected.slice();
      const known = new Set(this._items.map((it) => it.value));
      const clean = known.size ? nextList.filter((v) => known.has(v)) : nextList.slice();
      const unique = Array.from(new Set(clean));
      const next = this.multiple ? unique : unique.slice(0, 1);

      const changed = next.length !== prevValues.length || next.some((v, i) => v !== prevValues[i]);
      this._selected = next;

      this._reflecting = true;
      const str = this.value;
      if (str) this.setAttribute('value', str);
      else this.removeAttribute('value');
      this._reflecting = false;

      if (this._connected) {
        this._syncSelection();
        this._syncForm();
        this._syncShown();
        this._placeIndicator(true);
      }

      if (emit && changed) {
        const activeItem = this._items.find((it) => it.value === this._selected[0]);
        const detail = {
          value: this.value,
          label: activeItem ? activeItem.label : '',
          values: this._selected.slice(),
          previous: prevValue,
        };
        this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
        this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
        this.dispatchEvent(new CustomEvent('segment-change', { detail, bubbles: true, composed: true }));
        if (typeof KakaoComponents !== 'undefined') KakaoComponents.emit(this, 'segment-change', detail);
      }
    }

    _pick(val) {
      if (this.disabled) return;
      const item = this._items.find((it) => it.value === val);
      if (!item || item.disabled) return;
      if (this.multiple) {
        const next = this._selected.includes(val)
          ? this._selected.filter((v) => v !== val)
          : [...this._selected, val];
        this._setSelected(next, true);
      } else {
        this._setSelected([val], true);
      }
    }

    _onClick(e) {
      const btn = e.target && e.target.closest ? e.target.closest('button.segment') : null;
      if (!btn || btn.disabled) return;
      this._pick(btn.dataset.value);
    }

    _onKeydown(e) {
      if (this.multiple || this.disabled) return;
      const enabled = this._buttons.filter((b) => !b.disabled);
      if (!enabled.length) return;
      const cur = enabled.indexOf(e.target);
      if (cur === -1) return;
      const rtl = getComputedStyle(this).direction === 'rtl';
      let nextIdx = -1;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        const step = e.key === 'ArrowRight' && rtl ? -1 : 1;
        nextIdx = (cur + step + enabled.length) % enabled.length;
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        const step = e.key === 'ArrowLeft' && rtl ? 1 : -1;
        nextIdx = (cur + step + enabled.length) % enabled.length;
      } else if (e.key === 'Home') {
        nextIdx = 0;
      } else if (e.key === 'End') {
        nextIdx = enabled.length - 1;
      }
      if (nextIdx === -1) return;
      e.preventDefault();
      const target = enabled[nextIdx];
      target.focus();
      this._pick(target.dataset.value);
    }
  }

  /** The first frame (see FIRST_FRAME), for tools/export-first-frames.js. */
  KakaoSegmentedControl.firstFrame = () => FIRST_FRAME.trim();

  customElements.define(TAG_NAME, KakaoSegmentedControl);
  window.KakaoSegmentedControl = KakaoSegmentedControl;

  if (typeof KakaoComponents !== 'undefined') {
    KakaoComponents.register(TAG_NAME, { triggers: ['segment-change'], reactions: {} });
  }
})();
