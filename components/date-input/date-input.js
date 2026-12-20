/**
 * <kakao-date-input>
 * ============================================================================
 * A date, time, date-and-time, month or week field that keeps the browser's
 * own field and picker, dressed as the library's other fields: label, hint,
 * error, three sizes, the picker icon on the right where the select's chevron
 * sits. Form-associated. Vanilla JS, Shadow DOM, no deps.
 *
 * ----------------------------------------------------------------------------
 * CATALOG
 * ----------------------------------------------------------------------------
 *  for        A date, date-and-time, month or week field with the browser's
 *             picker.
 *  not for    Time only: kakao-time-input.
 *
 * ----------------------------------------------------------------------------
 * FILES
 * ----------------------------------------------------------------------------
 *  script     date-input.js
 *  css        none
 *  requires   none
 *  enhanced   none
 *
 * ----------------------------------------------------------------------------
 * USAGE
 * ----------------------------------------------------------------------------
 *   <script src="date-input.js"><\/script>
 *
 *   <kakao-date-input label="Start" name="start" min="2026-01-01" required></kakao-date-input>
 *   <kakao-date-input type="time" label="At" value="09:30" step="900"></kakao-date-input>
 *   <kakao-date-input type="datetime-local" label="Meeting" locale="de-AT"></kakao-date-input>
 *
 * ----------------------------------------------------------------------------
 * ATTRIBUTES (all observed)
 * ----------------------------------------------------------------------------
 *  type          "date" (default) | "time" | "datetime-local" | "month" | "week".
 *                A type the browser has no field for (month and week in
 *                Firefox and desktop Safari) becomes a text field for the ISO
 *                form, with a placeholder (YYYY-MM, YYYY-Www) and a pattern.
 *  label         Visible label above the field.
 *                With required, a red asterisk follows it (aria-hidden, part
 *                "required", colour --kakao-required-color).
 *  aria-label    Accessible name when there is no visible label.
 *  hint          Helper text below the field (hidden while there is an error).
 *  error         Error text: danger border and message, aria-invalid, and the
 *                validation message.
 *  invalid       Set by the component (read only) while it shows the browser's
 *                message after a failed check (a form submit, checkValidity(),
 *                an error summary): red, like error. Gone once the value is
 *                valid or the form resets; an error attribute wins.
 *  value         The default value, ISO: 2026-03-04 · 14:30 · 2026-03-04T14:30 ·
 *                2026-03 · 2026-W10. Form reset goes back to it.
 *  min · max · step   As on the native input (step in seconds for times,
 *                days for dates, weeks, months).
 *  name · required · disabled · readonly · autocomplete   Form participation.
 *  size          "sm" | "md" (default) | "lg".
 *  today         Shows a small tag in the row under the field that sets the
 *                value to the current period, like a user edit (input and
 *                change once each): today (date), now (time, datetime-local,
 *                rounded to step, else the minute), this month, this ISO week.
 *                Outside min / max it stays but is disabled (aria-disabled,
 *                with a title and an accessible description saying why); hidden
 *                while disabled or read only.
 *  today-label   The tag's text. Default from Intl in the locale: "Today",
 *                "Now", "This month", "This week" ("Heute", "Jetzt" …).
 *  locale        Language tag for the inner field. Without it the nearest
 *                `lang` (the element's own, an ancestor's, <html>) is used,
 *                and followed when it changes.
 *
 * data-* attributes on the host are mirrored onto the inner input.
 *
 * ----------------------------------------------------------------------------
 * LOCALE: WHAT IT DOES AND WHAT IT CAN'T
 * ----------------------------------------------------------------------------
 *  The browser draws the field in ITS OWN format, not the page's: Chromium
 *  follows the browser's UI language (on Linux the process locale), Firefox
 *  its UI language or, if the user turned it on, the OS regional format,
 *  Safari the OS region. None of them reads `lang` (tested 2026-11). The
 *  component still passes the locale to the inner input as `lang` (correct
 *  for assistive technology, and honoured should a browser start to), and
 *  `locale` tells a page which locale to format the value with itself
 *  (Intl.DateTimeFormat). The value is always ISO.
 *
 * ----------------------------------------------------------------------------
 * PROPERTIES
 * ----------------------------------------------------------------------------
 *  value            Get / set the ISO value ('' when empty or incomplete).
 *  valueAsDate      The value as a Date (UTC), or null (date, datetime-local,
 *                   month, week, time as on the native input).
 *  locale           The locale in use (read only).
 *  type             Get / set the type.
 *  validity · validationMessage · form  As on native fields.
 *
 * ----------------------------------------------------------------------------
 * METHODS
 * ----------------------------------------------------------------------------
 *  showPicker()     Opens the native picker where the browser allows it,
 *                   otherwise focuses the field. Needs a user gesture.
 *  focus() · blur()  As on native fields.
 *  checkValidity() · reportValidity()  Constraint validation, as on native
 *      fields.
 * Setting value never fires events (the today tag does, as a user edit).
 *
 * ----------------------------------------------------------------------------
 * EVENTS (bubble, composed; once each, from the host)
 * ----------------------------------------------------------------------------
 *  input            while the value changes
 *  change           when the user commits a value (picker, or leaving a segment)
 *
 * ----------------------------------------------------------------------------
 * PICKER ICON
 * ----------------------------------------------------------------------------
 *  The icon is the browser's own control and opens the browser's picker.
 *  Chromium: redrawn in the muted colour with our calendar / clock glyph
 *  (--kakao-date-input-icon-size), centred where the select's chevron is.
 *  Firefox: its button can't be styled; it takes the text colour (lighter) and
 *  is moved onto the chevron's line with --kakao-date-input-moz-nudge.
 *  Safari (desktop) draws no icon; the field opens the picker on click.
 *  The field inherits the page's color-scheme, so pickers open dark in dark
 *  themes.
 *
 * ----------------------------------------------------------------------------
 * ACCESSIBILITY
 * ----------------------------------------------------------------------------
 *  - A real <label> is tied to the native field; hint and error describe it,
 *    the error sets aria-invalid. Keyboard and screen reader behaviour is the
 *    browser's own (segments with arrow keys, the picker).
 *  - Focus is the shared 2px outline with 2px offset, on the field.
 *  - The today tag is a real button after the hint; its name is "Set to
 *    today" (English locales) or its visible label. Focus stays on it.
 *    When it is disabled (out of range), the reason is its title for the
 *    mouse and, through aria-describedby, a visually hidden description for
 *    keyboard and screen reader users.
 *
 * Server-rendered: paste date-input.frame.html (generated by
 * node tools/export-first-frames.js) inside the element: a declarative shadow
 * root, painted before the script runs and adopted on upgrade (no rebuild).
 * A label, hint or error given as an attribute keeps its row (one line) until
 * the script writes it.
 *
 * force: a boolean attribute read only by the style checker
 * (tools/style-check.js). It marks this placement as a deliberate exception
 * to the style rules and has no effect in the browser.
 * ============================================================================
 */
(function () {
  'use strict';

  const TAG_NAME = 'kakao-date-input';
  if (customElements.get(TAG_NAME)) return;

  const TYPES = ['date', 'time', 'datetime-local', 'month', 'week'];

  /* The ISO text form, for a type the browser has no field for. */
  const FALLBACK = {
    date: { placeholder: 'YYYY-MM-DD', pattern: '\\d{4}-\\d{2}-\\d{2}' },
    time: { placeholder: 'HH:MM', pattern: '\\d{2}:\\d{2}(:\\d{2}(\\.\\d{1,3})?)?' },
    'datetime-local': { placeholder: 'YYYY-MM-DDTHH:MM', pattern: '\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}(:\\d{2})?' },
    month: { placeholder: 'YYYY-MM', pattern: '\\d{4}-(0[1-9]|1[0-2])' },
    week: { placeholder: 'YYYY-Www', pattern: '\\d{4}-W(0[1-9]|[1-4]\\d|5[0-3])' },
  };

  const VALIDITY_KEYS = ['valueMissing', 'typeMismatch', 'patternMismatch', 'tooLong', 'tooShort',
    'rangeUnderflow', 'rangeOverflow', 'stepMismatch', 'badInput'];

  /* Glyphs for the Chromium picker icon, used as a mask so the theme colours it. */
  const svg = (body) => `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E${body}%3C/svg%3E")`;
  const CALENDAR = svg("%3Crect x='3.5' y='5' width='17' height='15.5' rx='2.5'/%3E%3Cpath d='M3.5 10h17M8 3v4M16 3v4'/%3E");
  const CLOCK = svg("%3Ccircle cx='12' cy='12' r='8.5'/%3E%3Cpath d='M12 7.5V12l3 2'/%3E");

  /* The first frame: the initial shadow markup, the one render source for the
     browser (TEMPLATE) and the server (tools/export-first-frames.js writes it to
     date-input.frame.html, pasted into the element as a declarative shadow root). */
  const FIRST_FRAME = `
    <style>
      :host {
        /* @kakao-settings:start prefix=--kakao-date-input- (written by construction.html, edit there) */
        --_bg: var(--kakao-date-input-bg, var(--kakao-color-bg, #ffffff));
        --_text: var(--kakao-date-input-text, var(--kakao-color-text, #18181b));
        --_muted: var(--kakao-date-input-muted, var(--kakao-color-muted, #62626c));
        --_border: var(--kakao-date-input-border, var(--kakao-color-field-border, #ececef));
        --_focus: var(--kakao-date-input-focus, var(--kakao-color-focus, #2563eb));
        --_danger: var(--kakao-date-input-danger, var(--kakao-color-danger, #dc2626));
        --_font: var(--kakao-date-input-font, 0.95rem/1.4 var(--kakao-font-family, system-ui, -apple-system, sans-serif));
        --_label-weight: var(--kakao-date-input-label-weight, 600);
        --_height: var(--kakao-date-input-height, 44px);
        --_padding-x: var(--kakao-date-input-padding-x, 12px);
        --_label-gap: var(--kakao-date-input-label-gap, 6px);
        --_message-gap: var(--kakao-date-input-message-gap, 5px);
        --_icon-size: var(--kakao-date-input-icon-size, 1em);
        --_moz-nudge: var(--kakao-date-input-moz-nudge, -0.36em);
        --_radius: var(--kakao-date-input-radius, var(--kakao-radius-md, 10px));
        --_focus-width: var(--kakao-date-input-focus-width, 2px);
        --_focus-halo: var(--kakao-date-input-focus-halo, 20%);
        --_focus-offset: var(--kakao-date-input-focus-offset, 2px);
        --_disabled-opacity: var(--kakao-date-input-disabled-opacity, 0.55);
        --_duration: var(--kakao-date-input-duration, 150ms);
        --_ease: var(--kakao-date-input-ease, var(--kakao-ease-standard, cubic-bezier(.2, 0, 0, 1)));
        --_today-bg: var(--kakao-date-input-today-bg, var(--kakao-color-subtle-strong, #e6e6e8));
        --_today-text: var(--kakao-date-input-today-text, var(--kakao-color-text, #18181b));
        --_today-height: var(--kakao-date-input-today-height, 1.25rem);
        --_today-padding-x: var(--kakao-date-input-today-padding-x, 0.4rem);
        --_today-font-size: var(--kakao-date-input-today-font-size, 0.78rem);
        --_today-font-weight: var(--kakao-date-input-today-font-weight, 600);
        --_today-radius: var(--kakao-date-input-today-radius, var(--kakao-radius-xs, 4px));
        --_sm-height: var(--kakao-date-input-sm-height, 36px);
        --_sm-padding-x: var(--kakao-date-input-sm-padding-x, 10px);
        --_lg-height: var(--kakao-date-input-lg-height, 52px);
        --_lg-padding-x: var(--kakao-date-input-lg-padding-x, 14px);
        /* @kakao-settings:end */
        --_glyph: ${CALENDAR};
        display: block;
        font: var(--_font);
        color: var(--_text);
      }
      :host([hidden]) { display: none; }
      :host([type="time"]) { --_glyph: ${CLOCK}; }
      :host([size="sm"]) { --_height: var(--_sm-height); --_padding-x: var(--_sm-padding-x); }
      :host([size="lg"]) { --_height: var(--_lg-height); --_padding-x: var(--_lg-padding-x); }
      :host([disabled]), :host(:disabled) { opacity: var(--_disabled-opacity); }

      .label {
        display: block;
        margin: 0 0 var(--_label-gap);
        font-weight: var(--_label-weight);
        font-size: 0.82rem;
        cursor: pointer;
      }
      .label:empty { display: none; }
      /* First frame, before the script runs: a label from the attributes
         keeps its row (one line) until the script writes it. */
      :host(:not(:defined)[label]) .label:empty { display: block; }
      :host(:not(:defined)[label]) .label:empty::before { content: "\\a0"; }

      /* ---- Field: the text input's field (as in the combobox) ---- */
      .field {
        position: relative;
        display: flex;
        align-items: center;
        box-sizing: border-box;
        min-height: var(--_height);
        padding: 0 var(--_padding-x);
        background: var(--_bg);
        color: var(--_text);
        border: 1px solid var(--_border);
        border-radius: var(--_radius);
        transition: border-color var(--_duration) var(--_ease), background-color var(--_duration) var(--_ease);
      }
      /* focus-within: in Chromium the picker icon is a tab stop of its own,
         and the input itself is not :focus while it has focus. */
      .field:has(input:focus-visible, input:focus-within) {
        border-color: var(--_focus);
        outline: var(--_focus-width) solid transparent;
        box-shadow: 0 0 0 var(--_focus-width) color-mix(in srgb, var(--_focus) var(--_focus-halo), transparent);
        outline-offset: var(--_focus-offset);
      }
      :host([error]) .field, :host([invalid]) .field { border-color: var(--_danger); }
      :host([error]) .field:has(input:focus-visible, input:focus-within), :host([invalid]) .field:has(input:focus-visible, input:focus-within) { box-shadow: 0 0 0 var(--_focus-width) color-mix(in srgb, var(--_danger) var(--_focus-halo), transparent); }
      /* Font size on the field, so the icon (em) matches the select's chevron at every size. */
      :host([size="sm"]) .field { font-size: 0.875rem; }
      :host([size="lg"]) .field { font-size: 1rem; }

      input {
        flex: 1;
        min-width: 0;
        box-sizing: border-box;
        height: calc(var(--_height) - 2px);
        margin: 0;
        padding: 0;
        border: 0;
        outline: none;
        background: none;
        color: inherit;
        font: inherit;
        font-variant-numeric: tabular-nums;
        text-align: start;
      }
      :host([error]) input, :host([invalid]) input { height: max(37px, calc(var(--_height) - 2px)); }
      /* The error tag takes the field's bottom: only the text moves up, so the
         picker icon keeps the centre the browser gives it (Android lays it
         out with the text, desktop on its own). */
      :host([error]) input::-webkit-datetime-edit, :host([invalid]) input::-webkit-datetime-edit { position: relative; top: -7.5px; }
      input::placeholder { color: var(--_muted); opacity: 1; }
      input:disabled { cursor: not-allowed; }

      /* Chromium / WebKit: the editable part fills the field. */
      input::-webkit-datetime-edit { padding: 0; }
      input::-webkit-datetime-edit-fields-wrapper { padding: 0; }
      input::-webkit-date-and-time-value { text-align: start; }

      /* Chromium: the browser's own picker button, redrawn with our glyph in
         the muted colour. Its centre sits 0.45em in from the padding edge,
         where the select's 0.9em chevron is centred: the input's end margin
         makes up the difference between the icon and the chevron. */
      input[data-native]::-webkit-calendar-picker-indicator {
        box-sizing: border-box;
        width: var(--_icon-size);
        height: var(--_icon-size);
        margin: 0 0 0 calc(var(--_padding-x) * 0.6);
        padding: 0;
        background: var(--_muted);
        -webkit-mask: var(--_glyph) center / contain no-repeat;
        mask: var(--_glyph) center / contain no-repeat;
        opacity: 1;
        cursor: pointer;
      }
      input[data-native]::-webkit-calendar-picker-indicator:hover { background: var(--_text); }
      /* The icon's own tab stop (Chromium): drawn in the focus colour. */
      input[data-native]:focus-within:not(:focus)::-webkit-calendar-picker-indicator { background: var(--_focus); }
      input[data-native] { margin-inline-end: calc(0.45em - var(--_icon-size) / 2); }

      /* Firefox: its picker button can't be styled; this moves it onto the
         chevron's line (measured: ~0.36em further in than the chevron). Its
         segments also start 2px in; the start margin lines the text up with
         the other fields. */
      @supports (-moz-appearance: none) {
        input[data-native] { margin-inline: -2px var(--_moz-nudge); }
        :host([error]) input, :host([invalid]) input { padding-bottom: 15px; }
      }

      /* The row under the field: hint or error, then the today tag at the end
         (as the textarea's counter). */
      .below {
        /* Keeps the out-of-flow .sr span from escaping a page's scroller. */
        position: relative;
        display: flex;
        gap: 12px;
        align-items: flex-start;
        justify-content: space-between;
      }
      .hint { flex: 1; min-width: 0; margin: var(--_message-gap) 0 0; font-family: var(--kakao-font-secondary, inherit); font-size: 0.78rem; color: var(--_muted); }
      .hint:empty { display: none; }
      /* First frame: a hint from the attributes keeps its row too. */
      :host(:not(:defined)[hint]:not([error])) .hint:empty { display: block; }
      :host(:not(:defined)[hint]:not([error])) .hint:empty::before { content: "\\a0"; }
      :host([error]) .hint, :host([invalid]) .hint { display: none; }

      @keyframes kakao-error-pop {
        from { opacity: 0; transform: translateY(4px) scale(0.92); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      .error {
        position: absolute;
        /* Over the field's border (same red), so no sub-pixel seam can open
           between the two at any zoom or device pixel ratio. */
        inset-inline-start: -1px;
        bottom: -1px;
        z-index: 1;
        margin: 0;
        max-width: calc(100% - var(--_padding-x) * 2 - var(--_icon-size) - 6px);
        padding-block: 1px 3px;
        padding-inline: 9px 8px;
        border-start-end-radius: var(--kakao-radius-sm, 6px);
        border-end-start-radius: var(--_radius);
        background: var(--_danger);
        color: var(--kakao-color-on-danger, #ffffff);
        font-family: var(--kakao-font-secondary, inherit);
        font-size: 0.6875rem;
        font-weight: 600;
        line-height: 1.2;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        pointer-events: none;
        transform-origin: left bottom;
        animation: kakao-error-pop 180ms var(--kakao-ease-release, cubic-bezier(.34, 1.3, .64, 1)) both;
      }
      .error:empty { display: none; }

      /* The today tag: the chip's neutral tag, as a real button. */
      .today {
        position: relative;
        flex: none;
        display: inline-flex;
        align-items: center;
        box-sizing: border-box;
        height: var(--_today-height);
        margin: var(--_message-gap) 0 0 auto;
        padding: 0 var(--_today-padding-x);
        border: 0;
        border-radius: var(--_today-radius);
        background: var(--_today-bg);
        color: var(--_today-text);
        font-family: inherit;
        font-size: var(--_today-font-size);
        font-weight: var(--_today-font-weight);
        line-height: 1;
        white-space: nowrap;
        cursor: pointer;
        transition: background-color var(--_duration) var(--_ease);
      }
      .today[hidden] { display: none; }
      /* The drawn tag stays small; the tap target is at least 24 × 24px (WCAG 2.5.8). */
      .today::before {
        content: "";
        position: absolute;
        top: 50%;
        left: 50%;
        width: max(100%, 24px);
        height: max(100%, 24px);
        transform: translate(-50%, -50%);
      }
      .today:hover { background: color-mix(in srgb, var(--_today-text) 8%, var(--_today-bg)); }
      .today:focus-visible { outline: var(--_focus-width) solid var(--_focus); outline-offset: var(--_focus-offset); }
      .today[aria-disabled="true"] { opacity: var(--_disabled-opacity); cursor: not-allowed; }
      .today[aria-disabled="true"]:hover { background: var(--_today-bg); }
      /* The reason a disabled tag gives, read through aria-describedby. */
      .sr {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0,0,0,0);
        white-space: nowrap;
        border: 0;
      }

      @media (forced-colors: active) {
        .today { border: 1px solid ButtonText; }
        .today[aria-disabled="true"] { border-color: GrayText; color: GrayText; }
        .error { background: Canvas; color: Highlight; border-top: 1px solid Highlight; border-inline-end: 1px solid Highlight; }
      }

      @media (prefers-reduced-motion: reduce) {
        .field, .today { transition: none; }
        .error { animation: none; }
      }
      .required {
        margin-inline-start: 0.2em;
        color: var(--kakao-required-color, var(--kakao-color-danger, #dc2626));
        font-weight: inherit;
      }
    </style>
    <label class="label" part="label" id="label" for="input"></label>
    <div class="field" part="field">
      <input id="input" part="input" type="date" />
      <p class="error" part="error" id="error"></p>
    </div>
    <div class="below">
      <p class="hint" part="hint" id="hint"></p>
      <button class="today" part="today" type="button" hidden></button>
      <span class="sr" id="today-reason"></span>
    </div>
  `;
  const TEMPLATE = document.createElement('template');
  TEMPLATE.innerHTML = FIRST_FRAME;

  /* ---- Today tag: label and value per type ---- */
  const TODAY_UNIT = { date: 'day', time: 'second', 'datetime-local': 'second', month: 'month', week: 'week' };
  const TODAY_EN = { date: 'Today', time: 'Now', 'datetime-local': 'Now', month: 'This month', week: 'This week' };

  /** "Today", "Now", "This month" … in the locale, from Intl's relative time words. */
  function todayLabel(type, locale) {
    try {
      const loc = locale || undefined;
      const word = new Intl.RelativeTimeFormat(loc, { numeric: 'auto' }).format(0, TODAY_UNIT[type]);
      return word.charAt(0).toLocaleUpperCase(loc) + word.slice(1);
    } catch (e) {
      return TODAY_EN[type];
    }
  }

  const pad = (n, w = 2) => String(n).padStart(w, '0');

  /** Seconds since midnight of an ISO time, or null. */
  function timeSeconds(v) {
    const m = /^(\d{2}):(\d{2})(?::(\d{2}))?/.exec(v || '');
    return m ? (+m[1]) * 3600 + (+m[2]) * 60 + (+(m[3] || 0)) : null;
  }

  /** Wall-clock milliseconds (as UTC) of an ISO date-time, or null. */
  function dateTimeMs(v) {
    const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?/.exec(v || '');
    return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)) : null;
  }

  /** Snaps n onto base + k × step; mode is 'round', 'floor' or 'ceil'. */
  const snap = (n, base, step, mode) => base + Math[mode]((n - base) / step) * step;

  /**
   * The value for "now" in the given type: today, the current month, the ISO
   * week, or the time snapped to step (counted from min, as the native field
   * does). Returns candidates, nearest first, for the range check to choose from.
   */
  function todayValues(type, step, min, now) {
    const y = now.getFullYear();
    const mo = now.getMonth();
    const d = now.getDate();
    if (type === 'date') return [`${pad(y, 4)}-${pad(mo + 1)}-${pad(d)}`];
    if (type === 'month') return [`${pad(y, 4)}-${pad(mo + 1)}`];
    if (type === 'week') {
      // ISO 8601: the week belongs to the year its Thursday falls in.
      const t = new Date(Date.UTC(y, mo, d));
      t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
      const year = t.getUTCFullYear();
      const week = Math.ceil(((t - Date.UTC(year, 0, 1)) / 86400000 + 1) / 7);
      return [`${pad(year, 4)}-W${pad(week)}`];
    }
    let stepSec = parseFloat(step);
    if (!(stepSec >= 1)) stepSec = 60;
    stepSec = Math.round(stepSec);
    const modes = ['round', 'floor', 'ceil'];
    if (type === 'time') {
      const base = timeSeconds(min) || 0;
      const secs = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
      const withSeconds = stepSec % 60 !== 0 || base % 60 !== 0;
      return modes.map((mode) => {
        const t = ((snap(secs, base, stepSec, mode) % 86400) + 86400) % 86400;
        const hm = `${pad(Math.floor(t / 3600))}:${pad(Math.floor(t / 60) % 60)}`;
        return withSeconds ? `${hm}:${pad(t % 60)}` : hm;
      });
    }
    // datetime-local
    const base = dateTimeMs(min) || 0;
    const ms = Date.UTC(y, mo, d, now.getHours(), now.getMinutes(), now.getSeconds());
    const withSeconds = stepSec % 60 !== 0 || (base / 1000) % 60 !== 0;
    return modes.map((mode) => {
      const t = new Date(snap(ms, base, stepSec * 1000, mode));
      const v = `${pad(t.getUTCFullYear(), 4)}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}T${pad(t.getUTCHours())}:${pad(t.getUTCMinutes())}`;
      return withSeconds ? `${v}:${pad(t.getUTCSeconds())}` : v;
    });
  }

  /** Whether an ISO value lies within min and max (ISO strings of one type compare in order). */
  function inRange(type, v, min, max) {
    const norm = (x) => {
      if (!x) return x;
      if (type === 'time' && x.length === 5) return `${x}:00`;
      if (type === 'datetime-local' && x.length === 16) return `${x}:00`;
      return x;
    };
    const val = norm(v);
    const lo = norm(min);
    const hi = norm(max);
    // A time range may run over midnight (min after max), as on the native field.
    if (type === 'time' && lo && hi && lo > hi) return val >= lo || val <= hi;
    return (!lo || val >= lo) && (!hi || val <= hi);
  }

  /* One observer for every instance: a `lang` change anywhere re-resolves the locale. */
  const instances = new Set();
  let langObserver = null;
  function watchLang() {
    if (langObserver || typeof MutationObserver !== 'function') return;
    langObserver = new MutationObserver(() => instances.forEach((el) => el._syncLocale()));
    langObserver.observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['lang'] });
  }

  class KakaoDateInput extends HTMLElement {
    static get formAssociated() {
      return true;
    }

    static get observedAttributes() {
      return ['type', 'label', 'aria-label', 'hint', 'error', 'value', 'min', 'max', 'step', 'name',
        'required', 'disabled', 'readonly', 'autocomplete', 'size', 'locale', 'today', 'today-label'];
    }

    constructor() {
      super();
      // A declarative shadow root (the server pasted the frame) is already attached:
      // adopt it. Otherwise, or if it is not our frame, build it.
      let shadow = this.shadowRoot;
      const adopted = !!shadow && !!shadow.querySelector('label.label');
      if (!adopted) {
        shadow = shadow || this.attachShadow({ mode: 'open' });
        shadow.replaceChildren(TEMPLATE.content.cloneNode(true));
      }
      this._internals = typeof this.attachInternals === 'function' ? this.attachInternals() : null;
      this._showInvalid = false;
      this.addEventListener('invalid', () => { this._showInvalid = true; this._syncShown(); });
      this._labelEl = shadow.querySelector('.label');
      this._input = shadow.querySelector('input');
      this._hintEl = shadow.querySelector('#hint');
      this._errorEl = shadow.querySelector('#error');
      this._todayEl = shadow.querySelector('.today');
      this._todayReasonEl = shadow.querySelector('#today-reason');
      this._type = 'date';
      this._native = true;
      this._formDisabled = false;
      this._initialised = false;
      this._pendingValue = null;
      this._dirty = false;

      this._input.addEventListener('input', (e) => {
        // The native event is composed and would leave the shadow root next to ours.
        e.stopPropagation();
        this._dirty = true;
        this._syncForm();
        this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      });
      this._input.addEventListener('change', () => {
        this._syncForm();
        this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
      });

      // The today tag: sets the value like a user edit. Its range state is
      // refreshed when it is about to be used, so a page left open over
      // midnight still offers the right day.
      this._todayEl.addEventListener('click', () => this._applyToday());
      this._todayEl.addEventListener('focus', () => this._syncToday());
      this._todayEl.addEventListener('pointerenter', () => this._syncToday());
    }

    /* -------------------------- Lifecycle -------------------------- */

    connectedCallback() {
      ['value', 'type'].forEach((p) => this._upgrade(p));
      // Recorded once: form.reset() returns to it (formResetCallback).
      if (this._defaultSet !== true) { this._defaultSet = true; this._defaultValue = this.getAttribute('value'); }
      instances.add(this);
      watchLang();
      if (!this._initialised) {
        this._initialised = true;
        this._sync();
        this._input.value = this._pendingValue != null ? this._pendingValue : (this.getAttribute('value') || '');
        this._pendingValue = null;
      }
      this._sync();
    }

    disconnectedCallback() {
      instances.delete(this);
    }

    attributeChangedCallback(name, oldValue, newValue) {
      if (oldValue === newValue || !this._initialised) return;
      if (name === 'value') {
        // The attribute is the default: it moves the field only while the
        // user has not changed it (as with a native input's value attribute).
        if (!this._dirty) this._input.value = newValue || '';
      }
      this._sync();
    }

    formResetCallback() {
      this._showInvalid = false;
      this._dirty = false;
      this._input.value = this._defaultValue || '';
      this._sync();
      this._syncShown();
    }

    formDisabledCallback(disabled) {
      this._formDisabled = disabled;
      this._sync();
    }

    formStateRestoreCallback(state) {
      this._input.value = typeof state === 'string' ? state : '';
      this._sync();
    }

    /* -------------------------- Public API -------------------------- */

    get type() { return this._resolveType(); }
    set type(v) { this.setAttribute('type', v); }
    get disabled() { return this.hasAttribute('disabled'); }
    set disabled(v) { this.toggleAttribute('disabled', !!v); }
    get readOnly() { return this.hasAttribute('readonly'); }
    set readOnly(v) { this.toggleAttribute('readonly', !!v); }
    get required() { return this.hasAttribute('required'); }
    set required(v) { this.toggleAttribute('required', !!v); }
    get name() { return this.getAttribute('name') || ''; }
    set name(v) { this.setAttribute('name', v); }
    get min() { return this.getAttribute('min') || ''; }
    set min(v) { this.setAttribute('min', v); }
    get max() { return this.getAttribute('max') || ''; }
    set max(v) { this.setAttribute('max', v); }
    get step() { return this.getAttribute('step') || ''; }
    set step(v) { this.setAttribute('step', v); }

    get value() {
      if (!this._initialised) return this._pendingValue != null ? this._pendingValue : (this.getAttribute('value') || '');
      const v = this._input.value;
      if (this._native || v === '') return v;
      return new RegExp(`^(?:${FALLBACK[this._type].pattern})$`).test(v) ? v : '';
    }

    set value(v) {
      const next = v == null ? '' : String(v);
      if (!this._initialised) {
        this._pendingValue = next;
        return;
      }
      this._dirty = true;
      this._input.value = next;
      this._syncForm();
    }

    get valueAsDate() {
      if (!this._native) return null;
      try { return this._input.valueAsDate; } catch (e) { return null; }
    }

    get locale() {
      return this._resolveLocale() || (navigator.language || '');
    }

    get form() { return this._internals ? this._internals.form : null; }
    get validity() { return this._internals ? this._internals.validity : this._input.validity; }
    get validationMessage() { return this._internals ? this._internals.validationMessage : this._input.validationMessage; }
    get willValidate() { return this._internals ? this._internals.willValidate : true; }
    checkValidity() { return this._internals ? this._internals.checkValidity() : this._input.checkValidity(); }
    reportValidity() { return this._internals ? this._internals.reportValidity() : this._input.reportValidity(); }

    focus(options) { this._input.focus(options); }
    blur() { this._input.blur(); }

    showPicker() {
      if (this._isDisabled() || this.readOnly) return;
      this._input.focus();
      if (this._native && typeof this._input.showPicker === 'function') {
        try { this._input.showPicker(); } catch (e) { /* no user gesture, or not supported: focus is enough */ }
      }
    }

    /* -------------------------- Internals -------------------------- */

    _upgrade(prop) {
      if (Object.prototype.hasOwnProperty.call(this, prop)) {
        const v = this[prop];
        delete this[prop];
        this[prop] = v;
      }
    }

    _resolveType() {
      const t = (this.getAttribute('type') || 'date').toLowerCase();
      return TYPES.includes(t) ? t : 'date';
    }

    _isDisabled() {
      return this.disabled || this._formDisabled;
    }

    /** The `locale` attribute, else the nearest `lang`, crossing shadow roots. */
    _resolveLocale() {
      const own = this.getAttribute('locale');
      if (own) return own;
      let node = this;
      while (node) {
        if (node.nodeType === 1 && node.hasAttribute('lang')) return node.getAttribute('lang');
        node = node.parentNode || node.host || null;
      }
      return '';
    }

    _syncLocale() {
      const lang = this._resolveLocale();
      if (lang) this._input.setAttribute('lang', lang);
      else this._input.removeAttribute('lang');
      this._syncToday();
    }

    /** The value the today tag sets now, and whether min and max allow it. */
    _todayTarget() {
      const type = this._resolveType();
      const min = this.getAttribute('min') || '';
      const max = this.getAttribute('max') || '';
      const values = todayValues(type, this.getAttribute('step'), min, new Date());
      const value = values.find((v) => inRange(type, v, min, max));
      return { value: value || values[0], allowed: !!value, min, max };
    }

    _syncToday() {
      const tag = this._todayEl;
      const show = this.hasAttribute('today') && !this._isDisabled() && !this.hasAttribute('readonly');
      tag.hidden = !show;
      if (!show) return;
      const type = this._resolveType();
      const custom = this.getAttribute('today-label');
      const lang = this._resolveLocale() || navigator.language || 'en';
      const label = custom || todayLabel(type, lang);
      tag.textContent = label;
      // "Set to today" where the words are English; elsewhere the visible
      // label alone (there is no cheap localised verb).
      if (!custom && /^en\b/i.test(lang)) tag.setAttribute('aria-label', `Set to ${label.toLowerCase()}`);
      else tag.removeAttribute('aria-label');

      const { value, allowed, min, max } = this._todayTarget();
      if (allowed) {
        tag.removeAttribute('aria-disabled');
        tag.removeAttribute('title');
        tag.removeAttribute('aria-describedby');
        this._todayReasonEl.textContent = '';
      } else {
        const range = min && max ? `${min} to ${max}` : (min ? `${min} or later` : `${max} or earlier`);
        const reason = `${label} (${value}) is outside the allowed range: ${range}.`;
        tag.setAttribute('aria-disabled', 'true');
        tag.title = reason;  // for the mouse
        this._todayReasonEl.textContent = reason;  // for keyboard and screen readers
        tag.setAttribute('aria-describedby', 'today-reason');
      }
    }

    _applyToday() {
      this._syncToday();
      const tag = this._todayEl;
      if (tag.hidden || tag.getAttribute('aria-disabled') === 'true') return;
      const { value } = this._todayTarget();
      this._dirty = true;
      this._input.value = value;
      this._syncForm();
      this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    }

    _syncType() {
      const type = this._resolveType();
      this._type = type;
      const value = this._input.value;
      this._input.type = type;
      this._native = this._input.type === type;
      if (!this._native) {
        this._input.type = 'text';
        this._input.placeholder = FALLBACK[type].placeholder;
        this._input.pattern = FALLBACK[type].pattern;
        this._input.inputMode = type === 'week' ? 'text' : 'numeric';
        this._input.value = value;
      } else {
        this._input.removeAttribute('placeholder');
        this._input.removeAttribute('pattern');
        this._input.removeAttribute('inputmode');
      }
      this._input.toggleAttribute('data-native', this._native);
    }

    _sync() {
      if (this._input.dataset.kind !== this._resolveType()) {
        this._syncType();
        this._input.dataset.kind = this._type;
      }
      const input = this._input;
      ['min', 'max', 'step', 'autocomplete'].forEach((attr) => {
        const v = this.getAttribute(attr);
        if (v == null) input.removeAttribute(attr);
        else input.setAttribute(attr, v);
      });
      input.required = this.hasAttribute('required');
      input.readOnly = this.hasAttribute('readonly');
      input.disabled = this._isDisabled();

      const label = this.getAttribute('label') || '';
      this._labelEl.textContent = label;
      this._markRequired();
      if (label) input.removeAttribute('aria-label');
      else input.setAttribute('aria-label', this.getAttribute('aria-label') || 'Date');

      const hint = this.getAttribute('hint') || '';
      const error = this.getAttribute('error') || '';
      this._hintEl.textContent = hint;
      this._errorEl.textContent = error;
      const describedBy = [hint && 'hint', error && 'error'].filter(Boolean).join(' ');
      if (describedBy) input.setAttribute('aria-describedby', describedBy);
      else input.removeAttribute('aria-describedby');
      if (error) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');

      this._syncLocale();
      this._mirrorDataAttrs();
      this._syncForm();
    }

    _syncValidity() {
      if (!this._internals) return;
      const value = this.value;
      this._internals.setFormValue(value === '' ? null : value, this._input.value);
      const error = this.getAttribute('error');
      if (error) {
        this._internals.setValidity({ customError: true }, error, this._input);
        return;
      }
      const v = this._input.validity;
      const flags = {};
      VALIDITY_KEYS.forEach((k) => { if (v[k]) flags[k] = true; });
      let message = this._input.validationMessage;
      // A text fallback (month / week in Firefox) knows nothing of min and max;
      // ISO strings of one type compare in order, so check them here.
      if (!this._native && value && !this._input.readOnly) {
        const min = this.getAttribute('min');
        const max = this.getAttribute('max');
        if (min && value < min) { flags.rangeUnderflow = true; message = `Please enter ${min} or later.`; }
        if (max && value > max) { flags.rangeOverflow = true; message = `Please enter ${max} or earlier.`; }
      }
      if (flags.patternMismatch) message = `Please use the form ${FALLBACK[this._type].placeholder}.`;
      if (Object.keys(flags).length) this._internals.setValidity(flags, message || 'Please enter a valid value.', this._input);
      else this._internals.setValidity({});
    }

    /** data-* on the host is mirrored onto the field (Yii and other hooks). */
    _mirrorDataAttrs() {
      Array.from(this._input.attributes).forEach((attr) => {
        if (attr.name.startsWith('data-') && attr.name !== 'data-native' && attr.name !== 'data-kind'
          && !this.hasAttribute(attr.name)) this._input.removeAttribute(attr.name);
      });
      Array.from(this.attributes).forEach((attr) => {
        if (attr.name.startsWith('data-')) this._input.setAttribute(attr.name, attr.value);
      });
    }

    /**
     * Required fields: a red asterisk after the label. It is aria-hidden; the
     * control itself says "required" (required / aria-required).
     */
    _markRequired() {
      const labelEl = this._labelEl;
      if (!labelEl.textContent || !this.hasAttribute('required')) return;
      const mark = document.createElement('span');
      mark.className = 'required';
      mark.setAttribute('part', 'required');
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = '*';
      labelEl.append(mark);
    }

    /* ----------------------- Shown validation ----------------------- */

    /**
     * After a check found the field invalid (a form submit, checkValidity(),
     * an error summary), it shows the browser's message as its error and the
     * host gets the `invalid` attribute, until the value is valid again.
     * An `error` attribute wins; form reset clears it.
     */
    _syncForm() {
      this._syncValidity();
      this._syncShown();
    }

    _syncShown() {
      if (!this._internals) return;
      const error = this.getAttribute('error') || '';
      if (this._internals.validity.valid) this._showInvalid = false;
      const message = !error && this._showInvalid ? this._internals.validationMessage : '';
      if (this.hasAttribute('invalid') !== !!message) this.toggleAttribute('invalid', !!message);
      if (error) return; // the error attribute is drawn by _sync
      this._errorEl.textContent = message;
      const errorId = this._errorEl.id;
      const hintId = this._hintEl && this._hintEl.textContent ? this._hintEl.id : '';
      [this._input].forEach((control) => {
        let ids = (control.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
        if (message) {
          ids = ids.filter((id) => id !== hintId && id !== errorId).concat(errorId);
          control.setAttribute('aria-invalid', 'true');
        } else {
          if (!ids.includes(errorId)) return;
          ids = ids.filter((id) => id !== errorId);
          if (hintId && !ids.includes(hintId)) ids.unshift(hintId);
          control.removeAttribute('aria-invalid');
        }
        if (ids.length) control.setAttribute('aria-describedby', ids.join(' '));
        else control.removeAttribute('aria-describedby');
      });
    }
  }

  /** The first frame (see FIRST_FRAME), for tools/export-first-frames.js. */
  KakaoDateInput.firstFrame = () => FIRST_FRAME.trim();

  customElements.define(TAG_NAME, KakaoDateInput);
})();
