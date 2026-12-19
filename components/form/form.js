/**
 * <kakao-form>
 * ============================================================================
 * A light-DOM form wrapper: consistent vertical field spacing, a trailing
 * <footer> actions row, optional automatic <kakao-error-summary>, dirty-state
 * tracking, FormData / values helpers, server error mapping (setErrors) and a
 * cancelable validated form-submit event. Enhances an existing server-rendered
 * <form> child (such as Yii2 ActiveForm) or wraps its children in a real
 * <form> so native form ownership always works. Vanilla JS, Light DOM, no deps.
 *
 * ----------------------------------------------------------------------------
 * CATALOG
 * ----------------------------------------------------------------------------
 *  for        A form with field spacing, an actions footer, dirty tracking and server errors.
 *  not for    Generic vertical spacing without a form: kakao-flow; a content box: kakao-card.
 *
 * ----------------------------------------------------------------------------
 * FILES
 * ----------------------------------------------------------------------------
 *  script     form.js
 *  css        form.css   (light DOM: load it in the page head)
 *  requires   error-summary
 *  enhanced   none
 *
 * ----------------------------------------------------------------------------
 * USAGE
 * ----------------------------------------------------------------------------
 *   <link rel="stylesheet" href="form.css">
 *   <script src="form.js" defer><\/script>
 *
 *   <kakao-form action="/account" method="post">
 *     <kakao-text-input label="Full name" name="name" required></kakao-text-input>
 *     <kakao-text-input label="Email" name="email" type="email" required></kakao-text-input>
 *     <footer>
 *       <kakao-button type="reset" label="Reset" variant="ghost"></kakao-button>
 *       <kakao-button type="submit" label="Save" data-end></kakao-button>
 *     </footer>
 *   </kakao-form>
 *
 *   Enhancing a server-rendered <form> (e.g. Yii2 ActiveForm):
 *   <kakao-form>
 *     <form action="/account" method="post">…</form>
 *   </kakao-form>
 *
 * ----------------------------------------------------------------------------
 * ATTRIBUTES
 * ----------------------------------------------------------------------------
 *  action        Mirrored onto the inner <form>.
 *  method        Mirrored onto the inner <form>.
 *  enctype       Mirrored onto the inner <form>.
 *  target        Mirrored onto the inner <form>.
 *  name          Mirrored onto the inner <form>.
 *  novalidate    Boolean. Mirrored onto the inner <form>.
 *  autocomplete  Mirrored onto the inner <form>.
 *  no-summary    Boolean. Disable the built-in <kakao-error-summary live>
 *                (normally placed in the footer beside the submit button; any
 *                <kakao-error-summary> you place yourself also overrides it).
 *  data-dirty    Set by the component while any field differs from its initial value.
 *  hidden        Not shown.
 *
 * ----------------------------------------------------------------------------
 * PROPERTIES
 * ----------------------------------------------------------------------------
 *  form          The inner native <form> element (read only).
 *  formData      A fresh FormData snapshot of the form (read only).
 *  values        Plain object of the form's values; repeated names become arrays (read only).
 *  dirty         Boolean: true while any field differs from its initial value (read only).
 *
 * ----------------------------------------------------------------------------
 * METHODS
 * ----------------------------------------------------------------------------
 *  submit()                  Submits the inner form directly (native submit).
 *  requestSubmit(submitter)  Requests submission with validation, as a submit click does.
 *  reset()                   Resets the inner form, clears errors and dirty state.
 *  checkValidity()           Checks constraint validity on the inner form.
 *  reportValidity()          Reports constraint validity on the inner form.
 *  setErrors(map)            Maps { fieldName: message } onto fields' error attributes and the summary.
 *  clearErrors()             Clears errors set by setErrors() and clears the summary.
 *  markClean()               Snapshots the current values as the clean baseline (dirty = false).
 *
 * ----------------------------------------------------------------------------
 * EVENTS (bubble, composed)
 * ----------------------------------------------------------------------------
 *  form-submit        { formData, values, submitter }  cancelable; fires on valid submit
 *  form-dirty-change  { dirty }                        dirty state changed
 *  form-reset         {}                               the form was reset
 *
 * ----------------------------------------------------------------------------
 * SLOTS
 * ----------------------------------------------------------------------------
 * None: light DOM. Put fields directly inside <kakao-form> (or inside a single
 * <form> child) and an optional trailing <footer> for the submit / action row.
 * Mark trailing buttons (or a wrapper around them) with data-end to push them
 * to the inline end of the footer.
 *
 * ----------------------------------------------------------------------------
 * CSS CUSTOM PROPERTIES (defaults in the settings block in form.css; edit on construction.html)
 * ----------------------------------------------------------------------------
 *  --kakao-form-gap / -actions-gap / -actions-padding-top
 *
 * force: a boolean attribute read only by the style checker
 * (tools/style-check.js). It marks this placement as a deliberate exception
 * to the style rules and has no effect in the browser.
 * ============================================================================
 */
(function () {
  'use strict';

  const TAG_NAME = 'kakao-form';
  if (customElements.get(TAG_NAME)) return;

  const FORM_ATTRS = ['action', 'method', 'enctype', 'target', 'name', 'novalidate', 'autocomplete'];

  function formValues(form) {
    const out = {};
    if (!form || typeof FormData === 'undefined') return out;
    for (const [k, v] of new FormData(form).entries()) {
      if (Object.prototype.hasOwnProperty.call(out, k)) {
        if (Array.isArray(out[k])) out[k].push(v);
        else out[k] = [out[k], v];
      } else {
        out[k] = v;
      }
    }
    return out;
  }

  function formSnapshot(form) {
    if (!form || typeof FormData === 'undefined') return '';
    const pairs = [];
    for (const [k, v] of new FormData(form).entries()) {
      pairs.push([k, typeof v === 'string' ? v : (v && v.name ? `file:${v.name}:${v.size}` : '')]);
    }
    return JSON.stringify(pairs);
  }

  class KakaoForm extends HTMLElement {
    static get observedAttributes() {
      return [...FORM_ATTRS, 'no-summary'];
    }

    constructor() {
      super();
      this._form = null;
      this._createdForm = false;
      this._ownAttrs = new Set();
      this._autoSummary = null;
      this._autoNoValidate = false;
      this._serverErrors = new Map();
      this._initial = '';
      this._dirty = false;
      this._ready = false;

      this._onReady = () => this._setup();
      this._onSubmit = (e) => this._handleSubmit(e);
      this._onReset = () => this._handleReset();
      this._onEdit = (e) => this._handleEdit(e);
    }

    connectedCallback() {
      this.addEventListener('submit', this._onSubmit);
      this.addEventListener('reset', this._onReset);
      this.addEventListener('input', this._onEdit);
      this.addEventListener('change', this._onEdit);
      if (document.readyState === 'loading' && !this.firstChild) {
        document.addEventListener('DOMContentLoaded', this._onReady, { once: true });
      } else {
        this._setup();
      }
    }

    disconnectedCallback() {
      this.removeEventListener('submit', this._onSubmit);
      this.removeEventListener('reset', this._onReset);
      this.removeEventListener('input', this._onEdit);
      this.removeEventListener('change', this._onEdit);
      document.removeEventListener('DOMContentLoaded', this._onReady);
    }

    attributeChangedCallback(name, oldValue, newValue) {
      if (oldValue === newValue || !this._form) return;
      if (name === 'no-summary') {
        this._syncSummary();
        return;
      }
      if (FORM_ATTRS.includes(name)) this._mirrorAttr(name, true);
    }

    /* ---------------------------- Public API ---------------------------- */

    get form() {
      if (!this._form) this._setup();
      return this._form;
    }

    get formData() {
      const form = this.form;
      return form && typeof FormData !== 'undefined' ? new FormData(form) : null;
    }

    get values() {
      return formValues(this.form);
    }

    get dirty() {
      return this._dirty;
    }

    submit() {
      const form = this.form;
      if (form) form.submit();
    }

    requestSubmit(submitter) {
      const form = this.form;
      if (!form) return;
      if (typeof form.requestSubmit === 'function') {
        if (submitter) form.requestSubmit(submitter);
        else form.requestSubmit();
      } else {
        form.submit();
      }
    }

    reset() {
      const form = this.form;
      this.clearErrors();
      if (form) form.reset();
    }

    checkValidity() {
      const form = this.form;
      return form ? form.checkValidity() : true;
    }

    reportValidity() {
      const form = this.form;
      return form ? form.reportValidity() : true;
    }

    markClean() {
      this._initial = formSnapshot(this._form);
      this._setDirty(false);
    }

    /**
     * Maps { fieldName: message } onto matching controls and refreshes the
     * form's <kakao-error-summary> if present. Keys without a matching control
     * (e.g. "_form") are shown as form-level messages in the summary.
     */
    setErrors(map) {
      this.clearErrors();
      const form = this.form;
      if (!form || !map || typeof map !== 'object') return;
      const summaryItems = [];
      const elements = Array.from(form.elements || []);
      for (const [key, raw] of Object.entries(map)) {
        const message = Array.isArray(raw) ? String(raw[0] ?? '') : String(raw ?? '');
        if (!message) continue;
        const field = elements.find((el) => el.name === key || (el.getAttribute && el.getAttribute('name') === key) || el.id === key);
        if (field) {
          if (field.localName && field.localName.startsWith('kakao-')) {
            field.setAttribute('error', message);
            this._serverErrors.set(field, 'attr');
          } else if (typeof field.setCustomValidity === 'function') {
            field.setCustomValidity(message);
            this._serverErrors.set(field, 'native');
          }
          summaryItems.push({ field, message });
        } else {
          summaryItems.push({ message });
        }
      }
      const summary = this._summary();
      if (summary && typeof summary.show === 'function') {
        if (summaryItems.length) summary.show(summaryItems);
        else summary.clear();
      }
    }

    clearErrors() {
      for (const [field, kind] of this._serverErrors.entries()) {
        if (kind === 'attr') field.removeAttribute('error');
        else if (kind === 'native' && typeof field.setCustomValidity === 'function') field.setCustomValidity('');
      }
      this._serverErrors.clear();
      const summary = this._summary();
      if (summary && typeof summary.clear === 'function') summary.clear();
    }

    /* ---------------------------- Internals ---------------------------- */

    _setup() {
      if (this._ready && this._form && this._form.isConnected) {
        this._syncSummary();
        return;
      }
      const existing = Array.from(this.children).find((c) => c.tagName === 'FORM') || this.querySelector('form');
      if (existing) {
        this._form = existing;
        this._createdForm = false;
        this._ownAttrs = new Set(FORM_ATTRS.filter((a) => existing.hasAttribute(a)));
      } else {
        const form = document.createElement('form');
        while (this.firstChild) form.append(this.firstChild);
        this.append(form);
        this._form = form;
        this._createdForm = true;
        this._ownAttrs = new Set();
      }
      FORM_ATTRS.forEach((a) => this._mirrorAttr(a, false));
      this._ready = true;
      this._syncSummary();

      this._initial = formSnapshot(this._form);
      // Custom fields inside may upgrade right after us: capture their initial values too.
      queueMicrotask(() => {
        if (this.isConnected && !this._dirty) this._initial = formSnapshot(this._form);
      });

      if (typeof customElements !== 'undefined' && !customElements.get('kakao-error-summary') && typeof customElements.whenDefined === 'function') {
        customElements.whenDefined('kakao-error-summary').then(() => {
          if (this.isConnected) this._syncSummary();
        });
      }
    }

    _mirrorAttr(name, dynamic) {
      const form = this._form;
      if (!form) return;
      if (!dynamic && this._ownAttrs.has(name)) return;
      if (name === 'novalidate') {
        if (this.hasAttribute('novalidate')) {
          form.setAttribute('novalidate', '');
          this._autoNoValidate = false;
        } else if (dynamic && !this._autoNoValidate) {
          form.removeAttribute('novalidate');
        }
        return;
      }
      const val = this.getAttribute(name);
      if (val != null) form.setAttribute(name, val);
      else if (dynamic) form.removeAttribute(name);
    }

    _summary() {
      return this._form ? this._form.querySelector('kakao-error-summary') : null;
    }

    _insertSummary(summary) {
      const form = this._form;
      const submitSel = 'kakao-button[type="submit"], button[type="submit"], input[type="submit"]';
      const placeInContainer = (container) => {
        const submitEl = container.querySelector(submitSel);
        let host = submitEl;
        while (host && host.parentNode !== container) host = host.parentNode;
        if (host && host.hasAttribute('data-end')) container.insertBefore(summary, host);
        else if (host) container.insertBefore(summary, host.nextSibling);
        else container.append(summary);
      };

      // Card wrapper (<kakao-card form>): put the summary in the card's footer
      // beside its submit button (keeping the submit button first for the glow).
      const card = this.hasAttribute('data-card-wrap')
        ? Array.from(form.children).find((c) => c.localName === 'kakao-card')
        : null;
      if (card) {
        const footerItems = Array.from(card.children).filter((c) => c.getAttribute('slot') === 'footer');
        const footerWrap = footerItems.find((c) => c.localName !== 'kakao-button' && c.tagName !== 'BUTTON' && c.tagName !== 'INPUT');
        if (footerWrap) {
          placeInContainer(footerWrap);
        } else if (footerItems.length) {
          summary.setAttribute('slot', 'footer');
          const submitBtn = footerItems.find((c) => c.getAttribute('type') === 'submit') || footerItems[0];
          if (submitBtn.hasAttribute('data-end')) card.insertBefore(summary, submitBtn);
          else card.insertBefore(summary, submitBtn.nextSibling);
        } else {
          card.append(summary);
        }
        return;
      }

      const footer = Array.from(form.children).find((c) => c.tagName === 'FOOTER');
      if (footer) {
        placeInContainer(footer);
        return;
      }

      const standaloneSubmit = Array.from(form.children).find((c) => c.getAttribute && c.getAttribute('type') === 'submit');
      if (standaloneSubmit) form.insertBefore(summary, standaloneSubmit);
      else form.prepend(summary);
    }

    _syncSummary() {
      const form = this._form;
      if (!form) return;
      if (this.hasAttribute('no-summary')) {
        if (this._autoSummary && this._autoSummary.parentNode) this._autoSummary.remove();
        this._autoSummary = null;
        if (this._autoNoValidate && !this.hasAttribute('novalidate') && !this._ownAttrs.has('novalidate')) {
          form.removeAttribute('novalidate');
          this._autoNoValidate = false;
        }
        return;
      }
      if (this._summary()) return;
      if (typeof customElements === 'undefined' || !customElements.get('kakao-error-summary')) return;

      const summary = document.createElement('kakao-error-summary');
      summary.setAttribute('live', '');
      summary.setAttribute('data-auto-summary', '');
      this._insertSummary(summary);

      this._autoSummary = summary;
      if (!form.hasAttribute('novalidate')) {
        form.setAttribute('novalidate', '');
        this._autoNoValidate = true;
      }
    }

    _handleSubmit(e) {
      if (e.target !== this._form) return;
      if (e.defaultPrevented) return;
      // When no summary intercepted submit on a novalidate form that we only
      // marked novalidate internally, still check validity.
      if (this._autoNoValidate && !this._summary() && !this._form.checkValidity()) {
        e.preventDefault();
        return;
      }
      const ev = new CustomEvent('form-submit', {
        bubbles: true,
        composed: true,
        cancelable: true,
        detail: {
          formData: typeof FormData !== 'undefined' ? new FormData(this._form) : null,
          values: formValues(this._form),
          submitter: e.submitter || null,
        },
      });
      if (!this.dispatchEvent(ev)) e.preventDefault();
    }

    _handleReset() {
      this.clearErrors();
      queueMicrotask(() => {
        this._initial = formSnapshot(this._form);
        this._setDirty(false);
        this.dispatchEvent(new CustomEvent('form-reset', { bubbles: true, composed: true, detail: {} }));
      });
    }

    _handleEdit(e) {
      const target = e.target;
      if (target && this._serverErrors.has(target)) {
        const kind = this._serverErrors.get(target);
        if (kind === 'attr') target.removeAttribute('error');
        else if (kind === 'native' && typeof target.setCustomValidity === 'function') target.setCustomValidity('');
        this._serverErrors.delete(target);
      }
      this._setDirty(formSnapshot(this._form) !== this._initial);
    }

    _setDirty(next) {
      const dirty = !!next;
      if (dirty === this._dirty) return;
      this._dirty = dirty;
      this.toggleAttribute('data-dirty', dirty);
      this.dispatchEvent(new CustomEvent('form-dirty-change', {
        bubbles: true,
        composed: true,
        detail: { dirty },
      }));
    }
  }

  window.KakaoForm = KakaoForm;
  customElements.define(TAG_NAME, KakaoForm);

  if (typeof KakaoComponents !== 'undefined') {
    KakaoComponents.register(TAG_NAME, { triggers: [] });
  }
})();
