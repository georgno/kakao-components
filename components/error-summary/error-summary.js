/**
 * <kakao-error-summary>
 * ============================================================================
 * The list of a form's errors at the top of the form, each one a link to its
 * field (the GOV.UK error summary pattern). It takes over the browser's error
 * bubbles: on submit it lists every invalid field, takes focus so a screen
 * reader reads it, and a link moves focus to the field. Drawn as a danger
 * <kakao-alert>. Vanilla JS, Shadow DOM, no deps; needs alert.js (load it
 * first).
 *
 * ----------------------------------------------------------------------------
 * CATALOG
 * ----------------------------------------------------------------------------
 *  for        A form's errors at its top, each linked to its field.
 *  not for    One message: kakao-alert; one field's error: its error attribute.
 *
 * ----------------------------------------------------------------------------
 * FILES
 * ----------------------------------------------------------------------------
 *  script     error-summary.js
 *  css        none
 *  requires   alert   (load these first, in this order)
 *  enhanced   none
 *
 * ----------------------------------------------------------------------------
 * USAGE
 * ----------------------------------------------------------------------------
 *   <script src="alert.js" defer><\/script>
 *   <script src="error-summary.js" defer><\/script>
 *
 *   <form id="signup">
 *     <kakao-error-summary></kakao-error-summary>   (inside the form)
 *     <kakao-text-input label="Name" name="name" required></kakao-text-input>
 *     …
 *   </form>
 *
 *   <kakao-error-summary for="signup"></kakao-error-summary>   (anywhere)
 *
 *   <kakao-error-summary>                          (around the form)
 *     <form>…</form>
 *   </kakao-error-summary>
 *
 *   Errors the page knows itself (a server reply):
 *   summary.show([{ field: 'email', message: 'That address is taken' },
 *                 { message: 'The server is busy, try again in a minute' }]);
 *   summary.clear();
 *
 * ----------------------------------------------------------------------------
 * WHICH FORM, WHICH FIELDS
 * ----------------------------------------------------------------------------
 * The form is the one named by `for` (an id), else the form the summary is
 * in, else the first form inside it. Its fields are form.elements: native
 * inputs, selects and textareas, and form-associated custom elements (the
 * kakao text input, textarea, select, combobox, checkbox, radio group, date
 * input …). Disabled fields and fieldsets are skipped; a native radio group
 * is listed once.
 *  invalid    validity.valid is false (ElementInternals for kakao fields), or
 *             a kakao field has an `error` attribute.
 *  label      `label` or aria-label on a kakao field; for a native field its
 *             aria-labelledby, aria-label, <label>, or the <legend> of the
 *             fieldset around a radio group; else placeholder or name.
 *  message    the field's `error` attribute, else its validationMessage (the
 *             browser's or the component's text).
 * Each listed field is also checked on its own, so the kakao fields mark
 * themselves (red, the message under them, the `invalid` attribute) until
 * they are valid again.
 * The errors are a two-column table, field | issue, one row per message:
 * fields with the same message share a row ("Name, Email | Please fill
 * out this field."), and each field name links to its own field. On a
 * narrow box (under 22rem) the issue drops below its field. Semantically it stays a list, not a <table>: a
 * screen reader hears "list, 3 items" and each item as one line, "Email:
 * That address is taken" (a hidden colon joins the cells), and every field
 * link is named by the field alone. A table would add column headers that
 * only repeat what the title says, cell-by-cell navigation nobody needs for
 * a handful of lines, and loses its role in some browsers once its cells are
 * restacked for narrow screens. A line from show() without a field or label
 * spans both columns; one with a label but no field shows the label unlinked.
 *
 * ----------------------------------------------------------------------------
 * BEHAVIOUR
 * ----------------------------------------------------------------------------
 *  - Submit: the browser's checks fire `invalid` on each bad field; the
 *    summary cancels them (no bubbles), lists the fields and takes focus.
 *    On a form with novalidate it runs the same checks on submit and cancels
 *    the submit when there are errors. A valid submit clears the summary.
 *  - Focus: shown by submit, validate() or show(), the box takes focus
 *    (tabindex="-1") and its inner alert has role="alert", so it is read out.
 *  - Links: a click (or Enter) focuses the field through its focus() (kakao
 *    fields forward it to their inner control; a radio group goes to the
 *    checked or first radio) and scrolls it, with its label, into view below
 *    the sticky header bar (--kakao-header-bar-rendered-height, or the page's
 *    scroll-padding-top) plus --kakao-error-summary-scroll-gap.
 *  - Updates: without `live` the list stays as it is until the next submit.
 *    With `live`, a field that becomes valid drops out of the list while the
 *    person types, and the box goes away once the last one is fixed. New
 *    errors are only added on submit.
 *  - Again: a submit while the list is open shakes the box slightly
 *    (--kakao-error-summary-wobble; none under reduced motion) as it takes
 *    focus again.
 *  - Submit buttons: while errors from the form's checks are open, the
 *    form's kakao-button submit buttons (also those outside it with
 *    form="id") get `blocked`: dimmed, still focusable and clickable, so a
 *    click explains itself. Lines from show() leave them as they are.
 *  - Closing: with `live`, once the last field is fixed the box folds away
 *    smoothly (--kakao-error-summary-duration; at once under reduced motion)
 *    and the buttons are back to normal.
 *  - Where: at the top of the form (an overview on a long form), or wrapped
 *    around the form's buttons so it opens right above the button that was
 *    pressed (a short form, a wizard step).
 *  - Reset: a form reset clears the summary.
 *
 * ----------------------------------------------------------------------------
 * ATTRIBUTES
 * ----------------------------------------------------------------------------
 *  for            Id of the form to watch.
 *  heading        Title of the box. Default "There is a problem with the
 *                 following fields".
 *  heading-level  Level of the title's heading element, 2 (default) to 6.
 *  live           Fixed fields drop out of the list as they are fixed.
 *  no-focus       Showing does not move focus (e.g. a summary on page load
 *                 that the page announces another way).
 *  has-errors     Set by the component while errors are shown (read only).
 *
 * ----------------------------------------------------------------------------
 * SLOTS
 * ----------------------------------------------------------------------------
 *  (default)    Content after the box, e.g. the wrapped form.
 *  description  Text between the title and the list.
 * The description keeps the box's spacing whatever the page's paragraph
 * styles say (its margin is reset with !important).
 *
 * ----------------------------------------------------------------------------
 * PROPERTIES
 * ----------------------------------------------------------------------------
 *  form                  The form it watches (or null).
 *  errors                The listed errors: [{ field, label, message }], one
 *                        per field (also when their row is shared).
 *
 * ----------------------------------------------------------------------------
 * METHODS
 * ----------------------------------------------------------------------------
 *  validate()            Checks the form now and shows or clears the
 *                        summary. Returns true when the form is valid.
 *  show(errors, options?)  options: { focus = true }. Shows the given errors instead: [{ field, message,
 *                        label }]. field is an element, an id or omitted (a
 *                        line without a link); label defaults to the field's.
 *  clear()               Empties and hides the summary.
 *
 * ----------------------------------------------------------------------------
 * STATIC
 * ----------------------------------------------------------------------------
 *  KakaoErrorSummary.texts  { heading, requiredPlural }: default words for every summary.
 *
 * ----------------------------------------------------------------------------
 * EVENTS (bubble, composed; also emitted as triggers)
 * ----------------------------------------------------------------------------
 *  error-summary-show    { errors }   the list was shown or changed.
 *  error-summary-clear   {}           the summary was emptied.
 *
 * ----------------------------------------------------------------------------
 * TRIGGERS
 * ----------------------------------------------------------------------------
 * Through KakaoComponents (shared/component-api.js):
 *  error-summary-show · error-summary-clear  The same details as the events.
 *
 * ----------------------------------------------------------------------------
 * CSS CUSTOM PROPERTIES (defaults in the settings block; edit on construction.html)
 * ----------------------------------------------------------------------------
 *  --kakao-error-summary-color                   title and list text: the danger
 *                                                colour mixed 72% into the text
 *                                                colour (the alert icon's tone),
 *                                                at least 5.3:1 on the tinted box
 *                                                in every theme
 *  --kakao-error-summary-link / -focus           field links (default: the text colour), focus ring
 *  --kakao-error-summary-line                    hairline between rows
 *  --kakao-error-summary-item-gap / -list-gap    space above and below a row's text, above the list
 *  --kakao-error-summary-column-gap / -field-max between the columns, widest field column
 *  --kakao-error-summary-space                   below the box, before slotted content
 *  --kakao-error-summary-scroll-gap              space kept above a field scrolled to
 *  --kakao-error-summary-wobble                  how far the box shakes on a repeated submit
 *  --kakao-error-summary-duration                the shake and the closing fold
 *  The box itself is a danger alert: --kakao-alert-* applies (set them on
 *  kakao-error-summary to change summaries only).
 *
 * Parts: alert, title, description, list, item, field, link, issue.
 *
 * Server-rendered: paste error-summary.frame.html (generated by
 * node tools/export-first-frames.js) inside the element: a declarative shadow
 * root, painted before the script runs and adopted on upgrade (no rebuild).
 * The error list, gathered from the form, appears on upgrade.
 *
 * force: a boolean attribute read only by the style checker
 * (tools/style-check.js). It marks this placement as a deliberate exception
 * to the style rules and has no effect in the browser.
 * ============================================================================
 */
(function () {
  'use strict';

  const TAG_NAME = 'kakao-error-summary';
  if (customElements.get(TAG_NAME)) return;

  const DEFAULT_TEXTS = Object.freeze({
    heading: 'There is a problem with the following fields',
    requiredPlural: 'Please fill out these fields.',
  });
  const DEFAULT_LABEL = 'This field';
  const DEFAULT_MESSAGE = 'Check this field.';
  const ENGLISH_FILL_OUT = /^(please\s+)?fill out this field\.?$/i;
  let texts = { ...DEFAULT_TEXTS };
  let customRequiredPlural = false;
  const instances = new Set();

  /* The first frame: the initial shadow markup, the one render source for the
     browser (TEMPLATE) and the server (tools/export-first-frames.js writes it to
     error-summary.frame.html, pasted into the element as a declarative shadow root). */
  const FIRST_FRAME = `
    <style>
      :host {
        /* @kakao-settings:start prefix=--kakao-error-summary- (written by construction.html, edit there) */
        --_link: var(--kakao-error-summary-link, color-mix(in srgb, var(--kakao-color-danger, #dc2626) 72%, var(--kakao-color-text, #18181b)));
        --_focus: var(--kakao-error-summary-focus, var(--kakao-color-focus, #2563eb));
        --_item-gap: var(--kakao-error-summary-item-gap, 0.375rem);
        --_list-gap: var(--kakao-error-summary-list-gap, 0.375rem);
        --_space: var(--kakao-error-summary-space, 1.25rem);
        --_scroll-gap: var(--kakao-error-summary-scroll-gap, 1rem);
        --_color: var(--kakao-error-summary-color, color-mix(in srgb, var(--kakao-color-danger, #dc2626) 72%, var(--kakao-color-text, #18181b)));
        --_line: var(--kakao-error-summary-line, color-mix(in srgb, var(--kakao-color-danger, #dc2626) 22%, transparent));
        --_column-gap: var(--kakao-error-summary-column-gap, 1rem);
        --_field-max: var(--kakao-error-summary-field-max, 40%);
        --_summary-shake: var(--kakao-error-summary-wobble, 4px);
        --_summary-motion: var(--kakao-error-summary-duration, var(--kakao-motion-duration, 320ms));
        /* @kakao-settings:end */
        display: block;
      }
      :host([hidden]) { display: none; }

      .box { display: block; border-radius: var(--kakao-alert-radius, var(--kakao-radius-md, 10px)); }
      .box[hidden] { display: none; }
      .box:focus { outline: none; }
      .box:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
      :host([data-wraps]) .box { margin-bottom: var(--_space); }

      .title { margin: 0; font: inherit; font-weight: var(--kakao-alert-title-weight, 600); color: var(--_color); }
      .description { display: block; margin-top: 0.25em; }
      .description[hidden] { display: none; }
      /* Normal page declarations beat ::slotted, so a page rule like
         "p { margin: 1rem 0 }" would push the list down. Only !important
         from the shadow tree wins over them. */
      ::slotted([slot="description"]) { margin: 0 !important; }

      /* The errors: each row shows the error message on top and its clickable
         field links right underneath in a smaller font size. DOM order stays
         field → sep → issue so screen readers read "Email: That …". */
      .table { margin-top: var(--_list-gap); }
      .list {
        display: flex;
        flex-direction: column;
        margin: 0;
        padding: 0;
        list-style: none;
        color: var(--_color);
      }
      .item {
        position: relative;
        display: flex;
        flex-direction: column;
        gap: 0.15rem;
        padding-block: var(--_item-gap);
      }
      .item:first-child { padding-top: 0; }
      .item:last-child { padding-bottom: 0; }
      .item + .item { border-top: 1px solid var(--_line); }
      .issue { order: -1; min-width: 0; }
      .field {
        font-size: 0.82em;
        font-weight: var(--kakao-alert-title-weight, 600);
        line-height: 1.35;
        min-width: 0;
      }
      /* Read between the two parts, so the line reads "Email: That …". */
      .sep {
        position: absolute;
        width: 1px; height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      .list a {
        color: var(--_link);
        text-decoration: underline;
        text-decoration-thickness: 1px;
        text-underline-offset: 0.18em;
        border-radius: var(--kakao-radius-xs, 4px);
      }
      .list a:hover { text-decoration-thickness: 2px; }
      .list a:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }

      .probe { position: absolute; display: none; margin-top: var(--_scroll-gap); }

      /* Submitted again with errors open: a small shake says "still these". */
      .box.wobble { animation: wobble var(--_summary-motion) var(--kakao-ease-standard, cubic-bezier(.2, 0, 0, 1)); }
      @keyframes wobble {
        0%, 100% { transform: translateX(0); }
        18% { transform: translateX(calc(var(--_summary-shake) * -1)); }
        40% { transform: translateX(calc(var(--_summary-shake) * 0.75)); }
        62% { transform: translateX(calc(var(--_summary-shake) * -0.4)); }
        82% { transform: translateX(calc(var(--_summary-shake) * 0.15)); }
      }
      @media (prefers-reduced-motion: reduce) {
        .box.wobble { animation: none; }
      }

      @media (forced-colors: active) {
        .list a { color: LinkText; }
        .title, .list { color: CanvasText; }
        .item + .item { border-top-color: CanvasText; }
        .box:focus-visible, .list a:focus-visible { outline-color: Highlight; }
      }
    </style>
    <kakao-alert class="box" part="alert" tone="danger" duration="0" tabindex="-1" hidden>
      <div slot="title" class="title-wrap"><h2 class="title" part="title"></h2></div>
      <div class="description" part="description" hidden><slot name="description"></slot></div>
      <div class="table"><ul class="list" part="list"></ul></div>
    </kakao-alert>
    <span class="probe" aria-hidden="true"></span>
    <slot class="content"></slot>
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

  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /** "320ms" or "0.3s" as milliseconds. */
  const parseDuration = (v) => {
    const m = /^\s*([\d.]+)\s*(ms|s)\s*$/.exec(v || '');
    return m ? parseFloat(m[1]) * (m[2] === 's' ? 1000 : 1) : 0;
  };
  const isCustom = (el) => el.localName.includes('-');
  const clean = (text) => String(text || '').replace(/\s+/g, ' ').trim();

  /** Visible text of a label, without the text of controls nested in it. */
  function textOf(node) {
    if (!node) return '';
    const copy = node.cloneNode(true);
    copy.querySelectorAll('input, select, textarea, button, [aria-hidden="true"]').forEach((n) => n.remove());
    return clean(copy.textContent).replace(/\s*\*$/, '');
  }

  function labelOf(field) {
    const attr = (name) => clean(field.getAttribute(name));
    if (isCustom(field) && attr('label')) return attr('label');
    const by = attr('aria-labelledby');
    if (by) {
      const text = clean(by.split(/\s+/).map((id) => textOf(document.getElementById(id))).join(' '));
      if (text) return text;
    }
    if (attr('aria-label')) return attr('aria-label');
    if (field.type === 'radio') {
      const legend = field.closest('fieldset') && field.closest('fieldset').querySelector('legend');
      if (legend) return textOf(legend);
    }
    let labels = field.labels ? Array.from(field.labels) : [];
    if (!labels.length && field.id) labels = Array.from(document.querySelectorAll(`label[for="${CSS.escape(field.id)}"]`));
    if (labels.length) return textOf(labels[0]);
    return attr('placeholder') || attr('name');
  }

  function isInvalid(field) {
    if (isCustom(field) && clean(field.getAttribute('error'))) return true;
    if (field.validity) return !field.validity.valid;
    try { return field.matches(':invalid'); } catch (e) { return false; }
  }

  function messageOf(field) {
    return (isCustom(field) && clean(field.getAttribute('error')))
      || clean(field.validationMessage)
      || DEFAULT_MESSAGE;
  }

  class KakaoErrorSummary extends HTMLElement {
    static get texts() { return { ...texts }; }
    static set texts(value) {
      customRequiredPlural = !!(value && Object.prototype.hasOwnProperty.call(value, 'requiredPlural') && value.requiredPlural != null);
      texts = { ...DEFAULT_TEXTS, ...(value || {}) };
      instances.forEach((el) => {
        el._renderHeading();
        if (el._errors.length) el._render(el._errors, false);
      });
    }

    static get observedAttributes() { return ['for', 'heading', 'heading-level']; }

    constructor() {
      super();
      // A declarative shadow root (the server pasted the frame) is already attached:
      // adopt it. Otherwise, or if it is not our frame, build it.
      let shadow = this.shadowRoot;
      const adopted = !!shadow && !!shadow.querySelector('kakao-alert.box');
      if (!adopted) {
        shadow = shadow || this.attachShadow({ mode: 'open' });
        shadow.replaceChildren(TEMPLATE.content.cloneNode(true));
      }
      if (adopted) replaySlots(shadow);
      this._box = shadow.querySelector('.box');
      this._titleWrap = shadow.querySelector('.title-wrap');
      this._list = shadow.querySelector('.list');
      this._description = shadow.querySelector('.description');
      this._descSlot = shadow.querySelector('slot[name="description"]');
      this._content = shadow.querySelector('slot.content');
      this._probe = shadow.querySelector('.probe');

      this._errors = [];
      this._auto = false;      // the list came from the form, not show()
      this._form = null;
      this._pending = false;

      this._descSlot.addEventListener('slotchange', () => {
        this._description.hidden = this._descSlot.assignedNodes().length === 0;
      });
      this._content.addEventListener('slotchange', () => this._syncWraps());
      this._list.addEventListener('click', (e) => this._onLinkClick(e));

      this._onInvalid = (e) => {
        e.preventDefault();          // no browser bubble; the summary says it
        if (this._marking || this._pending) return;
        this._pending = true;
        queueMicrotask(() => { this._pending = false; this.validate(); });
      };
      this._onSubmit = (e) => {
        if (e.defaultPrevented) return;
        const form = e.target;
        const submitter = e.submitter;
        // formnovalidate skips the checks; a validating form only gets here
        // once the browser found it valid.
        if ((submitter && submitter.formNoValidate) || !form.noValidate) { this.clear(); return; }
        if (!this.validate()) e.preventDefault();
      };
      this._onReset = () => this.clear();
      this._onEdit = () => {
        if (!this.hasAttribute('live') || !this._auto || !this._errors.length) return;
        cancelAnimationFrame(this._raf);
        this._raf = requestAnimationFrame(() => this._prune());
      };
    }

    connectedCallback() {
      instances.add(this);
      if (!customElements.get('kakao-alert')) {
        console.warn('kakao-error-summary: load alert.js (kakao-alert) for the summary to render.');
      }
      this._renderHeading();
      this._syncWraps();
      // A form inside the summary may be parsed after it; wait a turn.
      queueMicrotask(() => this._attach());
    }

    disconnectedCallback() {
      instances.delete(this);
      this._detach();
      cancelAnimationFrame(this._raf);
    }

    attributeChangedCallback(name, oldValue, newValue) {
      if (oldValue === newValue) return;
      if (name === 'for') { if (this.isConnected) this._attach(); return; }
      this._renderHeading();
    }

    /* ------------------------------ API ------------------------------- */

    get form() { return this._form; }

    get errors() {
      return this._errors.map(({ field, label, message }) => ({ field, label, message }));
    }

    validate() {
      if (!this._form) this._attach();
      const errors = this._form ? this._collect(this._form) : [];
      if (!errors.length) { this.clear(); return true; }
      this._markFields(errors);
      const again = !this._box.hidden && !this._collapsing;
      this._auto = true;
      this._render(errors, !this.hasAttribute('no-focus'));
      if (again) this._wobble();
      return false;
    }

    show(list, { focus = true } = {}) {
      const errors = (Array.isArray(list) ? list : []).map((item) => {
        let field = item && item.field;
        if (typeof field === 'string') field = document.getElementById(field);
        if (!(field instanceof Element)) field = null;
        const message = clean(item && item.message) || (field ? messageOf(field) : '');
        const label = item && item.label != null ? clean(item.label) : (field ? labelOf(field) : '');
        return { field, label, message };
      }).filter((e) => e.message || e.label);
      if (!errors.length) { this.clear(); return; }
      this._auto = false;
      this._render(errors, focus && !this.hasAttribute('no-focus'));
    }

    clear() {
      const had = this._errors.length > 0;
      this._stopCollapse();
      this._errors = [];
      this._list.replaceChildren();
      this._box.hidden = true;
      this.removeAttribute('has-errors');
      this._syncBlocked();
      if (had) this._dispatch('error-summary-clear', {});
    }

    /* ---------------------------- Form wiring -------------------------- */

    _findForm() {
      const id = this.getAttribute('for');
      if (id) {
        const el = document.getElementById(id);
        return el instanceof HTMLFormElement ? el : null;
      }
      return this.closest('form') || this.querySelector('form');
    }

    _attach() {
      const form = this._findForm();
      if (form === this._form) return;
      this._detach();
      this._form = form;
      if (!form) return;
      form.addEventListener('invalid', this._onInvalid, true);
      form.addEventListener('submit', this._onSubmit);
      form.addEventListener('reset', this._onReset);
      form.addEventListener('input', this._onEdit, true);
      form.addEventListener('change', this._onEdit, true);
    }

    _detach() {
      const form = this._form;
      if (!form) return;
      form.removeEventListener('invalid', this._onInvalid, true);
      form.removeEventListener('submit', this._onSubmit);
      form.removeEventListener('reset', this._onReset);
      form.removeEventListener('input', this._onEdit, true);
      form.removeEventListener('change', this._onEdit, true);
      if (this._blocked) this._blocked.forEach((b) => b.removeAttribute('blocked'));
      this._blocked = new Set();
      this._form = null;
    }

    /**
     * Each listed field gets its own check, so it marks itself as a submit
     * would (kakao fields: red, with the message under them, the `invalid`
     * attribute). Its invalid event is not a new round of validation here.
     */
    _markFields(errors) {
      this._marking = true;
      try {
        errors.forEach(({ field }) => { if (field && typeof field.checkValidity === 'function') field.checkValidity(); });
      } finally {
        this._marking = false;
      }
    }

    _collect(form) {
      const errors = [];
      const radios = new Set();
      for (const field of Array.from(form.elements)) {
        if (field.localName === 'fieldset' || field.localName === 'button' || field.localName === 'output') continue;
        if (field.disabled || field.matches(':disabled')) continue;
        if (field.type === 'radio' && field.name) {
          const key = field.name;
          if (radios.has(key)) continue;
          if (!isInvalid(field)) continue;
          radios.add(key);
          // Link to the checked radio, or the first one, of the group.
          const group = Array.from(form.elements).filter((f) => f.type === 'radio' && f.name === key);
          const target = group.find((r) => r.checked) || group[0];
          errors.push({ field: target, label: labelOf(target), message: messageOf(target) });
          continue;
        }
        if (!isInvalid(field)) continue;
        errors.push({ field, label: labelOf(field), message: messageOf(field) });
      }
      return errors;
    }

    /** live: drops fields that are valid now; never adds new ones. */
    _prune() {
      const left = this._errors.filter((e) => e.field && e.field.isConnected && isInvalid(e.field))
        .map((e) => ({ ...e, message: messageOf(e.field) }));
      if (!left.length) { this._collapse(); return; }
      const changed = left.length !== this._errors.length
        || left.some((e, i) => e.message !== this._errors[i].message);
      if (changed) this._render(left, false);
    }

    /* ---------------------------- Rendering --------------------------- */

    _renderHeading() {
      const raw = parseInt(this.getAttribute('heading-level'), 10);
      const level = raw >= 2 && raw <= 6 ? raw : 2;
      let title = this._titleWrap.firstElementChild;
      if (title.localName !== `h${level}`) {
        const next = document.createElement(`h${level}`);
        next.className = 'title';
        next.setAttribute('part', 'title');
        title.replaceWith(next);
        title = next;
      }
      title.textContent = this.getAttribute('heading') || texts.heading || DEFAULT_TEXTS.heading;
    }

    _render(errors, focus) {
      this._stopCollapse();
      this._errors = errors;
      // Fields with the same message share a row: "Name, Email: Please fill
      // out this field." Each name stays its own link. A line about the form
      // (no field, no label) is a row of its own.
      const rows = [];
      const byMessage = new Map();
      errors.forEach((error, index) => {
        const entry = { error, index };
        if ((!error.label && !error.field) || !error.message) { rows.push([entry]); return; }
        const row = byMessage.get(error.message);
        if (row) { row.push(entry); return; }
        const fresh = [entry];
        byMessage.set(error.message, fresh);
        rows.push(fresh);
      });
      const items = rows.map((row) => {
        const { error } = row[0];
        const li = document.createElement('li');
        li.className = 'item';
        li.setAttribute('part', 'item');
        const allValueMissing = row.length > 1 && row.every(({ error: e }) =>
          e.field && !(isCustom(e.field) && clean(e.field.getAttribute('error'))) && e.field.validity && e.field.validity.valueMissing
        );
        const rowMessage = allValueMissing && (customRequiredPlural || ENGLISH_FILL_OUT.test(error.message)) && texts.requiredPlural
          ? texts.requiredPlural
          : error.message;
        const issue = document.createElement('span');
        issue.className = 'issue';
        issue.setAttribute('part', 'issue');
        issue.textContent = rowMessage;
        if (!error.label && !error.field) {
          // A line about the form, not a field: it spans both columns.
          issue.classList.add('whole');
          li.append(issue);
          return li;
        }
        const field = document.createElement('span');
        field.className = 'field';
        field.setAttribute('part', 'field');
        let name = '';
        row.forEach(({ error: e, index }, i) => {
          if (i) field.append(', ');
          name = e.label || DEFAULT_LABEL;
          if (e.field) {
            const a = document.createElement('a');
            a.setAttribute('part', 'link');
            a.href = e.field.id ? `#${e.field.id}` : '#';
            a.dataset.index = String(index);
            a.textContent = name;
            field.append(a);
          } else {
            field.append(name);
          }
        });
        li.append(field);
        if (error.message) {
          // "Plan: Choose a plan", but "Where from? Choose one" after a question.
          const sep = document.createElement('span');
          sep.className = 'sep';
          sep.textContent = /[?!.:]$/.test(name) ? ' ' : ': ';
          li.append(sep, issue);
        }
        return li;
      });
      this._list.replaceChildren(...items);
      this._box.hidden = false;
      this.setAttribute('has-errors', '');
      this._syncBlocked();
      if (focus) this._focusBox();
      this._dispatch('error-summary-show', { errors: this.errors });
    }

    /* ------------------------ Motion and the button ------------------------ */

    /** The shake on a repeated submit (none under reduced motion, by CSS). */
    _wobble() {
      const box = this._box;
      if (!this._onWobbleEnd) {
        // One listener, for the box's own shake only (not animations inside it).
        this._onWobbleEnd = (e) => { if (e.target === box && e.animationName === 'wobble') box.classList.remove('wobble'); };
        box.addEventListener('animationend', this._onWobbleEnd);
      }
      box.classList.remove('wobble');
      void box.offsetWidth; // restart it when it is still running
      box.classList.add('wobble');
    }

    /**
     * The last error is fixed (live): the box folds away, and what it wraps
     * (the buttons) moves up with it. At once under reduced motion.
     */
    _collapse() {
      const box = this._box;
      const ms = parseDuration(getComputedStyle(this).getPropertyValue('--_summary-motion'));
      if (box.hidden || reducedMotion() || !ms || typeof box.animate !== 'function') { this.clear(); return; }
      if (this._collapsing) return;
      const from = getComputedStyle(box);
      box.style.overflow = 'hidden';
      this._collapsing = box.animate([
        { height: `${box.getBoundingClientRect().height}px`, marginBottom: from.marginBottom, opacity: 1 },
        { height: '0px', marginBottom: '0px', opacity: 0 },
      ], { duration: ms, easing: 'cubic-bezier(.2, 0, 0, 1)', fill: 'forwards' });
      this._syncBlocked();
      this._collapsing.onfinish = () => this.clear();
    }

    _stopCollapse() {
      if (!this._collapsing) return;
      const anim = this._collapsing;
      this._collapsing = null;
      anim.onfinish = null;
      anim.cancel();
      this._box.style.overflow = '';
    }

    /**
     * While errors from the form's own checks are open (not lines from
     * show()), its kakao-button submit buttons are `blocked`: dimmed, still
     * usable. A click submits, the summary shakes and takes focus again.
     */
    _syncBlocked() {
      const on = this._auto && this._errors.length > 0 && !this._collapsing;
      const now = new Set(on ? this._submitButtons() : []);
      (this._blocked || new Set()).forEach((b) => { if (!now.has(b)) b.removeAttribute('blocked'); });
      now.forEach((b) => b.setAttribute('blocked', ''));
      this._blocked = now;
    }

    _submitButtons() {
      const form = this._form;
      if (!form) return [];
      const own = Array.from(form.querySelectorAll('kakao-button[type="submit"]'));
      const outside = form.id
        ? Array.from(document.querySelectorAll(`kakao-button[type="submit"][form="${CSS.escape(form.id)}"]`))
        : [];
      return own.concat(outside.filter((b) => !own.includes(b)));
    }

    _syncWraps() {
      const wraps = this._content.assignedNodes().some((n) => n.nodeType === 1 || clean(n.textContent));
      this.toggleAttribute('data-wraps', wraps);
    }

    _focusBox() {
      this._box.focus({ preventScroll: true });
      this._scrollTo(this._box);
    }

    _onLinkClick(e) {
      const a = e.target.closest('a[data-index]');
      if (!a) return;
      e.preventDefault();
      const error = this._errors[Number(a.dataset.index)];
      if (!error || !error.field || !error.field.isConnected) return;
      const field = error.field;
      field.focus({ preventScroll: true });
      // A native field shows its label above it; keep that in view too.
      let top = field;
      const label = !isCustom(field) && field.labels && field.labels[0];
      const legend = field.type === 'radio' && field.closest('fieldset');
      if (legend) top = legend;
      else if (label && label.getBoundingClientRect().top < field.getBoundingClientRect().top) top = label;
      this._scrollTo(top, field);
    }

    /**
     * Unless `el` (down to `end`) is already in view, scrolls so it sits below
     * the sticky header bar plus the scroll gap.
     */
    _scrollTo(el, end = el) {
      const root = getComputedStyle(document.documentElement);
      const bar = parseFloat(root.getPropertyValue('--kakao-header-bar-rendered-height')) || 0;
      const padding = parseFloat(root.scrollPaddingTop) || 0;
      const gap = parseFloat(getComputedStyle(this._probe).marginTop) || 0;
      const offset = Math.max(bar, padding) + gap;
      const rect = el.getBoundingClientRect();
      const bottom = Math.max(rect.bottom, end.getBoundingClientRect().bottom);
      const fits = rect.top >= offset && bottom <= window.innerHeight - gap;
      if (fits) return;
      window.scrollTo({
        top: Math.max(0, window.scrollY + rect.top - offset),
        behavior: reducedMotion() ? 'auto' : 'smooth',
      });
    }

    _dispatch(name, detail) {
      this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }));
      if (typeof KakaoComponents !== 'undefined') KakaoComponents.emit(this, name, detail);
    }
  }

  KakaoErrorSummary.DEFAULT_TEXTS = DEFAULT_TEXTS;
  /** The first frame (see FIRST_FRAME), for tools/export-first-frames.js. */
  KakaoErrorSummary.firstFrame = () => FIRST_FRAME.trim();

  window.KakaoErrorSummary = KakaoErrorSummary;
  customElements.define(TAG_NAME, KakaoErrorSummary);

  if (typeof KakaoComponents !== 'undefined') {
    KakaoComponents.register(TAG_NAME, {
      triggers: ['error-summary-show', 'error-summary-clear'],
    });
  }
})();
