/**
 * <kakao-card>
 * ============================================================================
 * A content card: optional header, body, optional footer. When the footer
 * starts with a <kakao-button>, the card gets a very subtle, blurred radial
 * glow in that button's colour, rising from the bottom left where the button
 * sits. Vanilla JS, Shadow DOM, no deps.
 *
 * ----------------------------------------------------------------------------
 * CATALOG
 * ----------------------------------------------------------------------------
 *  for        A box that groups content, with an optional header and footer.
 *  not for    Content that collapses: kakao-accordion; a message: kakao-alert.
 *
 * ----------------------------------------------------------------------------
 * FILES
 * ----------------------------------------------------------------------------
 *  script     card.js
 *  css        none
 *  requires   none
 *  enhanced   form
 *
 * ----------------------------------------------------------------------------
 * USAGE
 * ----------------------------------------------------------------------------
 *   <script src="card.js"><\/script>
 *
 *   <kakao-card>
 *     <h3 slot="header">Upgrade to Pro</h3>
 *     <p>Unlimited projects and priority support.</p>
 *     <div slot="footer">
 *       <kakao-button label="Upgrade"></kakao-button>
 *       <kakao-button label="Later" variant="ghost"></kakao-button>
 *     </div>
 *   </kakao-card>
 *
 *   A single button can go straight into the footer: <kakao-button slot="footer">.
 *
 * ----------------------------------------------------------------------------
 * ATTRIBUTES
 * ----------------------------------------------------------------------------
 *  no-glow      Never show the glow.
 *  theme-glow   Glow in the theme's primary colour after a theme change, when
 *               no footer button decides the colour (see THEME TRIGGER GLOW).
 *  no-animate   Don't animate height changes.
 *  form         Boolean. Auto-wraps the card in a light-DOM <kakao-form> (when
 *               form.js is loaded) or a plain <form> so fields in the body and
 *               submit buttons in the footer belong to one native form. No-op
 *               when the card is already inside a <form>.
 *  action · method · enctype · target · name · novalidate · autocomplete · no-summary
 *               Forwarded onto the generated form wrapper when `form` is set.
 *
 * ----------------------------------------------------------------------------
 * PROPERTIES
 * ----------------------------------------------------------------------------
 *  form         The enclosing native <form> element, or null (read only).
 *
 * ----------------------------------------------------------------------------
 * SLOTS
 * ----------------------------------------------------------------------------
 *  (default)   The body.
 *  header      The title row, e.g. <h3 slot="header">. Empty: no header row.
 *  footer      Actions or a note under the body, e.g. a row of buttons.
 *              Empty: no footer row.
 * The header keeps the card's spacing whatever the page's heading
 * styles say (its margin is reset with !important); use the settings.
 *
 * ----------------------------------------------------------------------------
 * THEME TRIGGER GLOW
 * ----------------------------------------------------------------------------
 *  Opt-in with the theme-glow attribute; without it a theme change does
 *  nothing to the card. A theme-glow card with no footer button takes its
 *  glow colour from the theme. When a <kakao-theme-switch> reports a new
 *  theme through the trigger API (shared/component-api.js), the card reacts
 *  to "theme-change" and uses the colour it carries (--kakao-color-primary
 *  of the new theme) for the glow.
 *
 *    <script src="shared/component-api.js"><\/script>
 *    KakaoComponents.on('theme-change', (detail) => console.log(detail.color));
 *
 *  The card only glows this way after a theme change; a card without a footer
 *  button stays quiet on load. no-glow still wins, and a footer button still
 *  decides the colour through the CSS below.
 *
 * ----------------------------------------------------------------------------
 * HEIGHT CHANGES
 * ----------------------------------------------------------------------------
 *  When content is removed or added, the card glides to its new height
 *  instead of jumping. Not while the page loads (until two frames after the
 *  load event), and not for content that animates its own size (an opening
 *  kakao-accordion resizes the card every frame; the card follows it). A
 *  card whose height comes from outside (stretched in a grid row) or that
 *  changes width (window resize) doesn't animate. Off with
 *  prefers-reduced-motion or no-animate.
 *
 * ----------------------------------------------------------------------------
 * GLOW (pure CSS)
 * ----------------------------------------------------------------------------
 *  A page-level stylesheet (added once by this script) uses :has() to see
 *  whether the footer starts with a <kakao-button> and which variant it has,
 *  and sets --kakao-card-glow-color from the same variables the button uses
 *  (--kakao-button-primary-bg → --kakao-button-ink → --kakao-color-ink, …).
 *  So the glow appears and disappears with the button, follows variant
 *  changes and themes, and needs no JavaScript. The colour is a registered
 *  <color> property, so it fades smoothly instead of jumping.
 *
 *  Primary → ink, danger → danger, secondary → its fill. A ghost button has no
 *  colour of its own, so it gives no glow.
 *  Overrides of --kakao-button-* set on the card or an ancestor are followed;
 *  ones set only on the button itself are not (CSS can't read them upwards).
 *
 * ----------------------------------------------------------------------------
 * CSS CUSTOM PROPERTIES (defaults in the settings block; edit on construction.html)
 * ----------------------------------------------------------------------------
 *  --kakao-card-bg / -border / -text      surface, border (transparent by default) and text
 *  --kakao-card-shadow                    subtle elevation shadow
 *  --kakao-card-radius / -padding / -gap
 *  --kakao-card-corner-fit      0       1: a corner that holds a filled
 *                                       button rounds to that button's
 *                                       radius + its distance to the edge
 *                                       (nesting rule), as the dialog's do;
 *                                       for rounder buttons than the default
 *  --kakao-card-glow-strength   14%     colour mix at the centre
 *  --kakao-card-glow-size       320px   radius of the glow
 *  --kakao-card-glow-blur       28px    extra softness
 *  --kakao-card-glow-x / -y             centre, from the bottom-left corner
 *  --kakao-card-glow-color              set by the page rules (override to force)
 *
 * Parts: card, glow, header, body, footer.
 *
 * Server-rendered: paste card.frame.html (generated by
 * node tools/export-first-frames.js) inside the element: a declarative shadow
 * root, painted before the script runs and adopted on upgrade (no rebuild).
 * Slotted header, body and footer show at once at their place.
 *
 * force: a boolean attribute read only by the style checker
 * (tools/style-check.js). It marks this placement as a deliberate exception
 * to the style rules and has no effect in the browser.
 * ============================================================================
 */
(function () {
  'use strict';

  const TAG_NAME = 'kakao-card';
  if (customElements.get(TAG_NAME)) return;

  /*
   * Page-level rules. :has() has to look into the card's light DOM children,
   * which a shadow stylesheet can't do (:host(:has()) is not allowed).
   */
  const FIRST_BUTTON = (variant) => {
    const v = variant === 'primary' ? ':is(:not([variant]), [variant="primary"])' : `[variant="${variant}"]`;
    return `> kakao-button[slot="footer"]${v}, > [slot="footer"] > kakao-button:first-child${v}`;
  };
  const PAGE_CSS = `
    @property --kakao-card-glow-color {
      syntax: '<color>';
      inherits: true;
      initial-value: transparent;
    }
    kakao-card {
      --kakao-card-glow-color: transparent;
      transition: --kakao-card-glow-color var(--kakao-card-glow-duration, 400ms) ease;
    }
    kakao-card:not([no-glow]):has(${FIRST_BUTTON('primary')}) {
      --kakao-card-glow-color: var(--kakao-button-primary-bg, var(--kakao-button-ink, var(--kakao-color-ink, #18181b)));
    }
    kakao-card:not([no-glow]):has(${FIRST_BUTTON('secondary')}) {
      --kakao-card-glow-color: var(--kakao-button-secondary-bg, var(--kakao-color-subtle-strong, #e6e6e8));
    }
    kakao-card:not([no-glow]):has(${FIRST_BUTTON('danger')}) {
      --kakao-card-glow-color: var(--kakao-button-danger-bg, var(--kakao-color-danger, #dc2626));
    }
    kakao-card:not([no-glow]):has(${FIRST_BUTTON('success')}) {
      --kakao-card-glow-color: var(--kakao-button-success-bg, var(--kakao-color-success, #15803d));
    }
    @media (prefers-reduced-motion: reduce) {
      kakao-card { transition: none; }
    }
  `;

  function ensurePageStyles() {
    if (document.getElementById('kakao-card-glow')) return;
    const style = document.createElement('style');
    style.id = 'kakao-card-glow';
    style.textContent = PAGE_CSS;
    // First in <head>, so page styles can still override it.
    document.head.prepend(style);
  }

  /* The first frame: the initial shadow markup, the one render source for the
     browser (TEMPLATE) and the server (tools/export-first-frames.js writes it to
     card.frame.html, pasted into the element as a declarative shadow root). */
  const FIRST_FRAME = `
    <style>
      :host {
        /* @kakao-settings:start prefix=--kakao-card- (written by construction.html, edit there) */
        --_bg: var(--kakao-card-bg, var(--kakao-color-bg, #ffffff));
        --_border: var(--kakao-card-border, transparent);
        --_shadow: var(--kakao-card-shadow, 0 1px 2px rgb(0 0 0 / .04), 0 4px 14px rgb(0 0 0 / .04));
        --_text: var(--kakao-card-text, var(--kakao-color-text, #18181b));
        --_radius: var(--kakao-card-radius, var(--kakao-radius-lg, 14px));
        --_padding: var(--kakao-card-padding, 1.25rem);
        --_gap: var(--kakao-card-gap, 0.75rem);
        --_footer-gap: var(--kakao-card-footer-gap, 0.5rem);
        --_footer-spacing: var(--kakao-card-footer-spacing, 1.25rem);
        --_glow-strength: var(--kakao-card-glow-strength, 8%);
        --_glow-size: var(--kakao-card-glow-size, 320px);
        --_glow-blur: var(--kakao-card-glow-blur, 28px);
        --_glow-x: var(--kakao-card-glow-x, calc(var(--_padding) + 3rem));
        --_glow-y: var(--kakao-card-glow-y, calc(var(--_padding) + 22px));
        --_resize-duration: var(--kakao-card-resize-duration, 280ms);
        --_resize-easing: var(--kakao-card-resize-easing, cubic-bezier(.25, 1, .5, 1));
        --_corner-fit: var(--kakao-card-corner-fit, 0);
        /* @kakao-settings:end */
        display: block;
        min-width: 0;
      }
      :host([hidden]) { display: none; }

      .card {
        position: relative;
        isolation: isolate;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        gap: var(--_gap);
        box-sizing: border-box;
        height: 100%;
        padding: var(--_padding);
        background: var(--_bg);
        color: var(--_text);
        border: 1px solid var(--_border);
        border-radius: var(--_radius);
        /* With --kakao-card-corner-fit: 1, a corner that holds a filled button
           follows the nesting rule (see _fitCorners). Elliptical when the
           distances differ ("r+x r+y"). */
        border-top-left-radius: var(--_corner-tl, var(--_radius));
        border-top-right-radius: var(--_corner-tr, var(--_radius));
        border-bottom-right-radius: var(--_corner-br, var(--_radius));
        border-bottom-left-radius: var(--_corner-bl, var(--_radius));
        box-shadow: var(--_shadow);
      }

      /* ---- glow: behind the content, bottom left, coloured by the page rules ---- */
      .glow {
        position: absolute;
        z-index: -1;
        inset: calc(var(--_glow-blur) * -2);
        pointer-events: none;
        background: radial-gradient(
          circle var(--_glow-size) at
            calc(var(--_glow-x) + var(--_glow-blur) * 2)
            calc(100% - var(--_glow-y) - var(--_glow-blur) * 2),
          color-mix(in srgb, var(--kakao-card-glow-color, transparent) var(--_glow-strength), transparent),
          transparent 70%
        );
        filter: blur(var(--_glow-blur));
      }

      .header-box[hidden], .footer-box[hidden] { display: none; }
      /* First frame, before the script runs (data-frame): the header and footer
         boxes step aside, so a filled slot shows at once and an empty one takes
         no room; the footer keeps its spacing. */
      .card[data-frame] :is(.header-box, .footer-box)[hidden] { display: contents; }
      .card[data-frame] ::slotted([slot="header"]) { flex-shrink: 0; }
      .card[data-frame] ::slotted([slot="footer"]) { flex-shrink: 0; margin-top: calc(var(--_footer-spacing) - var(--_gap)); }
      /* Content keeps its natural height while the card's height animates */
      .header-box, .body, .footer-box { flex-shrink: 0; }
      .footer-box {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--_footer-gap);
        margin-top: auto;
        padding-top: calc(var(--_footer-spacing) - var(--_gap));
      }
      /* Normal page declarations beat ::slotted, so a page rule like
         "h3 { margin: 2rem 0 }" would make the header taller. Only
         !important from the shadow tree wins over them. */
      ::slotted([slot="header"]) { margin: 0 !important; }
      ::slotted([slot="footer"]) {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--_footer-gap);
      }
      ::slotted(div[slot="footer"]) { flex: 1 1 auto; min-width: 0; }
      ::slotted(kakao-button[slot="footer"]) { display: inline-flex; }
      ::slotted(kakao-error-summary[slot="footer"]) { display: block; flex: 1 1 16rem; min-width: 0; }

      /* Body children are spaced by the card's gap, not by their own margins */
      .body { min-width: 0; display: flex; flex-direction: column; gap: var(--_gap); }
      .body ::slotted(*) { margin-block: 0; }
    </style>
    <div class="card" part="card" data-frame>
      <div class="glow" part="glow" aria-hidden="true"></div>
      <div class="header-box" part="header" hidden><slot name="header"></slot></div>
      <div class="body" part="body"><slot></slot></div>
      <div class="footer-box" part="footer" hidden><slot name="footer"></slot></div>
    </div>
  `;
  const TEMPLATE = document.createElement('template');
  TEMPLATE.innerHTML = FIRST_FRAME;

  /** An adopted declarative root got its slots filled while the page was parsed,
      before any listener: replay slotchange for the filled ones, as a fresh root fires it. */
  function replaySlots(root) {
    queueMicrotask(() => root.querySelectorAll('slot').forEach((slot) => {
      if (slot.assignedNodes().length) slot.dispatchEvent(new Event('slotchange', { bubbles: true }));
    }));
  }

  const CARD_FORM_ATTRS = ['action', 'method', 'enctype', 'target', 'name', 'novalidate', 'autocomplete', 'no-summary'];

  class KakaoCard extends HTMLElement {
    constructor() {
      super();
      // A declarative shadow root (the server pasted the frame) is already attached:
      // adopt it. Otherwise, or if it is not our frame, build it.
      let shadow = this.shadowRoot;
      const adopted = !!shadow && !!shadow.querySelector('div.card');
      if (!adopted) {
        shadow = shadow || this.attachShadow({ mode: 'open' });
        shadow.replaceChildren(TEMPLATE.content.cloneNode(true));
      }
      if (adopted) replaySlots(shadow);
      this._headerBox = shadow.querySelector('.header-box');
      this._footerBox = shadow.querySelector('.footer-box');
      this._headerSlot = shadow.querySelector('slot[name="header"]');
      this._footerSlot = shadow.querySelector('slot[name="footer"]');
      this._card = shadow.querySelector('.card');
      this._body = shadow.querySelector('.body');
      this._onSlotChange = this._onSlotChange.bind(this);
      this._onContentResize = this._onContentResize.bind(this);
      this._resizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(this._onContentResize) : null;
      this._last = null; // { height, width } of the previous layout
      this._lastContentChange = -Infinity; // time of the last content resize
      this._settled = false; // true once the page has loaded and drawn
      this._anim = null;
      this._themeColor = null;
      this._formWrap = null;
      this._wrapping = false;
      this._watchingFormDef = false;
      this._updateGlowColor = this._updateGlowColor.bind(this);
      this._fitCorners = this._fitCorners.bind(this);
      this._buttonAttrs = typeof MutationObserver === 'function' ? new MutationObserver(this._fitCorners) : null;
    }

    static get observedAttributes() {
      return ['no-glow', 'theme-glow', 'form', ...CARD_FORM_ATTRS];
    }

    get form() {
      if (this._formWrap) {
        return this._formWrap.tagName === 'FORM' ? this._formWrap : (this._formWrap.form || this._formWrap.querySelector('form'));
      }
      return this.closest('form');
    }

    attributeChangedCallback(name, oldValue, newValue) {
      if (oldValue === newValue) return;
      if (name === 'form' || CARD_FORM_ATTRS.includes(name)) {
        if (this.isConnected) this._syncFormWrapper();
        return;
      }
      this._updateGlowColor();
    }

    connectedCallback() {
      if (this._wrapping) return;
      ensurePageStyles();
      this._syncFormWrapper();
      this._headerSlot.addEventListener('slotchange', this._onSlotChange);
      this._footerSlot.addEventListener('slotchange', this._onSlotChange);
      this._onSlotChange();
      this._card.removeAttribute('data-frame');
      if (!this._settled) {
        // Settled two frames after the window's load event (or after connect,
        // when the page has loaded already).
        const settle = () => requestAnimationFrame(() => requestAnimationFrame(() => { this._settled = true; }));
        if (document.readyState === 'complete') settle();
        else window.addEventListener('load', settle, { once: true });
      }
      if (this._resizeObserver) {
        [this._headerBox, this._body, this._footerBox, this._card].forEach((el) => this._resizeObserver.observe(el));
      }
      // A button's variant or size decides its corner.
      if (this._buttonAttrs) this._buttonAttrs.observe(this, { subtree: true, attributes: true, attributeFilter: ['variant', 'size'] });
      requestAnimationFrame(this._fitCorners);
      if (document.readyState !== 'complete') window.addEventListener('load', this._fitCorners, { once: true });
      if (typeof KakaoComponents !== 'undefined') {
        this._offThemeTrigger = KakaoComponents.on('theme-change', (detail) => {
          this._themeColor = detail.color || null;
          this._updateGlowColor();
        });
      }
    }

    disconnectedCallback() {
      if (this._wrapping) return;
      this._headerSlot.removeEventListener('slotchange', this._onSlotChange);
      this._footerSlot.removeEventListener('slotchange', this._onSlotChange);
      if (this._resizeObserver) this._resizeObserver.disconnect();
      if (this._buttonAttrs) this._buttonAttrs.disconnect();
      window.removeEventListener('load', this._fitCorners);
      if (this._anim) this._anim.cancel();
      this._last = null;
      if (this._offThemeTrigger) { this._offThemeTrigger(); this._offThemeTrigger = null; }
    }

    /* -------------------------- Height animation -------------------------- */

    /*
     * ResizeObserver runs after layout, before paint: the card already has its
     * new height, so it can glide there from the old one without a jump frame
     * (FLIP, for height). Only content changes animate; a change of the card
     * alone (window resize, grid row) just becomes the new baseline.
     */
    _onContentResize(entries) {
      this._fitCorners();
      const contentChanged = entries.some((e) => e.target !== this._card);
      if (this._anim && !contentChanged) return; // our own animation resizing the card

      // Where the card is on screen right now (mid-animation, or the last layout).
      const shown = this._anim ? this._card.getBoundingClientRect().height : (this._last && this._last.height);
      if (this._anim) this._anim.cancel(); // measure the real layout without it
      const rect = this._card.getBoundingClientRect();
      const last = this._last;
      this._last = { height: rect.height, width: rect.width };

      // Content that animates its own size (an opening accordion) resizes the
      // card on every frame: follow it, don't add a second, lagging glide.
      const now = performance.now();
      const streaming = contentChanged && now - this._lastContentChange < 100;
      if (contentChanged) this._lastContentChange = now;

      // While the page loads, components draw and content is added; the card
      // takes those heights as they come instead of gliding to each one.
      if (!this._settled || streaming) return;
      if (!last || !contentChanged) return;
      if (Math.abs(rect.width - last.width) > 0.5) return; // reflow from a width change
      if (Math.abs(rect.height - shown) < 0.5) return;
      if (this.hasAttribute('no-animate') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const style = getComputedStyle(this);
      const duration = parseFloat(style.getPropertyValue('--_resize-duration')) || 280;
      const easing = style.getPropertyValue('--_resize-easing').trim() || 'ease-out';
      const anim = this._card.animate(
        [{ height: `${shown}px` }, { height: `${rect.height}px` }],
        { duration, easing },
      );
      this._anim = anim;
      const done = () => { if (this._anim === anim) this._anim = null; };
      anim.onfinish = done;
      anim.oncancel = done;
    }

    /** Empty header / footer areas take no space. */
    _onSlotChange() {
      this._headerBox.hidden = this._headerSlot.assignedElements().length === 0;
      this._footerBox.hidden = this._footerSlot.assignedElements().length === 0;
      this._updateGlowColor();
      this._fitCorners();
    }

    /**
     * Nesting rule for the corners, with --kakao-card-corner-fit: 1 (off by
     * default: the card keeps its radius). A corner gets (button radius + the
     * button's distance to the card's edge) only when a filled button (not
     * ghost) of this card, in the header, body or footer, sits right in it, so
     * the two curves are concentric. Measured, so it follows the button's
     * size, alignment and wrapping; the dialog does the same for its footer.
     */
    _fitCorners() {
      const card = this._card;
      const corners = { tl: null, tr: null, bl: null, br: null };
      const on = parseFloat(getComputedStyle(this).getPropertyValue('--_corner-fit')) === 1;
      if (on && card.offsetWidth) {
        const box = card.getBoundingClientRect();
        const scale = box.width / card.offsetWidth || 1; // a running animation may scale the card
        const cs = getComputedStyle(card);
        // Where a button in a corner sits: the padding inside the border.
        const inset = {
          top: parseFloat(cs.paddingTop) + parseFloat(cs.borderTopWidth),
          left: parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth),
          right: parseFloat(cs.paddingRight) + parseFloat(cs.borderRightWidth),
          bottom: parseFloat(cs.paddingBottom) + parseFloat(cs.borderBottomWidth),
        };
        const near = (a, b) => Math.abs(a - b) <= 1.5;
        this.querySelectorAll('kakao-button').forEach((btn) => {
          if (btn.parentElement.closest('kakao-card') !== this) return; // a nested card's own
          // A ghost button has no fill, so there is no shape for the corner to follow.
          if (btn.getAttribute('variant') === 'ghost') return;
          const face = btn.querySelector('.kakao-button-inner') || btn;
          const r = face.getBoundingClientRect();
          if (!r.width) return;
          const atTop = near((r.top - box.top) / scale, inset.top);
          const atBottom = near((box.bottom - r.bottom) / scale, inset.bottom);
          const atLeft = near((r.left - box.left) / scale, inset.left);
          const atRight = near((box.right - r.right) / scale, inset.right);
          if (!(atTop || atBottom) || !(atLeft || atRight)) return;
          const fs = getComputedStyle(face);
          // The radius as drawn: CSS caps a corner at half the shorter side.
          const half = Math.min(face.offsetWidth, face.offsetHeight) / 2;
          const radiusOf = (v) => Math.min(half, v.trim().endsWith('%')
            ? (half * 2 * parseFloat(v)) / 100
            : parseFloat(v) || 0);
          const fit = (key, prop, x, y) => {
            const rad = radiusOf(fs[prop]);
            corners[key] = `${rad + x}px ${rad + y}px`;
          };
          if (atTop && atLeft) fit('tl', 'borderTopLeftRadius', inset.left, inset.top);
          if (atTop && atRight) fit('tr', 'borderTopRightRadius', inset.right, inset.top);
          if (atBottom && atLeft) fit('bl', 'borderBottomLeftRadius', inset.left, inset.bottom);
          if (atBottom && atRight) fit('br', 'borderBottomRightRadius', inset.right, inset.bottom);
        });
      }
      Object.entries(corners).forEach(([corner, radius]) => {
        if (radius == null) card.style.removeProperty(`--_corner-${corner}`);
        else card.style.setProperty(`--_corner-${corner}`, radius);
      });
    }

    /* --------------------------- Form wrapper ----------------------------- */

    _forwardFormAttrs(wrap) {
      const isKakao = wrap.localName === 'kakao-form';
      CARD_FORM_ATTRS.forEach((attr) => {
        if (attr === 'no-summary' && !isKakao) return;
        const val = this.getAttribute(attr);
        if (val != null) wrap.setAttribute(attr, val);
        else wrap.removeAttribute(attr);
      });
    }

    /**
     * When `form` is set, wraps the card itself in a light-DOM <kakao-form>
     * (when defined) or a plain <form> so slotted body fields and footer submit
     * buttons belong to one native form without breaking shadow slots.
     */
    _syncFormWrapper() {
      if (!this.isConnected || this._wrapping) return;
      if (!this.hasAttribute('form')) {
        if (this._formWrap && this._formWrap.contains(this)) {
          const wrap = this._formWrap;
          this._formWrap = null;
          const autoSummary = this.querySelector('kakao-error-summary[data-auto-summary]');
          if (autoSummary) autoSummary.remove();
          this._wrapping = true;
          try {
            wrap.before(this);
            wrap.remove();
          } finally {
            this._wrapping = false;
          }
        }
        return;
      }

      if (this._formWrap && this._formWrap.contains(this)) {
        this._forwardFormAttrs(this._formWrap);
        return;
      }

      // Already inside an enclosing <form>: never create a nested <form>.
      if (this.closest('form')) return;

      const hasKakaoForm = typeof customElements !== 'undefined' && !!customElements.get('kakao-form');
      const wrap = document.createElement(hasKakaoForm ? 'kakao-form' : 'form');
      if (hasKakaoForm) wrap.setAttribute('data-card-wrap', '');
      this._forwardFormAttrs(wrap);
      this._formWrap = wrap;
      const parent = this.parentNode;
      const next = this.nextSibling;
      this._wrapping = true;
      try {
        // Put the card into the wrapper BEFORE inserting the wrapper into the
        // document so <kakao-form>.connectedCallback() sees the card immediately.
        wrap.append(this);
        parent.insertBefore(wrap, next);
      } finally {
        this._wrapping = false;
      }

      // If form.js loads after card.js, upgrade our plain <form> wrapper in place.
      if (!hasKakaoForm && !this._watchingFormDef && typeof customElements !== 'undefined' && typeof customElements.whenDefined === 'function') {
        this._watchingFormDef = true;
        customElements.whenDefined('kakao-form').then(() => {
          if (!this.isConnected || !this.hasAttribute('form') || !this._formWrap || this._formWrap.tagName !== 'FORM') return;
          const plain = this._formWrap;
          const kf = document.createElement('kakao-form');
          kf.setAttribute('data-card-wrap', '');
          this._forwardFormAttrs(kf);
          this._formWrap = kf;
          const p = plain.parentNode;
          const n = plain.nextSibling;
          this._wrapping = true;
          try {
            kf.append(plain);
            p.insertBefore(kf, n);
          } finally {
            this._wrapping = false;
          }
        });
      }
    }

    /**
     * Glow colour for a card without a footer button: the colour of the last
     * theme change, only with theme-glow. A footer button keeps deciding
     * through the page CSS, and no-glow wins over both.
     */
    _updateGlowColor() {
      if (this.hasAttribute('no-glow') || !this.hasAttribute('theme-glow')) {
        this.style.removeProperty('--kakao-card-glow-color');
        return;
      }
      const hasButton = this.querySelector('kakao-button[slot="footer"], [slot="footer"] > kakao-button:first-child');
      if (!hasButton && this._themeColor) {
        this.style.setProperty('--kakao-card-glow-color', this._themeColor);
      } else {
        this.style.removeProperty('--kakao-card-glow-color');
      }
    }
  }

  if (typeof KakaoComponents !== 'undefined') {
    KakaoComponents.register('kakao-card', {
      triggers: [],
      reactions: { 'theme-change': 'glow color' },
    });
  }

  /** The first frame (see FIRST_FRAME), for tools/export-first-frames.js. */
  KakaoCard.firstFrame = () => FIRST_FRAME.trim();

  customElements.define(TAG_NAME, KakaoCard);
})();
