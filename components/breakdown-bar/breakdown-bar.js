/**
 * <kakao-breakdown-bar>
 * ============================================================================
 * A proportional multi-part bar: storage by type, issues by status or priority,
 * language share. Draws coloured slices side by side in one track with a
 * legend below. Hovering a slice or its legend entry highlights it and previews
 * its value; with `interactive`, slices and legend entries become buttons that
 * select and fire `segment-select`. Vanilla JS, Shadow DOM, no deps.
 *
 * ----------------------------------------------------------------------------
 * CATALOG
 * ----------------------------------------------------------------------------
 *  for        Proportional multi-part breakdown in one bar (storage by type, issues by status), with hover and click.
 *  not for    A single value in a range: kakao-meter; task progress: kakao-progress.
 *
 * ----------------------------------------------------------------------------
 * FILES
 * ----------------------------------------------------------------------------
 *  script     breakdown-bar.js
 *  css        none
 *  requires   none
 *  enhanced   none
 *
 * ----------------------------------------------------------------------------
 * USAGE
 * ----------------------------------------------------------------------------
 *   <script src="breakdown-bar.js"><\/script>
 *
 *   <kakao-breakdown-bar label="Storage" max="100" show-value value-text="72 of 100 GB"
 *     list-data='[
 *       {"id":"photos","label":"Photos","value":34,"tone":"primary","valueText":"34 GB"},
 *       {"id":"apps","label":"Apps","value":24,"tone":"success","valueText":"24 GB"},
 *       {"id":"mail","label":"Mail","value":14,"tone":"warning","valueText":"14 GB"}
 *     ]'></kakao-breakdown-bar>
 *
 *   <kakao-breakdown-bar label="Issues by status" interactive show-value
 *     list-data='[
 *       {"id":"open","label":"Open","value":4,"tone":"ink"},
 *       {"id":"in-progress","label":"In progress","value":2,"tone":"primary"},
 *       {"id":"closed","label":"Closed","value":2,"tone":"success"}
 *     ]'></kakao-breakdown-bar>
 *
 * ----------------------------------------------------------------------------
 * ATTRIBUTES (all observed)
 * ----------------------------------------------------------------------------
 *  list-data    JSON array of segments (never "data"):
 *               [{ "id"?: "open", "label": "Open", "value": 4, "tone"?: "ink",
 *                  "color"?: "#...", "valueText"?: "4 open" }, …].
 *               tone: neutral (default) · primary · success · warning · danger · ink.
 *               color overrides tone for custom category colours.
 *  max          Optional total capacity. When greater than the sum of segment
 *               values, the remainder stays visible as empty track.
 *  label        Text above the bar; also the accessible name unless the page
 *               set aria-label. Without a visible label, give it aria-label.
 *  aria-label   Accessible name when there is no visible label.
 *  show-value   Shows the total (or value-text) at the end of the label row,
 *               and previews the hovered segment while hovering.
 *  value-text   Custom text for the total readout (replaces the computed sum).
 *  format       value (default) · percent · both: how segment values appear in
 *               the legend and hover preview when an item has no valueText.
 *  size         sm · md (default) · lg: bar height and label text size.
 *  interactive  Makes slices and legend items clickable buttons, toggles
 *               `selected`, and fires `segment-select`.
 *  selected     Id of the currently selected segment (reflected on click in
 *               interactive mode).
 *  no-legend    Hides the legend row below the bar.
 *  hidden       Hides the component.
 *
 * ----------------------------------------------------------------------------
 * PROPERTIES
 * ----------------------------------------------------------------------------
 *  items       Get / set the segment array (same shape as list-data; wins over
 *              list-data until list-data changes).
 *  selected    Get / set the selected segment id (string, or null when none).
 *  max         Get / set the max attribute (number, or null when unset).
 *  total       Sum of all non-negative segment values (read-only).
 *
 * ----------------------------------------------------------------------------
 * METHODS
 * ----------------------------------------------------------------------------
 *  clearSelection()  Clears the selected segment.
 *
 * ----------------------------------------------------------------------------
 * EVENTS (bubble, composed)
 * ----------------------------------------------------------------------------
 *  segment-select  { id, index, item, selected, percentage }
 *                  Fired when a slice or legend item is activated in
 *                  interactive mode. Cancelable: preventDefault() keeps the
 *                  previous selection. Also emitted as a KakaoComponents
 *                  trigger ("segment-select").
 *  segment-hover   { id, index, item, percentage }
 *                  Fired when hovering or focusing a slice or legend item;
 *                  { id: null, index: -1, item: null, percentage: 0 } on leave.
 *
 * ----------------------------------------------------------------------------
 * TRIGGERS
 * ----------------------------------------------------------------------------
 * Through KakaoComponents (shared/component-api.js):
 *  segment-select  { id, index, item, selected, percentage }  The same as the event.
 *
 * ----------------------------------------------------------------------------
 * MOTION
 * ----------------------------------------------------------------------------
 *  Slice widths transition over --kakao-breakdown-bar-duration with standard
 *  easing; dimming transitions over a shorter ease. prefers-reduced-motion
 *  removes all transitions.
 *
 * ----------------------------------------------------------------------------
 * ACCESSIBILITY
 * ----------------------------------------------------------------------------
 *  The bar wraps its segments in a named group (role="group"); read-only
 *  segments expose their label and value, and interactive segments and legend
 *  items are native <button type="button"> elements with aria-pressed and a
 *  24px minimum vertical hit target. Escape clears the active selection while
 *  focus is inside.
 *
 * ----------------------------------------------------------------------------
 * CSS CUSTOM PROPERTIES (defaults in the settings block; edit on construction.html)
 * ----------------------------------------------------------------------------
 *  --kakao-breakdown-bar-height / -sm-height / -lg-height / -radius / -gap
 *  --kakao-breakdown-bar-segment-radius / -font-size / -sm-font-size / -lg-font-size
 *  --kakao-breakdown-bar-label-weight / -label-gap / -legend-gap
 *  --kakao-breakdown-bar-legend-font-size / -dot-size / -dim-opacity
 *  --kakao-breakdown-bar-track / -label-color / -value-color / -legend-color / -focus
 *  --kakao-breakdown-bar-primary / -success / -warning / -danger / -ink / -neutral
 *  --kakao-breakdown-bar-duration / -ease
 *
 * Parts: head, label, value, bar, segment, legend, legend-item, swatch.
 *
 * Server-rendered: paste breakdown-bar.frame.html (generated by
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

  const TAG_NAME = 'kakao-breakdown-bar';
  if (customElements.get(TAG_NAME)) return;

  const FIRST_FRAME = `
    <style>
      :host {
        /* @kakao-settings:start prefix=--kakao-breakdown-bar- (written by construction.html, edit there) */
        --_height: var(--kakao-breakdown-bar-height, 8px);
        --_sm-height: var(--kakao-breakdown-bar-sm-height, 6px);
        --_lg-height: var(--kakao-breakdown-bar-lg-height, 12px);
        --_radius: var(--kakao-breakdown-bar-radius, var(--kakao-radius-pill, 999px));
        --_segment-radius: var(--kakao-breakdown-bar-segment-radius, 2px);
        --_gap: var(--kakao-breakdown-bar-gap, 2px);
        --_font-size: var(--kakao-breakdown-bar-font-size, 0.875rem);
        --_sm-font-size: var(--kakao-breakdown-bar-sm-font-size, 0.8125rem);
        --_lg-font-size: var(--kakao-breakdown-bar-lg-font-size, 0.9375rem);
        --_label-weight: var(--kakao-breakdown-bar-label-weight, 550);
        --_label-gap: var(--kakao-breakdown-bar-label-gap, 0.4rem);
        --_legend-gap: var(--kakao-breakdown-bar-legend-gap, 0.5rem);
        --_legend-font-size: var(--kakao-breakdown-bar-legend-font-size, 0.8125em);
        --_dot-size: var(--kakao-breakdown-bar-dot-size, 0.5rem);
        --_dim-opacity: var(--kakao-breakdown-bar-dim-opacity, 0.32);
        --_track: var(--kakao-breakdown-bar-track, var(--kakao-color-subtle-strong, #e6e6e8));
        --_label-color: var(--kakao-breakdown-bar-label-color, var(--kakao-color-text, #18181b));
        --_value-color: var(--kakao-breakdown-bar-value-color, var(--kakao-color-muted, #62626c));
        --_legend-color: var(--kakao-breakdown-bar-legend-color, var(--kakao-color-text-soft, #3f3f46));
        --_focus: var(--kakao-breakdown-bar-focus, var(--kakao-color-focus, #2563eb));
        --_primary: var(--kakao-breakdown-bar-primary, var(--kakao-color-primary, #2563eb));
        --_success: var(--kakao-breakdown-bar-success, var(--kakao-color-success, #15803d));
        --_warning: var(--kakao-breakdown-bar-warning, var(--kakao-color-warning, #b45309));
        --_danger: var(--kakao-breakdown-bar-danger, var(--kakao-color-danger, #dc2626));
        --_ink: var(--kakao-breakdown-bar-ink, var(--kakao-color-ink, #18181b));
        --_neutral: var(--kakao-breakdown-bar-neutral, var(--kakao-color-muted, #62626c));
        --_duration: var(--kakao-breakdown-bar-duration, var(--kakao-motion-duration, 320ms));
        --_ease: var(--kakao-breakdown-bar-ease, var(--kakao-ease-standard, cubic-bezier(.2, 0, 0, 1)));
        /* @kakao-settings:end */
        --_h: var(--_height);
        display: block;
        font-size: var(--_font-size);
      }
      :host([hidden]) { display: none; }
      :host([size="sm"]) { --_h: var(--_sm-height); font-size: var(--_sm-font-size); }
      :host([size="lg"]) { --_h: var(--_lg-height); font-size: var(--_lg-font-size); }

      .head {
        display: flex;
        align-items: baseline;
        gap: 0.75rem;
        margin-bottom: var(--_label-gap);
        font-family: inherit;
        line-height: 1.4;
      }
      .head[hidden] { display: none; }
      .label {
        min-width: 0;
        color: var(--_label-color);
        font-weight: var(--_label-weight);
        overflow-wrap: anywhere;
      }
      .value {
        margin-left: auto;
        color: var(--_value-color);
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }

      .bar {
        position: relative;
        display: flex;
        align-items: stretch;
        gap: var(--_gap);
        height: var(--_h);
        border-radius: var(--_radius);
        background: transparent;
      }
      .bar:empty { background: var(--_track); }

      .segment {
        --_seg: var(--_neutral);
        position: relative;
        flex: 1 1 0%;
        min-width: 4px;
        height: 100%;
        padding: 0;
        border: 0;
        border-radius: var(--_segment-radius);
        background: var(--_seg);
        appearance: none;
        font: inherit;
        color: inherit;
        transition:
          flex-grow var(--_duration) var(--_ease),
          border-radius 150ms var(--_ease),
          opacity 150ms var(--_ease),
          filter 150ms var(--_ease);
      }
      .remainder {
        flex: 0 1 0%;
        min-width: 0;
        border-radius: var(--_segment-radius);
        border-start-end-radius: var(--_radius);
        border-end-end-radius: var(--_radius);
        background: var(--_track);
        pointer-events: none;
        transition: flex-grow var(--_duration) var(--_ease);
      }
      .remainder:first-child {
        border-start-start-radius: var(--_radius);
        border-end-start-radius: var(--_radius);
      }
      .segment[data-first] {
        border-start-start-radius: var(--_radius);
        border-end-start-radius: var(--_radius);
      }
      .segment[data-last] {
        border-start-end-radius: var(--_radius);
        border-end-end-radius: var(--_radius);
      }
      /* Keep a comfortable 24px vertical target on thin bars without clipping. */
      .segment::before {
        content: "";
        position: absolute;
        left: 0;
        right: 0;
        top: 50%;
        height: max(100%, 24px);
        transform: translateY(-50%);
      }
      button.segment { cursor: pointer; }
      button.segment:focus-visible {
        z-index: 2;
        outline: 2px solid var(--_focus);
        outline-offset: 2px;
      }

      .segment[data-tone="primary"] { --_seg: var(--_primary); }
      .segment[data-tone="success"] { --_seg: var(--_success); }
      .segment[data-tone="warning"] { --_seg: var(--_warning); }
      .segment[data-tone="danger"]  { --_seg: var(--_danger); }
      .segment[data-tone="ink"]     { --_seg: var(--_ink); }
      .segment[data-tone="neutral"] { --_seg: var(--_neutral); }

      .root[data-emphasis] .segment:not([data-active]) {
        opacity: var(--_dim-opacity);
        filter: grayscale(0.75);
      }
      .root[data-emphasis] .segment[data-active] {
        z-index: 1;
        border-radius: min(var(--_radius), calc(var(--_h) / 2));
      }
      .root[data-emphasis] .legend-item:not([data-active]) { opacity: var(--_dim-opacity); }

      .legend {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.25rem 0.75rem;
        margin-top: var(--_legend-gap);
        font-size: var(--_legend-font-size);
        line-height: 1.35;
      }
      .legend[hidden] { display: none; }

      .legend-item {
        --_seg: var(--_neutral);
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        padding: 0.125rem 0.25rem;
        margin: -0.125rem -0.25rem;
        border: 0;
        border-radius: var(--kakao-radius-xs, 4px);
        background: transparent;
        color: var(--_legend-color);
        font: inherit;
        text-align: start;
        transition: opacity 150ms var(--_ease), background-color 150ms var(--_ease);
      }
      button.legend-item { cursor: pointer; }
      button.legend-item:hover { background: var(--kakao-color-subtle, #f0f0f1); }
      button.legend-item:focus-visible {
        outline: 2px solid var(--_focus);
        outline-offset: 2px;
      }
      .legend-item[data-selected] .legend-label {
        color: var(--_label-color);
        font-weight: 600;
      }
      .legend-item[data-selected] {
        background: var(--kakao-color-subtle, #f0f0f1);
      }
      .legend-item[data-zero] { opacity: 0.65; }

      .legend-item[data-tone="primary"] { --_seg: var(--_primary); }
      .legend-item[data-tone="success"] { --_seg: var(--_success); }
      .legend-item[data-tone="warning"] { --_seg: var(--_warning); }
      .legend-item[data-tone="danger"]  { --_seg: var(--_danger); }
      .legend-item[data-tone="ink"]     { --_seg: var(--_ink); }
      .legend-item[data-tone="neutral"] { --_seg: var(--_neutral); }

      .swatch {
        flex: none;
        width: var(--_dot-size);
        height: var(--_dot-size);
        border-radius: var(--kakao-radius-pill, 999px);
        background: var(--_seg);
      }
      .legend-label { color: inherit; }
      .legend-value {
        color: var(--_value-color);
        font-variant-numeric: tabular-nums;
      }

      @media (prefers-reduced-motion: reduce) {
        .segment, .remainder, .legend-item { transition: none; }
      }
      @media (forced-colors: active) {
        .bar { background: Canvas; outline: 1px solid CanvasText; }
        .segment { forced-color-adjust: none; outline: 1px solid Canvas; }
        .swatch { forced-color-adjust: none; border: 1px solid CanvasText; }
      }
    </style>
    <div class="root" part="root">
      <div class="head" part="head" hidden>
        <span class="label" part="label"></span>
        <span class="value" part="value"></span>
      </div>
      <div class="bar" part="bar" role="group"></div>
      <div class="legend" part="legend" hidden></div>
    </div>
  `;
  const TEMPLATE = document.createElement('template');
  TEMPLATE.innerHTML = FIRST_FRAME;

  const TONES = new Set(['neutral', 'primary', 'success', 'warning', 'danger', 'ink']);

  function normalizeItems(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.map((entry, idx) => {
      if (!entry || typeof entry !== 'object') return null;
      const label = entry.label != null ? String(entry.label).trim() : '';
      const val = Number(entry.value);
      const value = Number.isFinite(val) && val > 0 ? val : 0;
      const id = entry.id != null && String(entry.id) !== '' ? String(entry.id) : (label || String(idx));
      const tone = TONES.has(entry.tone) ? entry.tone : 'neutral';
      const color = typeof entry.color === 'string' && entry.color.trim() ? entry.color.trim() : null;
      const valueText = entry.valueText != null ? String(entry.valueText) : null;
      return { id, label: label || id, value, tone, color, valueText, raw: entry };
    }).filter(Boolean);
  }

  class KakaoBreakdownBar extends HTMLElement {
    static get observedAttributes() {
      return [
        'list-data', 'max', 'label', 'aria-label', 'show-value', 'value-text',
        'format', 'size', 'interactive', 'selected', 'no-legend',
      ];
    }

    constructor() {
      super();
      let shadow = this.shadowRoot;
      const adopted = !!shadow && !!shadow.querySelector('div.root');
      if (!adopted) {
        shadow = shadow || this.attachShadow({ mode: 'open' });
        shadow.replaceChildren(TEMPLATE.content.cloneNode(true));
      }
      this._root = shadow.querySelector('.root');
      this._head = shadow.querySelector('.head');
      this._labelEl = shadow.querySelector('.label');
      this._valueEl = shadow.querySelector('.value');
      this._bar = shadow.querySelector('.bar');
      this._legend = shadow.querySelector('.legend');
      this._itemsProp = null;
      this._items = [];
      this._hoveredId = null;
      this._lastBadJson = null;

      this._onKeyDown = (e) => {
        if (e.key === 'Escape' && this.hasAttribute('interactive') && this.selected) {
          const item = this._items.find((it) => it.id === this.selected);
          const index = item ? this._items.indexOf(item) : -1;
          this._activate(item || { id: this.selected, raw: null, value: 0 }, index, null);
        }
      };
      shadow.addEventListener('keydown', this._onKeyDown);
    }

    // ---------------------------------------------------------------- API

    get items() {
      return this._items.map((it) => ({ ...it.raw, id: it.id, label: it.label, value: it.value, tone: it.tone }));
    }
    set items(list) {
      this._itemsProp = Array.isArray(list) ? list : [];
      this._syncData();
      this._render();
    }

    get selected() {
      const v = this.getAttribute('selected');
      return v === null || v === '' ? null : v;
    }
    set selected(v) {
      if (v === null || v === undefined || v === '') this.removeAttribute('selected');
      else this.setAttribute('selected', String(v));
    }

    get max() {
      const raw = this.getAttribute('max');
      if (raw === null || raw.trim() === '') return null;
      const n = Number(raw);
      return Number.isFinite(n) && n > 0 ? n : null;
    }
    set max(v) {
      if (v === null || v === undefined || v === '') this.removeAttribute('max');
      else this.setAttribute('max', String(v));
    }

    get total() {
      return this._items.reduce((sum, it) => sum + it.value, 0);
    }

    clearSelection() {
      this.selected = null;
    }

    // ---------------------------------------------------------- lifecycle

    connectedCallback() {
      this._syncData();
      this._render();
    }

    attributeChangedCallback(name, oldValue, newValue) {
      if (oldValue === newValue) return;
      if (name === 'list-data') {
        this._itemsProp = null;
        this._syncData();
      }
      if (!this.isConnected) return;
      if (name === 'selected') {
        this._syncEmphasis();
        this._syncHead();
        return;
      }
      this._render();
    }

    // ------------------------------------------------------------ helpers

    _syncData() {
      if (this._itemsProp !== null) {
        this._items = normalizeItems(this._itemsProp);
        return;
      }
      const raw = this.getAttribute('list-data');
      if (!raw || !raw.trim()) {
        this._items = [];
        return;
      }
      try {
        this._items = normalizeItems(JSON.parse(raw));
        this._lastBadJson = null;
      } catch (err) {
        if (this._lastBadJson !== raw) {
          this._lastBadJson = raw;
          console.warn('kakao-breakdown-bar: list-data is not valid JSON', err);
        }
        this._items = [];
      }
    }

    _denom() {
      const sum = this.total;
      const cap = this.max;
      return cap !== null && cap > sum ? cap : sum;
    }

    _pct(value, denom) {
      if (!denom) return 0;
      return Math.round((value / denom) * 100);
    }

    _formatItemValue(item, denom) {
      if (item.valueText !== null) return item.valueText;
      const fmt = this.getAttribute('format') || 'value';
      const pct = this._pct(item.value, denom);
      if (fmt === 'percent') return `${pct}%`;
      if (fmt === 'both') return `${item.value} (${pct}%)`;
      return String(item.value);
    }

    _setHover(id) {
      if (this._hoveredId === id) return;
      this._hoveredId = id;
      this._syncEmphasis();
      this._syncHead();

      const denom = this._denom();
      const index = id === null ? -1 : this._items.findIndex((it) => it.id === id);
      const item = index >= 0 ? this._items[index] : null;
      const detail = item
        ? { id: item.id, index, item: item.raw || item, percentage: this._pct(item.value, denom) }
        : { id: null, index: -1, item: null, percentage: 0 };
      this.dispatchEvent(new CustomEvent('segment-hover', { bubbles: true, composed: true, detail }));
    }

    _activate(item, index, forcedNext) {
      if (!this.hasAttribute('interactive')) return;
      const next = forcedNext !== undefined ? forcedNext : (this.selected === item.id ? null : item.id);
      const denom = this._denom();
      const detail = {
        id: item.id,
        index,
        item: item.raw || item,
        selected: next,
        percentage: this._pct(item.value, denom),
      };
      const allowed = this.dispatchEvent(new CustomEvent('segment-select', {
        bubbles: true,
        composed: true,
        cancelable: true,
        detail,
      }));
      if (!allowed) return;
      this.selected = next;
      if (window.KakaoComponents && typeof window.KakaoComponents.emit === 'function') {
        window.KakaoComponents.emit(this, 'segment-select', detail);
      }
    }

    // ---------------------------------------------------------- rendering

    _syncHead() {
      const label = (this.getAttribute('label') || '').trim();
      const showValue = this.hasAttribute('show-value');
      const valueText = this.getAttribute('value-text');
      const denom = this._denom();

      this._labelEl.textContent = label;
      let readout = '';
      if (showValue) {
        const focusId = this._hoveredId || this.selected;
        const focused = focusId ? this._items.find((it) => it.id === focusId) : null;
        if (focused) {
          readout = `${focused.label} · ${this._formatItemValue(focused, denom)}`;
        } else if (valueText !== null) {
          readout = valueText;
        } else {
          readout = String(this.total);
        }
      }
      this._valueEl.textContent = readout;
      this._valueEl.hidden = !showValue;
      this._head.hidden = !label && !showValue;

      const barName = this.getAttribute('aria-label') || label || 'Breakdown';
      this._bar.setAttribute('aria-label', barName);
    }

    _syncEmphasis() {
      const selected = this.selected;
      const activeId = this._hoveredId || selected;
      if (activeId) this._root.setAttribute('data-emphasis', '');
      else this._root.removeAttribute('data-emphasis');

      this._bar.querySelectorAll('.segment').forEach((node) => {
        const id = node.dataset.id;
        const isActive = activeId === id;
        const isSelected = selected === id;
        node.toggleAttribute('data-active', isActive);
        if (node.localName === 'button') node.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      });

      this._legend.querySelectorAll('.legend-item').forEach((node) => {
        const id = node.dataset.id;
        const isActive = activeId === id;
        const isSelected = selected === id;
        node.toggleAttribute('data-active', isActive);
        node.toggleAttribute('data-selected', isSelected);
        if (node.localName === 'button') node.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      });
    }

    _wireEvents(node, item, index, interactive) {
      node.addEventListener('pointerenter', () => this._setHover(item.id));
      node.addEventListener('pointerleave', () => {
        if (this._hoveredId === item.id) this._setHover(null);
      });
      if (interactive) {
        node.addEventListener('focus', () => this._setHover(item.id));
        node.addEventListener('blur', () => {
          if (this._hoveredId === item.id) this._setHover(null);
        });
        node.addEventListener('click', () => this._activate(item, index));
      }
    }

    _render() {
      const items = this._items;
      const denom = this._denom();
      const interactive = this.hasAttribute('interactive');
      const noLegend = this.hasAttribute('no-legend');
      const hasRemainder = this.max !== null && this.max > this.total;

      if (this._hoveredId && !items.some((it) => it.id === this._hoveredId)) {
        this._hoveredId = null;
      }

      // Draw positive slices in the bar using flex-grow so gaps never overflow.
      const visible = items
        .map((item, index) => ({ item, index }))
        .filter(({ item }) => item.value > 0);
      const wantTag = interactive ? 'button' : 'span';
      const existingSegs = Array.from(this._bar.querySelectorAll(':scope > .segment'));
      const canReuseSegs = existingSegs.length === visible.length
        && existingSegs.every((node, pos) => node.localName === wantTag && node.dataset.id === visible[pos].item.id);

      if (canReuseSegs) {
        visible.forEach(({ item }, pos) => {
          const seg = existingSegs[pos];
          seg.dataset.tone = item.tone;
          if (item.color) seg.style.setProperty('--_seg', item.color);
          else seg.style.removeProperty('--_seg');
          seg.style.flexGrow = String(item.value);
          seg.toggleAttribute('data-first', pos === 0);
          seg.toggleAttribute('data-last', pos === visible.length - 1 && !hasRemainder);
          const label = `${item.label}: ${this._formatItemValue(item, denom)}`;
          seg.setAttribute('aria-label', label);
          seg.title = label;
        });
        let rem = this._bar.querySelector(':scope > .remainder');
        if (hasRemainder) {
          if (!rem) {
            rem = document.createElement('span');
            rem.className = 'remainder';
            rem.setAttribute('aria-hidden', 'true');
            this._bar.append(rem);
          }
          rem.style.flexGrow = String(this.max - this.total);
        } else if (rem) {
          rem.remove();
        }
      } else {
        const segNodes = visible.map(({ item, index }, pos) => {
          const seg = document.createElement(wantTag);
          if (interactive) seg.type = 'button';
          seg.className = 'segment';
          seg.setAttribute('part', 'segment');
          seg.dataset.id = item.id;
          seg.dataset.tone = item.tone;
          if (item.color) seg.style.setProperty('--_seg', item.color);
          seg.style.flexGrow = String(item.value);
          if (pos === 0) seg.setAttribute('data-first', '');
          if (pos === visible.length - 1 && !hasRemainder) seg.setAttribute('data-last', '');
          const label = `${item.label}: ${this._formatItemValue(item, denom)}`;
          seg.setAttribute('aria-label', label);
          seg.title = label;
          this._wireEvents(seg, item, index, interactive);
          return seg;
        });
        if (hasRemainder) {
          const rem = document.createElement('span');
          rem.className = 'remainder';
          rem.setAttribute('aria-hidden', 'true');
          rem.style.flexGrow = String(this.max - this.total);
          segNodes.push(rem);
        }
        this._bar.replaceChildren(...segNodes);
      }

      // Draw legend below the bar.
      this._legend.hidden = noLegend || !items.length;
      if (!this._legend.hidden) {
        const existingLegend = Array.from(this._legend.querySelectorAll(':scope > .legend-item'));
        const canReuseLegend = existingLegend.length === items.length
          && existingLegend.every((node, i) => node.localName === wantTag && node.dataset.id === items[i].id);
        if (canReuseLegend) {
          items.forEach((item, i) => {
            const node = existingLegend[i];
            node.dataset.tone = item.tone;
            if (item.color) node.style.setProperty('--_seg', item.color);
            else node.style.removeProperty('--_seg');
            node.toggleAttribute('data-zero', item.value === 0);
            node.querySelector('.legend-label').textContent = item.label;
            node.querySelector('.legend-value').textContent = this._formatItemValue(item, denom);
          });
        } else {
          const legendNodes = items.map((item, index) => {
            const el = document.createElement(wantTag);
            if (interactive) el.type = 'button';
            el.className = 'legend-item';
            el.setAttribute('part', 'legend-item');
            el.dataset.id = item.id;
            el.dataset.tone = item.tone;
            if (item.color) el.style.setProperty('--_seg', item.color);
            if (item.value === 0) el.setAttribute('data-zero', '');

            const swatch = document.createElement('span');
            swatch.className = 'swatch';
            swatch.setAttribute('part', 'swatch');
            swatch.setAttribute('aria-hidden', 'true');

            const name = document.createElement('span');
            name.className = 'legend-label';
            name.textContent = item.label;

            const val = document.createElement('span');
            val.className = 'legend-value';
            val.textContent = this._formatItemValue(item, denom);

            el.append(swatch, name, val);
            this._wireEvents(el, item, index, interactive);
            return el;
          });
          this._legend.replaceChildren(...legendNodes);
        }
      } else {
        this._legend.replaceChildren();
      }

      this._syncHead();
      this._syncEmphasis();
    }
  }

  /** The first frame (see FIRST_FRAME), for tools/export-first-frames.js. */
  KakaoBreakdownBar.firstFrame = () => FIRST_FRAME.trim();

  if (window.KakaoComponents && typeof window.KakaoComponents.register === 'function') {
    window.KakaoComponents.register(TAG_NAME, ['segment-select']);
  }

  customElements.define(TAG_NAME, KakaoBreakdownBar);
})();
