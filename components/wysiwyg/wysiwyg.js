/**
 * <kakao-wysiwyg>
 * ============================================================================
 * A split-view dynamic editor with a built-in toolbar: the left pane is a
 * native text field (starting at a single-line height and auto-growing with
 * lines, keeping full native selection, undo/redo and keyboard shortcuts); the
 * right pane is a 12-column responsive grid rendering every line as a light-DOM
 * <span> with optional live Markdown conversion (`markdown`), live UI
 * prototyping shorthand (`ui-syntax`, e.g. `Breed: Pug (Optionen: Pug, Husky) |
 * Stray?: [x]` with `|` columns and `[+ New entry]` repeatable blocks), and
 * programmatic <kakao-*> widgets. Changes on either side live-sync to the
 * other. Form-associated. Vanilla JS, Shadow DOM shell with light-DOM blocks,
 * no deps.
 *
 * ----------------------------------------------------------------------------
 * CATALOG
 * ----------------------------------------------------------------------------
 *  for        A split-view text field with toolbar, Markdown, UI shorthand and dynamic JS widgets.
 *  not for    Plain single-line text: kakao-text-input; plain multi-line text: kakao-textarea.
 *
 * ----------------------------------------------------------------------------
 * FILES
 * ----------------------------------------------------------------------------
 *  script     wysiwyg.js
 *  css        none
 *  requires   none
 *  enhanced   none
 *
 * ----------------------------------------------------------------------------
 * USAGE
 * ----------------------------------------------------------------------------
 *   <script src="wysiwyg.js"><\/script>
 *
 *   <kakao-wysiwyg label="Requirements" name="spec" markdown ui-syntax
 *                  value="Dog Breed: Schäferhund (Optionen: Schäferhund, Mops, Dackel, Andere) | Ist Strassenhund?: [x]"></kakao-wysiwyg>
 *   <kakao-wysiwyg label="Smart field" idle-delay="1500" clearable
 *                  value="Priority: High"></kakao-wysiwyg>
 *
 * ----------------------------------------------------------------------------
 * ATTRIBUTES (all observed)
 * ----------------------------------------------------------------------------
 *  label         Visible label above the field.
 *  aria-label    Used when there is no visible label (e.g. the label sits beside the field).
 *  hint          Helper text below the field (hidden while there is an error).
 *  error         Error text: red field and message; sets aria-invalid and aria-describedby.
 *  placeholder   Placeholder text shown in the source text field while empty.
 *  value         The current plain-text value (lines joined with "\n"; reflected on input).
 *  name · required · disabled · readonly   Form participation.
 *                `required` fails validity when empty or whitespace-only;
 *                `error` takes precedence.
 *  size          "sm" | "md" (default) | "lg".
 *  layout        "auto" (default) | "stacked". Auto splits source and rendered
 *                side by side when wide and stacks them below 34rem; stacked
 *                always stacks them vertically.
 *  markdown      Enable live Markdown rendering on plain-text lines in the
 *                rendered pane (headings, bold, italic, code, links, lists,
 *                interactive task checkboxes, quotes and dividers). Toggled by
 *                the toolbar's Markdown button.
 *  ui-syntax     Enable live UI prototyping shorthand in the rendered pane:
 *                pipe-separated columns (`a | b`), dropdowns (`Label: Val
 *                (Optionen: A, B)`), comboboxes (`(Vorschläge: …)`), checkboxes
 *                (`Label: [x]`), multi-line checkbox/radio groups (`Label:\n- [ ] A`
 *                and `Label:\n- ( ) A`, joined side by side via a standalone `|`
 *                line between them), inline radios (`(Radio: …)`), dates
 *                (`YYYY-MM-DD`), times (`HH:MM`), numbers (`#24 (0..100)`),
 *                sliders (`60% (0..100)`), ratings (`4/5`), colors (`#2563eb`),
 *                tags (`[a, b]`), text inputs (`"val"` / `___`), textareas
 *                (`...text`), buttons (`[Button: Save]`), and repeatable entries
 *                (`[+ New entry]`). Toggled by the toolbar's UI syntax button.
 *  no-toolbar    Hide the top toolbar row.
 *  icon          Optional shortcut for an icon-font icon in front of the field, e.g.
 *                "fas fa-file-lines": adds an <i slot="icon" data-kakao-icon> child in light DOM.
 *                Ignored while the page provides its own slot="icon" child.
 *  clearable     Show a clear (×) button while the editor has content.
 *  max-height    Height cap for scrolling (any CSS length, e.g. "18rem").
 *  spellcheck    Passed through to the source text field ("true" or "false").
 *  idle-delay    Debounce in milliseconds after user edits before firing `wysiwyg-idle`.
 *                Default 0 (disabled).
 *
 * data-* attributes on the host are mirrored onto the source text field.
 *
 * ----------------------------------------------------------------------------
 * SLOTS
 * ----------------------------------------------------------------------------
 *  (default)     The rendered light-DOM blocks: line spans (<span data-block="text">),
 *                dynamic element blocks (<span data-block="element">) and action blocks
 *                (<span data-block="action">). Blocks may carry row, col and span grid
 *                placement (12-column grid, collapsing to 1 column below 24rem).
 *  toolbar       Additional tools appended to the editor toolbar after the
 *                built-in Markdown and UI syntax toggles.
 *  icon          An icon in front of the field: an inline <svg>, <img>, or
 *                icon-font element such as <i slot="icon" class="fas fa-file-lines">.
 *                No icon, no space reserved.
 *
 * ----------------------------------------------------------------------------
 * PROPERTIES
 * ----------------------------------------------------------------------------
 *  value                 Get / set plain-text value (lines separated by "\n").
 *  markdown              Get / set whether Markdown conversion is active.
 *  uiSyntax              Get / set whether UI prototyping shorthand is active.
 *  blocks                Read-only array of block descriptors:
 *                        [{ id, index, type, text, html, value, layout, meta, element }].
 *  activeBlock           Currently active block element, or null.
 *  validity · validationMessage · form  As on native fields.
 *  disabled · readOnly   Property mirrors.
 *
 * Calls made before the element is connected are queued.
 *
 * ----------------------------------------------------------------------------
 * METHODS
 * ----------------------------------------------------------------------------
 *  getBlock(idOrIndex)             Return a block descriptor by data-id or index, or null.
 *  insertBlock(spec, position)     Insert a text, element or action block; returns its descriptor.
 *  replaceBlock(idOrIndex, spec)   Replace a block with one or more text/element blocks.
 *  replaceText(match, spec, blockId)  Replace a text match inside a text span with a dynamic element,
 *                                  preserving surrounding text when syncing back to the source field.
 *  updateBlock(idOrIndex, patch)   Update a block's text, html, layout, meta or attributes in place.
 *  removeBlock(idOrIndex)          Remove a block and its matching line in the source field.
 *  revertBlock(idOrIndex)          Revert a dynamic element block back to a plain rendered text span.
 *  applyOperations(ops)            Batch-apply declarative operations ({ op: 'replace' | 'replace-text'
 *                                  | 'insert' | 'update' | 'remove' | 'revert' | 'add-action',
 *                                  target, match, position, html, text, label, layout, row, col,
 *                                  span, meta, display, revertible }).
 *  clear()                         Reset content to empty.
 *  focus() · blur() · select()     Forwarded to the source text field.
 *  checkValidity() · reportValidity()  Constraint validation, as on native fields.
 *
 * ----------------------------------------------------------------------------
 * EVENTS (bubble, composed)
 * ----------------------------------------------------------------------------
 *  input                     every edit in the source field or embedded control input
 *  change                    when the source field blurs after edits, or an embedded control changes
 *  wysiwyg-line-add          { id, index, text }  a new line span was spawned
 *  wysiwyg-block-change      { action, id, index, blocks }  a block was inserted, replaced,
 *                            updated, removed or reverted
 *  wysiwyg-element-change    { id, value, element, meta }  an embedded dynamic element changed
 *  wysiwyg-entry-add         { id, label, insertedIds, blocks }  a "new entry" action added lines or cloned a logical block
 *  wysiwyg-markdown-change   { markdown }  the toolbar Markdown toggle was pressed
 *  wysiwyg-ui-syntax-change  { uiSyntax }  the toolbar UI syntax toggle was pressed
 *  wysiwyg-idle              { value, blocks }  user editing paused for idle-delay ms
 *  wysiwyg-apply             { applied, skipped, blocks }  applyOperations() completed
 *  wysiwyg-clear             { value, previous }  the clear button was pressed
 *
 * ----------------------------------------------------------------------------
 * KEYBOARD
 * ----------------------------------------------------------------------------
 *  The left pane is a real <textarea>, so all native shortcuts (Ctrl/Cmd+A,
 *  Ctrl/Cmd+Z, Shift+↑/↓, Ctrl+Shift+↑/↓, Copy/Cut/Paste, word navigation) work
 *  unchanged. Clicking a plain rendered line on the right focuses that line in
 *  the source field. Tab moves cleanly from the toolbar to the source field,
 *  then to any interactive widgets and action buttons in the right pane.
 *
 * ----------------------------------------------------------------------------
 * ACCESSIBILITY
 * ----------------------------------------------------------------------------
 *  - A real <label> is tied to the source <textarea>; hint and error use
 *    aria-describedby, and error sets aria-invalid="true".
 *  - The toolbar has role="toolbar" and its toggles use aria-pressed.
 *  - The rendered pane is a named region ("Rendered") so assistive tech
 *    distinguishes source text from live rendered controls.
 *  - Focus is the shared 2px ring on the field container while editing source
 *    text; toolbar buttons, embedded controls and action buttons draw their own
 *    focus rings.
 *
 * Server-rendered: paste wysiwyg.frame.html (generated by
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

  const TAG_NAME = 'kakao-wysiwyg';
  if (customElements.get(TAG_NAME)) return;

  /*
   * Page-level rules for light-DOM blocks slotted into the 12-column rendered pane.
   * Kept at low specificity and prepended to <head> so page styles can override.
   */
  const PAGE_CSS = `
    kakao-wysiwyg > span[data-block] {
      grid-column: var(--_w-col, 1 / -1);
      grid-row: var(--_w-row, auto);
      min-width: 0;
    }
    kakao-wysiwyg > span[data-block="text"] {
      display: block;
      min-height: 1.4em;
      white-space: pre-wrap;
      word-break: break-word;
      cursor: text;
    }
    kakao-wysiwyg > span[data-block="text"][data-ui-row] {
      display: grid;
      grid-template-columns: repeat(var(--_ui-cols, 1), minmax(0, 1fr));
      gap: var(--kakao-wysiwyg-line-gap, 8px) calc(var(--kakao-wysiwyg-col-gap, 8px) * 1.5);
      align-items: end;
      white-space: normal;
      cursor: default;
    }
    kakao-wysiwyg > span[data-block="text"][data-ui-row] > .kakao-wysiwyg-ui-cell {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.5rem;
      min-width: 0;
      padding: 0;
      box-sizing: border-box;
      background: transparent;
      border: 0;
    }
    kakao-wysiwyg > span[data-block="text"][data-ui-row] > .kakao-wysiwyg-ui-cell[data-cell-kind="checkbox"],
    kakao-wysiwyg > span[data-block="text"][data-ui-row] > .kakao-wysiwyg-ui-cell[data-cell-kind="button"] {
      min-height: var(--kakao-wysiwyg-sm-height, 36px);
    }
    kakao-wysiwyg > span[data-block="text"][data-ui-row] > .kakao-wysiwyg-ui-cell > kakao-button {
      --kakao-button-secondary-bg: var(--kakao-wysiwyg-bg, var(--kakao-color-bg, #ffffff));
    }
    kakao-wysiwyg > span[data-block="text"][data-ui-row] > .kakao-wysiwyg-ui-cell[data-cell-kind="plain"] {
      align-self: center;
      cursor: text;
    }
    kakao-wysiwyg > span[data-block="text"][data-ui-row] > .kakao-wysiwyg-ui-cell > :is(kakao-select, kakao-combobox, kakao-text-input, kakao-textarea, kakao-date-input, kakao-time-input, kakao-number-input, kakao-tag-input, kakao-slider, kakao-radio-group, kakao-color-picker, kakao-rating) {
      flex: 1 1 8rem;
      min-width: 0;
    }
    @container (max-width: 24rem) {
      kakao-wysiwyg > span[data-block="text"][data-ui-row] {
        grid-template-columns: minmax(0, 1fr);
      }
    }
    kakao-wysiwyg > span[data-block="text"][data-ui-group-member],
    kakao-wysiwyg > span[data-block="text"][data-ui-pipe-sep] {
      display: none !important;
    }
    kakao-wysiwyg > span[data-block="text"][data-ui-joined] {
      align-self: start;
    }
    kakao-wysiwyg > span[data-block="text"][data-ui-group] {
      display: flex;
      flex-direction: column;
      gap: 8px;
      white-space: normal;
      cursor: default;
    }
    kakao-wysiwyg > span[data-block="text"][data-ui-group] > kakao-radio-group,
    kakao-wysiwyg > span[data-block="text"][data-ui-row] kakao-radio-group {
      --kakao-radio-group-hover-bg: var(--kakao-wysiwyg-hover-bg, var(--kakao-color-subtle-strong, #e6e6e8));
    }
    kakao-wysiwyg > span[data-block="text"][data-ui-group] > .kakao-wysiwyg-group-label {
      font-size: 0.82rem;
      font-weight: var(--kakao-wysiwyg-label-weight, 600);
      color: var(--kakao-wysiwyg-text, var(--kakao-color-text, #18181b));
    }
    kakao-wysiwyg > span[data-block="text"][data-ui-group] > .kakao-wysiwyg-group-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    @media (pointer: coarse) {
      kakao-wysiwyg > span[data-block="text"][data-ui-group] > .kakao-wysiwyg-group-list {
        gap: 12px;
      }
    }
    kakao-wysiwyg > span[data-block="text"][data-divider] {
      min-height: 0;
      height: 1px;
      margin: 4px 0;
      background: var(--kakao-wysiwyg-line, var(--kakao-color-line, #e5e7eb));
      color: transparent;
      overflow: hidden;
      font-size: 0;
    }
    kakao-wysiwyg > span[data-block="text"][data-md="h1"] {
      font-size: 1.35em;
      font-weight: 700;
      line-height: 1.25;
      letter-spacing: -0.015em;
      padding-top: 2px;
    }
    kakao-wysiwyg > span[data-block="text"][data-md="h2"] {
      font-size: 1.15em;
      font-weight: 650;
      line-height: 1.3;
      padding-top: 2px;
    }
    kakao-wysiwyg > span[data-block="text"][data-md="h3"],
    kakao-wysiwyg > span[data-block="text"][data-md="h4"] {
      font-size: 1em;
      font-weight: 600;
      line-height: 1.35;
    }
    kakao-wysiwyg > span[data-block="text"][data-md="quote"] {
      padding: 6px 10px;
      border-radius: var(--kakao-radius-xs, 4px);
      background: var(--kakao-wysiwyg-bg, var(--kakao-color-bg, #ffffff));
      border: 1px solid var(--kakao-wysiwyg-line, var(--kakao-color-line, #e5e7eb));
      color: var(--kakao-wysiwyg-muted, var(--kakao-color-muted, #62626c));
      font-style: italic;
    }
    kakao-wysiwyg > span[data-block="text"][data-md="li"],
    kakao-wysiwyg > span[data-block="text"][data-md="oli"] {
      display: flex;
      align-items: baseline;
      gap: 0.45rem;
    }
    kakao-wysiwyg > span[data-block="text"][data-md="task"] {
      display: flex;
      align-items: center;
      gap: 0.25rem;
      cursor: default;
    }
    kakao-wysiwyg > span[data-block="text"] .kakao-wysiwyg-md-marker {
      flex: none;
      color: var(--kakao-wysiwyg-muted, var(--kakao-color-muted, #62626c));
      font-variant-numeric: tabular-nums;
      user-select: none;
    }
    kakao-wysiwyg > span[data-block="text"] .kakao-wysiwyg-md-task {
      flex: none;
      width: 16px;
      height: 16px;
      margin: 4px;
      accent-color: var(--kakao-color-ink, #18181b);
      cursor: pointer;
    }
    @media (pointer: coarse) {
      kakao-wysiwyg > span[data-block="text"] .kakao-wysiwyg-md-task {
        width: 20px;
        height: 20px;
        margin: 8px;
      }
    }
    kakao-wysiwyg > span[data-block="text"] .kakao-wysiwyg-md-task:focus-visible {
      outline: var(--kakao-wysiwyg-focus-width, 2px) solid var(--kakao-wysiwyg-focus, var(--kakao-color-focus, #2563eb));
      outline-offset: var(--kakao-wysiwyg-focus-offset, 2px);
    }
    kakao-wysiwyg > span[data-block="text"][data-md-done] > .kakao-wysiwyg-md-body {
      color: var(--kakao-wysiwyg-muted, var(--kakao-color-muted, #62626c));
      text-decoration: line-through;
    }
    kakao-wysiwyg > span[data-block="text"] code.kakao-wysiwyg-md-code {
      font-family: var(--kakao-font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
      font-size: 0.875em;
      padding: 0.1em 0.35em;
      border-radius: var(--kakao-radius-xs, 4px);
      background: var(--kakao-wysiwyg-bg, var(--kakao-color-bg, #ffffff));
      border: 1px solid var(--kakao-wysiwyg-line, var(--kakao-color-line, #e5e7eb));
    }
    kakao-wysiwyg > span[data-block="text"] a.kakao-wysiwyg-md-link {
      color: var(--kakao-color-primary, #4f46e5);
      text-decoration: underline;
      text-underline-offset: 2px;
    }
    kakao-wysiwyg > span[data-block="text"] a.kakao-wysiwyg-md-link:focus-visible {
      outline: var(--kakao-wysiwyg-focus-width, 2px) solid var(--kakao-wysiwyg-focus, var(--kakao-color-focus, #2563eb));
      outline-offset: var(--kakao-wysiwyg-focus-offset, 2px);
      border-radius: var(--kakao-radius-xs, 4px);
    }
    kakao-wysiwyg[disabled] > span[data-block="text"] {
      cursor: not-allowed;
    }
    kakao-wysiwyg[disabled] > span[data-block="text"][data-ui-group] {
      --kakao-checkbox-disabled-opacity: 1;
      --kakao-radio-group-disabled-opacity: 1;
    }
    kakao-wysiwyg > span[data-block="element"] {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.5rem;
      padding: 6px 8px;
      box-sizing: border-box;
      border-radius: var(--kakao-radius-lg, 14px);
      background: var(--kakao-wysiwyg-bg, var(--kakao-color-bg, #ffffff));
      border: 1px solid var(--kakao-wysiwyg-line, var(--kakao-color-line, #e5e7eb));
    }
    kakao-wysiwyg > span[data-block="element"][data-display="inline"] {
      display: inline-flex;
      width: auto;
      padding: 3px 6px;
    }
    kakao-wysiwyg > span[data-block="element"] > .kakao-wysiwyg-el-body {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.4rem;
      flex: 1 1 auto;
      min-width: 0;
    }
    kakao-wysiwyg > span[data-block="element"] > .kakao-wysiwyg-el-body > :is(kakao-select, kakao-combobox, kakao-text-input, kakao-textarea, kakao-date-input, kakao-time-input, kakao-number-input, kakao-tag-input, kakao-slider, kakao-step-switch, kakao-radio-group, kakao-color-picker, kakao-rating) {
      flex: 1 1 8rem;
      min-width: 0;
    }
    kakao-wysiwyg > span[data-block="element"] > button[data-wysiwyg-revert] {
      flex: none;
      align-self: flex-start;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      padding: 0;
      border: 0;
      border-radius: var(--kakao-radius-xs, 4px);
      background: transparent;
      color: var(--kakao-wysiwyg-muted, var(--kakao-color-muted, #62626c));
      cursor: pointer;
    }
    kakao-wysiwyg > span[data-block="element"] > button[data-wysiwyg-revert]:hover {
      background: var(--kakao-wysiwyg-hover-bg, var(--kakao-color-subtle-strong, #e6e6e8));
      color: var(--kakao-wysiwyg-text, var(--kakao-color-text, #18181b));
    }
    kakao-wysiwyg > span[data-block="element"] > button[data-wysiwyg-revert]:focus-visible {
      outline: var(--kakao-wysiwyg-focus-width, 2px) solid var(--kakao-wysiwyg-focus, var(--kakao-color-focus, #2563eb));
      outline-offset: var(--kakao-wysiwyg-focus-offset, 2px);
    }
    kakao-wysiwyg > span[data-block="element"] > button[data-wysiwyg-revert] svg {
      width: 14px;
      height: 14px;
    }
    kakao-wysiwyg > span[data-block="action"],
    kakao-wysiwyg > span[data-block="text"][data-ui-action] {
      display: flex;
      align-items: center;
      padding-top: 2px;
      white-space: normal;
      cursor: default;
    }
    kakao-wysiwyg button[data-wysiwyg-add] {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.4rem;
      width: 100%;
      min-height: 36px;
      padding: 6px 10px;
      box-sizing: border-box;
      border: 1px dashed var(--kakao-wysiwyg-action-border, var(--kakao-color-border, #82828b));
      border-radius: var(--kakao-radius-sm, 6px);
      background: transparent;
      color: var(--kakao-wysiwyg-muted, var(--kakao-color-muted, #62626c));
      font: inherit;
      font-size: 0.875rem;
      font-weight: 550;
      cursor: pointer;
      transition: background-color 150ms ease, color 150ms ease, border-color 150ms ease;
    }
    kakao-wysiwyg button[data-wysiwyg-add]:hover:not(:disabled) {
      background: var(--kakao-wysiwyg-hover-bg, var(--kakao-color-subtle-strong, #e6e6e8));
      color: var(--kakao-wysiwyg-text, var(--kakao-color-text, #18181b));
      border-color: var(--kakao-wysiwyg-text, var(--kakao-color-text, #18181b));
    }
    kakao-wysiwyg button[data-wysiwyg-add]:focus-visible {
      outline: var(--kakao-wysiwyg-focus-width, 2px) solid var(--kakao-wysiwyg-focus, var(--kakao-color-focus, #2563eb));
      outline-offset: var(--kakao-wysiwyg-focus-offset, 2px);
    }
    kakao-wysiwyg button[data-wysiwyg-add] svg {
      width: 14px;
      height: 14px;
      flex: none;
    }
    kakao-wysiwyg button[data-wysiwyg-add]:disabled {
      cursor: not-allowed;
    }
    @media (prefers-reduced-motion: reduce) {
      kakao-wysiwyg > span[data-block="element"],
      kakao-wysiwyg button[data-wysiwyg-add] { transition: none; animation: none; }
    }
  `;

  function ensurePageStyles() {
    if (document.getElementById('kakao-wysiwyg-blocks')) return;
    const style = document.createElement('style');
    style.id = 'kakao-wysiwyg-blocks';
    style.textContent = PAGE_CSS;
    document.head.prepend(style);
  }

  /* The first frame: the initial shadow markup, the one render source for the
     browser (TEMPLATE) and the server (tools/export-first-frames.js writes it to
     wysiwyg.frame.html, pasted into the element as a declarative shadow root). */
  const FIRST_FRAME = `
    <style>
      :host {
        /* @kakao-settings:start prefix=--kakao-wysiwyg- (written by construction.html, edit there) */
        --_bg: var(--kakao-wysiwyg-bg, var(--kakao-color-bg, #ffffff));
        --_text: var(--kakao-wysiwyg-text, var(--kakao-color-text, #18181b));
        --_muted: var(--kakao-wysiwyg-muted, var(--kakao-color-muted, #62626c));
        --_border: var(--kakao-wysiwyg-border, var(--kakao-color-field-border, #ececef));
        --_action-border: var(--kakao-wysiwyg-action-border, var(--kakao-color-border, #82828b));
        --_line: var(--kakao-wysiwyg-line, var(--kakao-color-line, #e5e7eb));
        --_subtle: var(--kakao-wysiwyg-subtle, var(--kakao-color-subtle, #f0f0f1));
        --_hover-bg: var(--kakao-wysiwyg-hover-bg, var(--kakao-color-subtle-strong, #e6e6e8));
        --_focus: var(--kakao-wysiwyg-focus, var(--kakao-color-focus, #2563eb));
        --_danger: var(--kakao-wysiwyg-danger, var(--kakao-color-danger, #dc2626));
        --_font: var(--kakao-wysiwyg-font, 0.95rem/1.4 var(--kakao-font-family, system-ui, -apple-system, sans-serif));
        --_height: var(--kakao-wysiwyg-height, 44px);
        --_padding-x: var(--kakao-wysiwyg-padding-x, 12px);
        --_padding-y: var(--kakao-wysiwyg-padding-y, 10px);
        --_line-gap: var(--kakao-wysiwyg-line-gap, 8px);
        --_col-gap: var(--kakao-wysiwyg-col-gap, 8px);
        --_radius: var(--kakao-wysiwyg-radius, var(--kakao-radius-md, 10px));
        --_icon-size: var(--kakao-wysiwyg-icon-size, 15px);
        --_clear-size: var(--kakao-wysiwyg-clear-size, 22px);
        --_label-gap: var(--kakao-wysiwyg-label-gap, 6px);
        --_message-gap: var(--kakao-wysiwyg-message-gap, 5px);
        --_label-weight: var(--kakao-wysiwyg-label-weight, 600);
        --_focus-width: var(--kakao-wysiwyg-focus-width, 2px);
        --_focus-offset: var(--kakao-wysiwyg-focus-offset, 2px);
        --_disabled-opacity: var(--kakao-wysiwyg-disabled-opacity, 0.55);
        --_sm-height: var(--kakao-wysiwyg-sm-height, 36px);
        --_sm-padding-x: var(--kakao-wysiwyg-sm-padding-x, 10px);
        --_sm-padding-y: var(--kakao-wysiwyg-sm-padding-y, 7px);
        --_lg-height: var(--kakao-wysiwyg-lg-height, 52px);
        --_lg-padding-x: var(--kakao-wysiwyg-lg-padding-x, 14px);
        --_lg-padding-y: var(--kakao-wysiwyg-lg-padding-y, 13px);
        /* @kakao-settings:end */
        display: block;
        container-type: inline-size;
        font: var(--_font);
        color: var(--_text);
      }
      :host([hidden]) { display: none; }
      :host([size="sm"]) {
        --_height: var(--_sm-height);
        --_padding-x: var(--_sm-padding-x);
        --_padding-y: var(--_sm-padding-y);
        font-size: 0.875rem;
      }
      :host([size="lg"]) {
        --_height: var(--_lg-height);
        --_padding-x: var(--_lg-padding-x);
        --_padding-y: var(--_lg-padding-y);
        font-size: 1rem;
      }
      :host([disabled]) { opacity: var(--_disabled-opacity); }

      .label {
        display: block;
        margin: 0 0 var(--_label-gap);
        font-weight: var(--_label-weight);
        font-size: 0.82rem;
        color: var(--_text);
        cursor: pointer;
      }
      .label:empty { display: none; }
      /* First frame, before the script runs: a label from the attributes
         keeps its row (one line) until the script writes it. */
      :host(:not(:defined)[label]) .label:empty { display: block; }
      :host(:not(:defined)[label]) .label:empty::before { content: "\\a0"; }

      .field {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr);
        box-sizing: border-box;
        min-height: var(--_height);
        background: var(--_bg);
        color: var(--_text);
        border: 1px solid var(--_border);
        border-radius: var(--_radius);
        transition: border-color 150ms ease, background-color 150ms ease;
      }
      :host([error]) .field { border-color: var(--_danger); }
      .field:has(textarea:focus-visible) {
        border-color: var(--_focus);
        outline: var(--_focus-width) solid var(--_focus);
        outline-offset: var(--_focus-offset);
      }
      :host([error]) .field:has(textarea:focus-visible) {
        border-color: var(--_danger);
        outline-color: var(--_danger);
      }

      .toolbar {
        grid-column: 1 / -1;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        min-height: 40px;
        padding: 6px var(--_padding-x);
        box-sizing: border-box;
        background: var(--_bg);
        border-bottom: 1px solid var(--_line);
        border-radius: calc(var(--_radius) - 1px) calc(var(--_radius) - 1px) 0 0;
      }
      :host([no-toolbar]) .toolbar { display: none; }

      .tool-btn {
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        min-height: 28px;
        padding: 3px 8px;
        box-sizing: border-box;
        border: 0;
        border-radius: var(--kakao-radius-sm, 6px);
        background: transparent;
        color: var(--_muted);
        font: inherit;
        font-size: 0.8125rem;
        font-weight: 550;
        cursor: pointer;
        transition: background-color 150ms ease, color 150ms ease;
      }
      .tool-btn:hover:not(:disabled) { background: var(--_subtle); color: var(--_text); }
      .tool-btn[aria-pressed="true"] {
        background: var(--_hover-bg);
        color: var(--_text);
        font-weight: 600;
      }
      .tool-btn:focus-visible {
        outline: var(--_focus-width) solid var(--_focus);
        outline-offset: var(--_focus-offset);
      }
      .tool-btn:disabled { cursor: not-allowed; }
      .tool-btn svg { width: 15px; height: 15px; flex: none; }
      @media (pointer: coarse) {
        .tool-btn { min-height: 36px; padding: 6px 10px; }
      }

      .source-pane {
        display: flex;
        align-items: flex-start;
        gap: calc(var(--_padding-x) * 0.6);
        min-width: 0;
        padding: 0 var(--_padding-x);
        background: var(--_bg);
        border-bottom-left-radius: calc(var(--_radius) - 1px);
      }
      :host([no-toolbar]) .source-pane {
        border-top-left-radius: calc(var(--_radius) - 1px);
      }

      .icon {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 1.2em;
        min-height: calc(var(--_height) - 2px);
        color: var(--_muted);
        font-size: var(--_icon-size);
      }
      .icon:not(.has-icon) { display: none; }
      ::slotted(svg) { width: 1em; height: 1em; flex: none; }

      textarea {
        box-sizing: border-box;
        flex: 1;
        min-width: 0;
        min-height: calc(var(--_height) - 2px);
        height: calc(var(--_height) - 2px);
        margin: 0;
        padding: var(--_padding-y) 0;
        border: 0;
        outline: none;
        background: none;
        color: inherit;
        font: inherit;
        resize: none;
        overflow-y: auto;
      }
      textarea::placeholder { color: var(--_muted); opacity: 1; }
      textarea:disabled { cursor: not-allowed; }

      .clear-wrap {
        flex: none;
        display: none;
        align-items: center;
        min-height: calc(var(--_height) - 2px);
      }
      :host([clearable]) .clear-wrap.has-value { display: inline-flex; }
      .clear {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        width: var(--_clear-size);
        height: var(--_clear-size);
        padding: 0;
        border: 0;
        border-radius: 50%;
        background: var(--_subtle);
        color: var(--_muted);
        cursor: pointer;
        font-size: 0.78rem;
        line-height: 1;
      }
      .clear:hover { background: var(--_hover-bg); color: var(--_text); }
      .clear:focus-visible { outline: var(--_focus-width) solid var(--_focus); outline-offset: var(--_focus-offset); }

      .preview-pane {
        position: relative;
        min-width: 0;
        container-type: inline-size;
        display: grid;
        grid-template-columns: repeat(12, minmax(0, 1fr));
        grid-auto-rows: max-content;
        align-content: start;
        align-items: stretch;
        gap: var(--_line-gap) var(--_col-gap);
        min-height: calc(var(--_height) - 2px);
        padding: var(--_padding-y) var(--_padding-x);
        box-sizing: border-box;
        background: var(--_subtle);
        border-inline-start: 1px solid var(--_line);
        border-bottom-right-radius: calc(var(--_radius) - 1px);
        overflow-y: auto;
      }
      :host([no-toolbar]) .preview-pane {
        border-top-right-radius: calc(var(--_radius) - 1px);
      }
      .preview-empty {
        grid-column: 1 / -1;
        color: var(--_muted);
        pointer-events: none;
        user-select: none;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        display: none;
      }
      .preview-pane.is-empty .preview-empty { display: block; }
      .preview-pane.is-empty ::slotted(span[data-block="text"]) { display: none; }

      ::slotted(span[data-block="text"]) {
        display: block;
        min-height: 1.4em;
        white-space: pre-wrap;
        word-break: break-word;
      }

      @container (max-width: 24rem) {
        .preview-pane { grid-template-columns: minmax(0, 1fr); }
        .preview-pane ::slotted(span[data-block]) { grid-column: 1 / -1 !important; grid-row: auto !important; }
      }

      :host([layout="stacked"]) .field {
        grid-template-columns: minmax(0, 1fr);
      }
      :host([layout="stacked"]) .source-pane {
        border-bottom-left-radius: 0;
      }
      :host([layout="stacked"][no-toolbar]) .source-pane {
        border-top-right-radius: calc(var(--_radius) - 1px);
      }
      :host([layout="stacked"]) .preview-pane {
        border-inline-start: 0;
        border-top: 1px solid var(--_line);
        border-top-right-radius: 0;
        border-bottom-left-radius: calc(var(--_radius) - 1px);
      }
      @container (max-width: 34rem) {
        .field { grid-template-columns: minmax(0, 1fr); }
        .source-pane { border-bottom-left-radius: 0; }
        :host([no-toolbar]) .source-pane { border-top-right-radius: calc(var(--_radius) - 1px); }
        .preview-pane {
          border-inline-start: 0;
          border-top: 1px solid var(--_line);
          border-top-right-radius: 0;
          border-bottom-left-radius: calc(var(--_radius) - 1px);
        }
      }

      .hint, .error {
        margin: var(--_message-gap) 0 0;
        font-family: var(--kakao-font-secondary, inherit);
        font-size: 0.78rem;
        color: var(--_muted);
      }
      .hint:empty, .error:empty { display: none; }
      /* First frame: a hint or error from the attributes keeps its row too. */
      :host(:not(:defined)[hint]:not([error])) .hint:empty,
      :host(:not(:defined)[error]) .error:empty { display: block; }
      :host(:not(:defined)[hint]:not([error])) .hint:empty::before,
      :host(:not(:defined)[error]) .error:empty::before { content: "\\a0"; }
      .error { color: var(--_danger); }
      :host([error]) .hint { display: none; }

      @media (prefers-reduced-motion: reduce) {
        .field, .tool-btn { transition: none; }
      }
    </style>
    <label class="label" part="label"></label>
    <div class="field" part="field">
      <div class="toolbar" part="toolbar" role="toolbar" aria-label="Editor tools">
        <button class="tool-btn" part="markdown-toggle" type="button" data-tool="markdown" aria-pressed="false">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="16" height="12" rx="2"/><path d="M5 13V7l2.5 3L10 7v6m3.5-5v5m0 0-1.5-1.5m1.5 1.5 1.5-1.5"/></svg>
          <span>Markdown</span>
        </button>
        <button class="tool-btn" part="ui-syntax-toggle" type="button" data-tool="ui-syntax" aria-pressed="false">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="3.5" width="6.5" height="5.5" rx="1.2"/><rect x="11" y="3.5" width="6.5" height="5.5" rx="1.2"/><rect x="2.5" y="11" width="15" height="5.5" rx="1.2"/></svg>
          <span>UI syntax</span>
        </button>
        <slot name="toolbar"></slot>
      </div>
      <div class="source-pane" part="source">
        <span class="icon" part="icon" aria-hidden="true"><slot name="icon"></slot></span>
        <textarea part="input" rows="1"></textarea>
        <span class="clear-wrap" part="clear-wrap">
          <button class="clear" part="clear" type="button" tabindex="-1" aria-label="Clear">✕</button>
        </span>
      </div>
      <div class="preview-pane is-empty" part="preview" role="region" aria-label="Rendered">
        <span class="preview-empty" part="preview-empty" aria-hidden="true">Rendered preview…</span>
        <slot></slot>
      </div>
    </div>
    <p class="hint" part="hint" id="hint"></p>
    <p class="error" part="error" id="error" role="alert"></p>
  `;
  const TEMPLATE = document.createElement('template');
  TEMPLATE.innerHTML = FIRST_FRAME;

  const REVERT_SVG = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h7a3.5 3.5 0 1 1 0 7H7"/><path d="M5.5 4.5 3 7l2.5 2.5"/></svg>';
  const REMOVE_SVG = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4.5 4.5l7 7m0-7-7 7"/></svg>';
  const PLUS_SVG = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M8 3.25v9.5M3.25 8h9.5"/></svg>';
  const FORBIDDEN_TAGS = new Set(['SCRIPT', 'IFRAME', 'OBJECT', 'EMBED', 'STYLE', 'LINK', 'META', 'BASE']);
  const VALIDITY_FLAGS = ['valueMissing'];

  /** An adopted declarative root got its slots filled while the page was parsed,
      before any listener: replay slotchange for the filled ones, as a fresh root fires it. */
  function replaySlots(root) {
    queueMicrotask(() => root.querySelectorAll('slot').forEach((slot) => {
      if (slot.assignedNodes().length) slot.dispatchEvent(new Event('slotchange', { bubbles: true }));
    }));
  }

  /** Escape HTML special characters before applying inline formatting. */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /** Escape a JSON string for safe single-quoted HTML attribute embedding. */
  function escapeAttrSingle(str) {
    return String(str).replace(/&/g, '&amp;').replace(/'/g, '&#39;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /** Convert inline Markdown (code, links, bold, italic, strikethrough) safely from raw text. */
  function renderInlineMarkdown(raw) {
    const codeSlots = [];
    let s = escapeHtml(raw).replace(/`([^`]+)`/g, (_, inner) => {
      const token = `\u0000CODE${codeSlots.length}\u0000`;
      codeSlots.push(`<code class="kakao-wysiwyg-md-code">${inner}</code>`);
      return token;
    });
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (full, label, href) => {
      const cleanHref = href.replace(/&amp;/g, '&');
      if (!/^(https?:\/\/|mailto:|\/|#)/i.test(cleanHref)) return full;
      return `<a class="kakao-wysiwyg-md-link" href="${escapeHtml(cleanHref)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
    });
    s = s.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/__([^_]+)__/g, '<strong>$1</strong>');
    s = s.replace(/~~([^~]+)~~/g, '<del>$1</del>');
    s = s.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>');
    s = s.replace(/(^|\s)_([^_]+)_(?=\s|[.,!?;:]|$)/g, '$1<em>$2</em>');
    return s.replace(/\u0000CODE(\d+)\u0000/g, (_, i) => codeSlots[Number(i)] || '');
  }

  /* -------------------------- UI Prototyping Shorthand Parser -------------------------- */

  /** Split a source line on top-level `|` characters (ignoring pipes inside (), [], "" or ``). */
  function splitPipeCells(line) {
    const cells = [];
    let cur = '';
    let paren = 0;
    let bracket = 0;
    let quote = '';
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (quote) {
        cur += ch;
        if (ch === quote && line[i - 1] !== '\\') quote = '';
        continue;
      }
      if (ch === '"' || ch === '`') { quote = ch; cur += ch; continue; }
      if (ch === '(') { paren++; cur += ch; continue; }
      if (ch === ')' && paren > 0) { paren--; cur += ch; continue; }
      if (ch === '[') { bracket++; cur += ch; continue; }
      if (ch === ']' && bracket > 0) { bracket--; cur += ch; continue; }
      if (ch === '|' && paren === 0 && bracket === 0) {
        cells.push(cur);
        cur = '';
        continue;
      }
      cur += ch;
    }
    cells.push(cur);
    return cells;
  }

  /** Parse a single cell of UI prototyping shorthand into a structured descriptor (or null if plain text). */
  function parseUiCell(rawCell) {
    const raw = rawCell.trim();
    if (!raw) return null;

    // Standalone button: [Button: Save] or [Button primary|secondary|ghost|danger: Save]
    const btnM = raw.match(/^\[(?:Button|Btn)(?:\s+(primary|secondary|ghost|danger))?:\s*([^\]]+)\]$/i);
    if (btnM) {
      const variant = (btnM[1] || 'primary').toLowerCase();
      const label = btnM[2].trim();
      return {
        kind: 'button',
        sig: `btn:${variant}:${label}`,
        label,
        html: `<kakao-button label="${escapeHtml(label)}" variant="${variant}" size="sm"></kakao-button>`,
        format: () => raw,
        blank: () => raw,
      };
    }

    // Leading checkbox without colon: [x] Label or [ ] Label
    const leadCb = raw.match(/^\[([ xX])\]\s+(.+)$/);
    if (leadCb) {
      const checked = leadCb[1].toLowerCase() === 'x';
      const label = leadCb[2].trim();
      return {
        kind: 'checkbox',
        sig: `cb-lead:${label}`,
        label,
        value: checked,
        html: `<kakao-checkbox label="${escapeHtml(label)}" size="sm"${checked ? ' checked' : ''}></kakao-checkbox>`,
        format: (ctrl) => `[${ctrl.checked ? 'x' : ' '}] ${label}`,
        blank: () => `[ ] ${label}`,
      };
    }

    // Key: value patterns (split on first colon so labels like "Ist Strassenhund?: [x]" work!)
    const colonIdx = raw.indexOf(':');
    if (colonIdx <= 0) return null;
    const label = raw.slice(0, colonIdx).trim();
    const rest = raw.slice(colonIdx + 1).trim();
    if (!label) return null;

    // 1. Checkbox: Label: [x] or Label: [ ]
    const cbM = rest.match(/^\[([ xX])\]$/);
    if (cbM) {
      const checked = cbM[1].toLowerCase() === 'x';
      return {
        kind: 'checkbox',
        sig: `cb:${label}`,
        label,
        value: checked,
        html: `<kakao-checkbox label="${escapeHtml(label)}" size="sm"${checked ? ' checked' : ''}></kakao-checkbox>`,
        format: (ctrl) => `${label}: [${ctrl.checked ? 'x' : ' '}]`,
        blank: () => `${label}: [ ]`,
      };
    }

    // 2. Options-based controls:
    //    Label: Val (Optionen: A, B, C) | (Options: A, B, C) | (Multi: A, B) | (Vorschläge: A, B) | (Radio: A, B) | (A, B, C)
    const optM = rest.match(/^(.*?)\s*\((?:(Optionen|Options|Multi|Mehrfach|Vorschläge|Vorschlaege|Suggestions|Radio)\s*:\s*)?([^()]+)\)$/i);
    if (optM) {
      const valRaw = optM[1].trim();
      const kw = (optM[2] || '').trim();
      const kwLower = kw.toLowerCase();
      const opts = optM[3].split(',').map((s) => s.trim()).filter(Boolean);
      if (kw || opts.length >= 2) {
        const kwPrefix = kw ? `${kw}: ` : '';
        const listSuffix = `(${kwPrefix}${opts.join(', ')})`;

        if (kwLower === 'vorschläge' || kwLower === 'vorschlaege' || kwLower === 'suggestions') {
          const listJson = escapeAttrSingle(JSON.stringify(opts));
          return {
            kind: 'combobox',
            sig: `combo:${label}:${opts.join('|')}`,
            label,
            value: valRaw,
            html: `<kakao-combobox label="${escapeHtml(label)}" size="sm" placeholder="Pick or type…"${valRaw ? ` value="${escapeHtml(valRaw)}"` : ''} list-data='${listJson}'></kakao-combobox>`,
            format: (ctrl) => {
              const v = String(ctrl.value ?? '').trim();
              return v ? `${label}: ${v} ${listSuffix}` : `${label}: ${listSuffix}`;
            },
            blank: () => `${label}: ${listSuffix}`,
          };
        }

        const listData = opts.map((o) => ({ value: o, label: o }));
        const listJson = escapeAttrSingle(JSON.stringify(listData));

        if (kwLower === 'radio') {
          const matched = opts.find((o) => o.toLowerCase() === valRaw.toLowerCase()) || valRaw;
          return {
            kind: 'radio',
            sig: `radio:${label}:${opts.join('|')}`,
            label,
            value: matched,
            html: `<kakao-radio-group label="${escapeHtml(label)}" size="sm" orientation="horizontal"${matched ? ` value="${escapeHtml(matched)}"` : ''} list-data='${listJson}'></kakao-radio-group>`,
            format: (ctrl) => {
              const v = String(ctrl.value ?? '').trim();
              return v ? `${label}: ${v} ${listSuffix}` : `${label}: ${listSuffix}`;
            },
            blank: () => `${label}: ${listSuffix}`,
          };
        }

        const isMulti = kwLower === 'multi' || kwLower === 'mehrfach';
        if (isMulti) {
          const chosen = valRaw.replace(/^\[|\]$/g, '').split(',').map((s) => s.trim()).filter(Boolean);
          const valAttr = chosen.length ? ` value="${escapeHtml(chosen.join(','))}"` : '';
          return {
            kind: 'select-multi',
            sig: `select-m:${label}:${opts.join('|')}`,
            label,
            value: chosen.join(', '),
            html: `<kakao-select label="${escapeHtml(label)}" size="sm" multiple${valAttr} list-data='${listJson}'></kakao-select>`,
            format: (ctrl) => {
              const arr = Array.isArray(ctrl.value) ? ctrl.value : (ctrl.value ? String(ctrl.value).split(',').map((s) => s.trim()).filter(Boolean) : []);
              return arr.length ? `${label}: ${arr.join(', ')} ${listSuffix}` : `${label}: ${listSuffix}`;
            },
            blank: () => `${label}: ${listSuffix}`,
          };
        }

        const matched = opts.find((o) => o.toLowerCase() === valRaw.toLowerCase()) || (valRaw ? valRaw : '');
        return {
          kind: 'select',
          sig: `select:${label}:${opts.join('|')}`,
          label,
          value: matched,
          html: `<kakao-select label="${escapeHtml(label)}" size="sm"${matched ? ` value="${escapeHtml(matched)}"` : ''} list-data='${listJson}'></kakao-select>`,
          format: (ctrl) => {
            const v = String(ctrl.value ?? '').trim();
            return v ? `${label}: ${v} ${listSuffix}` : `${label}: ${listSuffix}`;
          },
          blank: () => `${label}: ${listSuffix}`,
        };
      }
    }

    // 3. Color picker: Label: #rrggbb
    const colorM = rest.match(/^(#[0-9a-f]{6})$/i) || rest.match(/^\[(?:color|farbe)\](?:\s*(#[0-9a-f]{6}))?$/i);
    if (colorM) {
      const hex = colorM[1] || '';
      return {
        kind: 'color',
        sig: `color:${label}`,
        label,
        value: hex,
        html: `<kakao-color-picker label="${escapeHtml(label)}"${hex ? ` value="${escapeHtml(hex)}"` : ''}></kakao-color-picker>`,
        format: (ctrl) => {
          const v = String(ctrl.value ?? '').trim();
          return v ? `${label}: ${v}` : `${label}: [color]`;
        },
        blank: () => `${label}: [color]`,
      };
    }

    // 4. Number input: Label: #24 or Label: #24 (0..100) or Label: [number] / [zahl]
    const numM = rest.match(/^#(-?\d+(?:\.\d+)?)(?:\s*\((-?\d+(?:\.\d+)?)\.\.(-?\d+(?:\.\d+)?)\))?$/)
      || rest.match(/^\[(?:number|zahl)(?:\s+(-?\d+(?:\.\d+)?)\.\.(-?\d+(?:\.\d+)?))?\](?:\s*(-?\d+(?:\.\d+)?))?$/i);
    if (numM) {
      const isBracket = rest.startsWith('[');
      const val = isBracket ? (numM[3] ?? '') : (numM[1] ?? '');
      const min = isBracket ? numM[1] : numM[2];
      const max = isBracket ? numM[2] : numM[3];
      const rangeSuffix = min != null && max != null ? ` (${min}..${max})` : '';
      const attrs = [
        val !== '' ? `value="${escapeHtml(val)}"` : '',
        min != null ? `min="${escapeHtml(min)}"` : '',
        max != null ? `max="${escapeHtml(max)}"` : '',
        'step="1"',
      ].filter(Boolean).join(' ');
      return {
        kind: 'number',
        sig: `num:${label}:${min ?? ''}:${max ?? ''}`,
        label,
        value: val,
        html: `<kakao-number-input label="${escapeHtml(label)}" size="sm"><input type="number" ${attrs} /></kakao-number-input>`,
        format: (ctrl) => {
          const inp = ctrl.querySelector('input[type="number"]');
          const v = inp ? String(inp.value ?? '').trim() : '';
          if (v === '') return rangeSuffix ? `${label}: [number ${min}..${max}]` : `${label}: [number]`;
          return `${label}: #${v}${rangeSuffix}`;
        },
        blank: () => (rangeSuffix ? `${label}: [number ${min}..${max}]` : `${label}: [number]`),
      };
    }

    // 5. Slider: Label: 60% (0..100) or Label: [slider 0..100] 60
    const sliderM = rest.match(/^(-?\d+(?:\.\d+)?)%\s*\((-?\d+(?:\.\d+)?)\.\.(-?\d+(?:\.\d+)?)\)$/)
      || rest.match(/^\[slider(?:\s+(-?\d+(?:\.\d+)?)\.\.(-?\d+(?:\.\d+)?))?\](?:\s*(-?\d+(?:\.\d+)?))?$/i);
    if (sliderM) {
      const isBracket = rest.startsWith('[');
      const min = (isBracket ? sliderM[1] : sliderM[2]) ?? '0';
      const max = (isBracket ? sliderM[2] : sliderM[3]) ?? '100';
      const val = (isBracket ? sliderM[3] : sliderM[1]) ?? min;
      return {
        kind: 'slider',
        sig: `slider:${label}:${min}:${max}`,
        label,
        value: val,
        html: `<kakao-slider label="${escapeHtml(label)}" min="${escapeHtml(min)}" max="${escapeHtml(max)}" value="${escapeHtml(val)}"></kakao-slider>`,
        format: (ctrl) => `${label}: ${ctrl.value}% (${min}..${max})`,
        blank: () => `${label}: ${min}% (${min}..${max})`,
      };
    }

    // 6. Date input: Label: 2026-12-20 or Label: [date] / [datum]
    const dateM = rest.match(/^(\d{4}-\d{2}-\d{2})$/) || rest.match(/^\[(?:date|datum)\](?:\s*(\d{4}-\d{2}-\d{2}))?$/i);
    if (dateM) {
      const val = dateM[1] || '';
      return {
        kind: 'date',
        sig: `date:${label}`,
        label,
        value: val,
        html: `<kakao-date-input label="${escapeHtml(label)}" size="sm"${val ? ` value="${escapeHtml(val)}"` : ''}></kakao-date-input>`,
        format: (ctrl) => {
          const v = String(ctrl.value ?? '').trim();
          return v ? `${label}: ${v}` : `${label}: [date]`;
        },
        blank: () => `${label}: [date]`,
      };
    }

    // 7. Time input: Label: 14:30 or Label: [time] / [zeit]
    const timeM = rest.match(/^(\d{2}:\d{2})$/) || rest.match(/^\[(?:time|zeit)\](?:\s*(\d{2}:\d{2}))?$/i);
    if (timeM) {
      const val = timeM[1] || '';
      return {
        kind: 'time',
        sig: `time:${label}`,
        label,
        value: val,
        html: `<kakao-time-input label="${escapeHtml(label)}" size="sm"${val ? ` value="${escapeHtml(val)}"` : ''}></kakao-time-input>`,
        format: (ctrl) => {
          const v = String(ctrl.value ?? '').trim();
          return v ? `${label}: ${v}` : `${label}: [time]`;
        },
        blank: () => `${label}: [time]`,
      };
    }

    // 8. Rating: Label: 4/5 or Label: ****/5
    const rateM = rest.match(/^(\d+(?:\.\d+)?|\*{1,10})\s*\/\s*(\d+)$/);
    if (rateM) {
      const val = rateM[1].startsWith('*') ? String(rateM[1].length) : rateM[1];
      const max = rateM[2];
      return {
        kind: 'rating',
        sig: `rating:${label}:${max}`,
        label,
        value: val,
        html: `<kakao-rating label="${escapeHtml(label)}" size="sm" value="${escapeHtml(val)}" max="${escapeHtml(max)}"></kakao-rating>`,
        format: (ctrl) => `${label}: ${ctrl.value || 0}/${max}`,
        blank: () => `${label}: 0/${max}`,
      };
    }

    // 9. Tag input: Label: [a, b, c] (2+ items) or Label: [tags: a, b] or Label: [tags]
    const tagExplicit = rest.match(/^\[tags(?::\s*([^\]]*))?\]$/i);
    const tagList = !tagExplicit && rest.match(/^\[([^[\]]+,[^[\]]+)\]$/);
    if (tagExplicit || tagList) {
      const rawTags = tagExplicit ? (tagExplicit[1] || '') : tagList[1];
      const tags = rawTags.split(',').map((s) => s.trim()).filter(Boolean).join(', ');
      return {
        kind: 'tags',
        sig: `tags:${label}`,
        label,
        value: tags,
        html: `<kakao-tag-input label="${escapeHtml(label)}" size="sm"${tags ? ` value="${escapeHtml(tags)}"` : ''}></kakao-tag-input>`,
        format: (ctrl) => {
          const v = String(ctrl.value ?? '').trim();
          return v ? `${label}: [tags: ${v}]` : `${label}: [tags]`;
        },
        blank: () => `${label}: [tags]`,
      };
    }

    // 10. Textarea: Label: ...text or Label: [textarea] text
    const areaM = rest.match(/^\.\.\.(.*)$/) || rest.match(/^\[textarea\](?:\s*(.*))$/i);
    if (areaM) {
      const val = (areaM[1] || '').trim();
      return {
        kind: 'textarea',
        sig: `area:${label}`,
        label,
        value: val,
        html: `<kakao-textarea label="${escapeHtml(label)}" size="sm" rows="2" autosize${val ? ` value="${escapeHtml(val)}"` : ''}></kakao-textarea>`,
        format: (ctrl) => `${label}: ...${String(ctrl.value ?? '').replace(/\r?\n+/g, ' ')}`,
        blank: () => `${label}: ...`,
      };
    }

    // 11. Text input: Label: "value", Label: ___, or Label: [input] value
    const txtQuote = rest.match(/^"(.*)"$/);
    const txtBlank = !txtQuote && /^_{3,}$/.test(rest);
    const txtTag = !txtQuote && !txtBlank && rest.match(/^\[(?:input|text)\](?:\s*(.*))$/i);
    if (txtQuote || txtBlank || txtTag) {
      const val = txtQuote ? txtQuote[1] : (txtTag ? (txtTag[1] || '').trim() : '');
      return {
        kind: 'text-input',
        sig: `input:${label}`,
        label,
        value: val,
        html: `<kakao-text-input label="${escapeHtml(label)}" size="sm"${val ? ` value="${escapeHtml(val)}"` : ''}></kakao-text-input>`,
        format: (ctrl) => `${label}: "${String(ctrl.value ?? '')}"`,
        blank: () => `${label}: ""`,
      };
    }

    return null;
  }

  /** Parse a full line in UI syntax mode: returns { type: 'action' | 'row', ... } or null. */
  function parseUiLine(rawLine) {
    const trimmed = String(rawLine || '').trim();
    if (!trimmed) return null;

    // Repeatable entry button: [+ Neuer Hund] or [+ New entry]
    const addM = trimmed.match(/^\[\+\s*([^\]]+)\]$/);
    if (addM) {
      return { type: 'action', label: addM[1].trim() };
    }

    const parts = splitPipeCells(rawLine);
    const parsed = parts.map((raw) => ({ raw, spec: parseUiCell(raw) }));
    if (!parsed.some((p) => p.spec)) return null;
    return {
      type: 'row',
      sig: parsed.map((p) => (p.spec ? p.spec.sig : 'plain')).join('||'),
      cells: parsed,
    };
  }

  /** Parse a multi-line checkbox/radio group item line: `- [ ] Label`, `[x] Label`, `- ( ) Label`, `(x) Label`. */
  function parseGroupItemLine(rawLine) {
    const raw = String(rawLine || '');
    const cb = raw.match(/^(\s*(?:[-*]\s+)?)\[([ xX])\]\s+(.+)$/);
    if (cb) {
      return { kind: 'checkbox', prefix: cb[1], checked: cb[2].toLowerCase() === 'x', label: cb[3].trim() };
    }
    const rd = raw.match(/^(\s*(?:[-*]\s+)?)\(([ xXoO*•])\)\s+(.+)$/);
    if (rd) {
      return { kind: 'radio', prefix: rd[1], checked: rd[2] !== ' ', label: rd[3].trim() };
    }
    return null;
  }

  /** Produce the blank-values version of a parsed UI row or group line for `[+ New entry]` cloning. */
  function blankUiLine(rawLine) {
    const item = parseGroupItemLine(rawLine);
    if (item) {
      return item.kind === 'checkbox'
        ? `${item.prefix}[ ] ${item.label}`
        : `${item.prefix}( ) ${item.label}`;
    }
    const trimmed = String(rawLine || '').trim();
    if (trimmed === '|') return '|';
    if (/^[^:\n]+:$/.test(trimmed)) return trimmed;
    const parsed = parseUiLine(rawLine);
    if (!parsed || parsed.type !== 'row') return '';
    return parsed.cells.map((c) => (c.spec ? c.spec.blank() : c.raw.trim())).join(' | ');
  }

  /** Parse an HTML string into a sanitized DocumentFragment (strips scripts & inline handlers,
      and repairs bare <kakao-number-input> missing its required child <input type="number">). */
  function parseSafeHtml(html) {
    const tpl = document.createElement('template');
    tpl.innerHTML = String(html || '');
    const clean = (root) => {
      for (const child of Array.from(root.children)) {
        if (FORBIDDEN_TAGS.has(child.tagName)) {
          child.remove();
          continue;
        }
        for (const attr of Array.from(child.attributes)) {
          const n = attr.name.toLowerCase();
          if (n.startsWith('on')) child.removeAttribute(attr.name);
          else if ((n === 'href' || n === 'src' || n === 'action') && /^\s*javascript:/i.test(attr.value)) {
            child.removeAttribute(attr.name);
          }
        }
        if (child.localName === 'kakao-number-input' && !child.querySelector('input[type="number"]')) {
          const inp = document.createElement('input');
          inp.type = 'number';
          ['value', 'min', 'max', 'step', 'name', 'placeholder'].forEach((k) => {
            if (child.hasAttribute(k)) {
              inp.setAttribute(k, child.getAttribute(k));
              child.removeAttribute(k);
            }
          });
          if (!child.hasAttribute('label') && !inp.hasAttribute('aria-label')) {
            inp.setAttribute('aria-label', 'Number');
          }
          child.appendChild(inp);
        }
        clean(child);
      }
    };
    clean(tpl.content);
    return tpl.content;
  }

  /** Normalize grid placement ({ row, col, span }) onto a block element. */
  function applyBlockLayout(span, layout) {
    if (!layout || typeof layout !== 'object') return;
    const rawSpan = layout.span;
    const rawCol = layout.col;
    const rawRow = layout.row;

    let spanNum = null;
    if (rawSpan === 'full') spanNum = 12;
    else if (rawSpan === 'half') spanNum = 6;
    else if (rawSpan === 'third') spanNum = 4;
    else if (rawSpan === 'quarter') spanNum = 3;
    else if (rawSpan != null && rawSpan !== '') {
      const n = Number(rawSpan);
      if (Number.isFinite(n) && n >= 1 && n <= 12) spanNum = Math.round(n);
    }

    if (spanNum != null) span.dataset.span = String(spanNum);
    else if ('span' in layout) delete span.dataset.span;

    if (rawCol != null && rawCol !== '') span.dataset.col = String(rawCol);
    else if ('col' in layout) delete span.dataset.col;

    if (rawRow != null && rawRow !== '') span.dataset.row = String(rawRow);
    else if ('row' in layout) delete span.dataset.row;

    const colVal = span.dataset.col;
    const spanVal = span.dataset.span;
    if (colVal && colVal.includes('/')) {
      span.style.setProperty('--_w-col', colVal);
    } else if (colVal && spanVal) {
      span.style.setProperty('--_w-col', `${colVal} / span ${spanVal}`);
    } else if (colVal) {
      span.style.setProperty('--_w-col', `${colVal} / -1`);
    } else if (spanVal) {
      span.style.setProperty('--_w-col', `span ${spanVal}`);
    } else {
      span.style.removeProperty('--_w-col');
    }

    if (span.dataset.row) span.style.setProperty('--_w-row', span.dataset.row);
    else span.style.removeProperty('--_w-row');
  }

  function readBlockLayout(el) {
    const out = {};
    if (el.dataset.row) out.row = Number(el.dataset.row) || el.dataset.row;
    if (el.dataset.col) out.col = Number(el.dataset.col) || el.dataset.col;
    if (el.dataset.span) out.span = Number(el.dataset.span) || el.dataset.span;
    return out;
  }

  /** Parse list-data JSON array on a control, if present. */
  function parseListData(ctrl) {
    const raw = ctrl.getAttribute('list-data');
    if (!raw) return null;
    try {
      const items = JSON.parse(raw);
      return Array.isArray(items) ? items : null;
    } catch {
      return null;
    }
  }

  /** Read the human-readable display value of an embedded control. */
  function readControlDisplay(ctrl) {
    if (!ctrl) return '';
    const tag = ctrl.localName || '';
    if (tag === 'kakao-number-input') {
      const inp = ctrl.querySelector('input[type="number"]');
      return inp ? String(inp.value ?? '') : '';
    }
    if (tag === 'kakao-checkbox' || (ctrl.type === 'checkbox' && 'checked' in ctrl)) {
      return ctrl.checked ? 'yes' : 'no';
    }
    const rawVal = ctrl.value;
    if (rawVal === undefined || rawVal === null || rawVal === '') {
      return tag === 'kakao-text-input' || tag === 'kakao-textarea' ? '' : (ctrl.textContent || '').trim();
    }
    const items = parseListData(ctrl);
    if (items) {
      if (Array.isArray(rawVal)) {
        return rawVal.map((v) => {
          const found = items.find((it) => it && typeof it === 'object' && String(it.value) === String(v));
          return found && found.label ? String(found.label) : String(v);
        }).join(', ');
      }
      const found = items.find((it) => it && typeof it === 'object' && String(it.value) === String(rawVal));
      if (found && found.label) return String(found.label);
    }
    const str = Array.isArray(rawVal) ? rawVal.join(', ') : String(rawVal);
    return str.replace(/\r?\n+/g, ' ');
  }

  /** Format the full source line for an element block after the user edits a widget on the right. */
  function formatWidgetLine(elBlock, meta) {
    const body = elBlock.querySelector(':scope > .kakao-wysiwyg-el-body') || elBlock;
    const ctrl = body.firstElementChild;
    const displayVal = readControlDisplay(ctrl);
    const orig = (meta && (meta.currentText ?? meta.originalText)) || '';

    if (meta && (meta.before != null || meta.after != null)) {
      return `${meta.before || ''}${displayVal}${meta.after || ''}`;
    }

    if (!orig) {
      const lbl = (meta && meta.label) || (ctrl && ctrl.getAttribute('label')) || '';
      return lbl ? `${lbl}: ${displayVal}`.trimEnd() : displayVal;
    }

    const parenMatch = orig.match(/(\s*\([^)]*\)\s*)$/);
    const suffix = parenMatch ? parenMatch[1].trimEnd() : '';
    const core = suffix ? orig.slice(0, orig.length - parenMatch[1].length) : orig;

    const outOf = core.match(/^(.*?)(\d+(?:\.\d+)?)(\s+out\s+of\s+\d+(?:\.\d+)?)\s*$/i);
    if (outOf && ctrl && ctrl.localName === 'kakao-rating' && displayVal) {
      return `${outOf[1]}${displayVal}${outOf[3]}${suffix}`;
    }

    const colonIdx = core.indexOf(':');
    if (colonIdx > -1) {
      const prefix = core.slice(0, colonIdx + 1);
      return `${prefix} ${displayVal}${suffix}`.trimEnd();
    }

    return `${displayVal}${suffix}`.trim();
  }

  /** Sync a parsed UI cell's new value directly into an already-rendered control in place. */
  function syncParsedUiCellValue(ctrl, spec) {
    if (!ctrl || !spec) return;
    if (spec.kind === 'checkbox') {
      if (ctrl.checked !== !!spec.value) ctrl.checked = !!spec.value;
    } else if (spec.kind === 'number') {
      const inp = ctrl.querySelector('input[type="number"]');
      if (inp && String(inp.value) !== String(spec.value ?? '')) inp.value = String(spec.value ?? '');
    } else if (spec.kind !== 'button') {
      const next = String(spec.value ?? '');
      if (String(ctrl.value ?? '') !== next) ctrl.value = next;
    }
  }

  /** Push a user-edited text line from the left textarea back into an existing right-side widget.
      Returns true if the widget accepted the edited value, false if the line no longer matches. */
  function trySyncLineIntoWidget(elBlock, meta, newLine) {
    const body = elBlock.querySelector(':scope > .kakao-wysiwyg-el-body') || elBlock;
    const ctrl = body.firstElementChild;
    if (!ctrl) return false;

    const tag = ctrl.localName || '';
    const parenMatch = newLine.match(/(\s*\([^)]*\)\s*)$/);
    const core = parenMatch ? newLine.slice(0, newLine.length - parenMatch[1].length) : newLine;
    const colonIdx = core.indexOf(':');
    const candidate = (colonIdx > -1 ? core.slice(colonIdx + 1) : core).trim();

    if (tag === 'kakao-text-input' || tag === 'kakao-textarea' || tag === 'kakao-combobox') {
      const orig = (meta && (meta.currentText ?? meta.originalText)) || '';
      const origColon = orig.indexOf(':');
      if (origColon > -1 && colonIdx < 0) return false;
      if (String(ctrl.value ?? '') !== candidate) ctrl.value = candidate;
      return true;
    }

    if (!candidate) {
      if (colonIdx < 0) return false;
      if (tag === 'kakao-number-input') {
        const inp = ctrl.querySelector('input[type="number"]');
        if (inp) inp.value = '';
        return true;
      }
      if (tag === 'kakao-checkbox') { ctrl.checked = false; return true; }
      if (tag === 'kakao-rating') { ctrl.value = 0; return true; }
      if (['kakao-select', 'kakao-radio-group', 'kakao-date-input', 'kakao-time-input', 'kakao-tag-input', 'kakao-color-picker'].includes(tag)) {
        ctrl.value = '';
        return true;
      }
      return false;
    }

    const items = parseListData(ctrl);
    if (items && (tag === 'kakao-select' || tag === 'kakao-step-switch' || tag === 'kakao-radio-group')) {
      const lower = candidate.toLowerCase();
      const match = items.find((it) => {
        if (typeof it === 'string') return it.toLowerCase() === lower;
        if (!it || typeof it !== 'object') return false;
        return String(it.value || '').toLowerCase() === lower || String(it.label || '').toLowerCase() === lower;
      });
      if (!match) return false;
      const val = typeof match === 'string' ? match : String(match.value);
      if (String(ctrl.value) !== val) ctrl.value = val;
      return true;
    }

    if (tag === 'kakao-date-input') {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(candidate)) return false;
      if (String(ctrl.value) !== candidate) ctrl.value = candidate;
      return true;
    }

    if (tag === 'kakao-time-input') {
      if (!/^\d{2}:\d{2}(?::\d{2})?$/.test(candidate)) return false;
      if (String(ctrl.value) !== candidate) ctrl.value = candidate;
      return true;
    }

    if (tag === 'kakao-number-input') {
      if (!/^-?\d+(?:\.\d+)?$/.test(candidate)) return false;
      const inp = ctrl.querySelector('input[type="number"]');
      if (!inp) return false;
      if (String(inp.value) !== candidate) inp.value = candidate;
      return true;
    }

    if (tag === 'kakao-slider') {
      if (!/^-?\d+(?:\.\d+)?$/.test(candidate)) return false;
      if (String(ctrl.value) !== candidate) ctrl.value = candidate;
      return true;
    }

    if (tag === 'kakao-rating') {
      const m = candidate.match(/^(\d+(?:\.\d+)?)(?:\s+out\s+of\s+\d+(?:\.\d+)?)?$/i);
      if (!m) return false;
      if (String(ctrl.value) !== m[1]) ctrl.value = m[1];
      return true;
    }

    if (tag === 'kakao-checkbox') {
      const lower = candidate.toLowerCase();
      if (/^(yes|true|on|checked|1)$/.test(lower)) { ctrl.checked = true; return true; }
      if (/^(no|false|off|unchecked|0)$/.test(lower)) { ctrl.checked = false; return true; }
      return false;
    }

    if (tag === 'kakao-color-picker') {
      if (!/^#[0-9a-f]{3,8}$/i.test(candidate)) return false;
      if (String(ctrl.value) !== candidate) ctrl.value = candidate;
      return true;
    }

    if (tag === 'kakao-tag-input') {
      if (String(ctrl.value) !== candidate) ctrl.value = candidate;
      return true;
    }

    return false;
  }

  /** Extract a clean, UNFILLED HTML snippet for cloning an element block into a fresh new entry. */
  function cloneControlBlankHtml(elBlock) {
    const body = elBlock.querySelector(':scope > .kakao-wysiwyg-el-body');
    if (!body || !body.firstElementChild) return '';
    const ctrl = body.firstElementChild;
    const tag = ctrl.localName;
    if (tag === 'kakao-number-input') {
      const inp = ctrl.querySelector('input[type="number"]');
      const label = ctrl.getAttribute('label');
      const size = ctrl.getAttribute('size');
      const attrs = [label ? `label="${label.replace(/"/g, '&quot;')}"` : '', size ? `size="${size}"` : ''].filter(Boolean).join(' ');
      const inpAttrs = inp ? ['min', 'max', 'step', 'placeholder', 'aria-label']
        .filter((k) => inp.hasAttribute(k))
        .map((k) => `${k}="${inp.getAttribute(k).replace(/"/g, '&quot;')}"`).join(' ') : 'min="0" step="1"';
      return `<kakao-number-input ${attrs}><input type="number" ${inpAttrs} /></kakao-number-input>`;
    }
    const clone = ctrl.cloneNode(true);
    clone.removeAttribute('id');
    clone.removeAttribute('value');
    clone.removeAttribute('checked');
    clone.removeAttribute('indeterminate');
    clone.querySelectorAll('[selected]').forEach((opt) => opt.removeAttribute('selected'));
    if (clone.hasAttribute('list-data')) {
      const items = parseListData(clone);
      if (items) {
        const stripSelected = (arr) => arr.map((it) => {
          if (!it || typeof it !== 'object') return it;
          const copy = { ...it };
          delete copy.selected;
          if (Array.isArray(copy.options)) copy.options = stripSelected(copy.options);
          return copy;
        });
        clone.setAttribute('list-data', JSON.stringify(stripSelected(items)));
      }
    }
    if (tag === 'kakao-rating') clone.setAttribute('value', '0');
    return clone.outerHTML;
  }

  /** Derive a blank "Key:" source line from an existing block so new entries start unfilled. */
  function blankSourceLine(lineText, meta) {
    const raw = String(lineText || '');
    const colon = raw.indexOf(':');
    if (colon > -1) return raw.slice(0, colon + 1);
    const lbl = meta && meta.label ? String(meta.label).trim() : '';
    return lbl ? `${lbl}:` : '';
  }

  let seq = 0;

  class KakaoWysiwyg extends HTMLElement {
    static get formAssociated() {
      return true;
    }

    static get observedAttributes() {
      return ['label', 'hint', 'error', 'placeholder', 'value', 'name',
        'required', 'disabled', 'readonly', 'size', 'layout', 'markdown', 'ui-syntax', 'no-toolbar',
        'icon', 'clearable', 'max-height', 'spellcheck', 'idle-delay', 'aria-label'];
    }

    constructor() {
      super();
      let shadow = this.shadowRoot;
      const adopted = !!shadow && !!shadow.querySelector('label.label');
      if (!adopted) {
        shadow = shadow || this.attachShadow({ mode: 'open' });
        shadow.replaceChildren(TEMPLATE.content.cloneNode(true));
      }
      if (adopted) replaySlots(shadow);

      this._labelEl = shadow.querySelector('.label');
      this._fieldEl = shadow.querySelector('.field');
      this._mdBtn = shadow.querySelector('[data-tool="markdown"]');
      this._uiBtn = shadow.querySelector('[data-tool="ui-syntax"]');
      this._area = shadow.querySelector('textarea');
      this._previewEl = shadow.querySelector('.preview-pane');
      this._iconEl = shadow.querySelector('.icon');
      this._iconSlot = shadow.querySelector('slot[name="icon"]');
      this._clearWrap = shadow.querySelector('.clear-wrap');
      this._clearBtn = shadow.querySelector('.clear');
      this._hintEl = shadow.querySelector('#hint');
      this._errorEl = shadow.querySelector('#error');
      this._internals = typeof this.attachInternals === 'function' ? this.attachInternals() : null;

      this._id = `kakao-wysiwyg-${++seq}`;
      this._area.id = this._id;
      this._hintEl.id = `${this._id}-hint`;
      this._errorEl.id = `${this._id}-error`;
      this._labelEl.htmlFor = this._id;
      this._blockSeq = 0;

      this._connected = false;
      this._pending = [];
      this._reflecting = false;
      this._activeBlock = null;
      this._idleTimer = null;

      this._iconSlot.addEventListener('slotchange', () => {
        this._syncIconShortcut();
        this._iconEl.classList.toggle('has-icon', this._iconSlot.assignedElements().length > 0);
      });

      this._onAreaInput = this._onAreaInput.bind(this);
      this._onAreaChange = this._onAreaChange.bind(this);
      this._onEmbeddedInput = this._onEmbeddedInput.bind(this);
      this._onEmbeddedChange = this._onEmbeddedChange.bind(this);
      this._onPreviewClick = this._onPreviewClick.bind(this);
      this._onMarkdownToggle = this._onMarkdownToggle.bind(this);
      this._onUiSyntaxToggle = this._onUiSyntaxToggle.bind(this);
    }

    /* -------------------------- Lifecycle -------------------------- */

    connectedCallback() {
      ensurePageStyles();
      this._connected = true;
      if (this._defaultSet !== true) {
        this._defaultSet = true;
        this._defaultValue = this.getAttribute('value') || '';
      }

      this._adoptInitialChildren();

      this._area.addEventListener('input', this._onAreaInput);
      this._area.addEventListener('change', this._onAreaChange);
      this.addEventListener('input', this._onEmbeddedInput);
      this.addEventListener('change', this._onEmbeddedChange);
      this._previewEl.addEventListener('click', this._onPreviewClick);
      if (this._mdBtn) this._mdBtn.addEventListener('click', this._onMarkdownToggle);
      if (this._uiBtn) this._uiBtn.addEventListener('click', this._onUiSyntaxToggle);
      this._clearBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this._clear(true);
      });
      this._labelEl.addEventListener('click', (e) => {
        e.preventDefault();
        this._area.focus();
      });

      this._sync();

      while (this._pending.length) {
        const { method, args } = this._pending.shift();
        this[method](...args);
      }
    }

    disconnectedCallback() {
      this._connected = false;
      this._cancelIdle();
      this._area.removeEventListener('input', this._onAreaInput);
      this._area.removeEventListener('change', this._onAreaChange);
      this.removeEventListener('input', this._onEmbeddedInput);
      this.removeEventListener('change', this._onEmbeddedChange);
      this._previewEl.removeEventListener('click', this._onPreviewClick);
      if (this._mdBtn) this._mdBtn.removeEventListener('click', this._onMarkdownToggle);
      if (this._uiBtn) this._uiBtn.removeEventListener('click', this._onUiSyntaxToggle);
    }

    attributeChangedCallback(name, oldValue, newValue) {
      if (oldValue === newValue) return;
      if (name === 'value') {
        if (this._reflecting) return;
        if (this._connected) this._setPlainText(newValue == null ? '' : newValue);
        return;
      }
      if (name === 'markdown' || name === 'ui-syntax') {
        if (this._connected) {
          this._syncToolbar();
          this._rerenderTextBlocks();
        }
        return;
      }
      if (this._connected) this._sync();
    }

    /** form.reset(): back to the value the element was created with. */
    formResetCallback() {
      this.value = this._defaultValue || '';
    }

    /* -------------------------- Public properties -------------------------- */

    get value() {
      if (!this._connected) return this.getAttribute('value') || '';
      return this._area.value;
    }

    set value(v) {
      if (!this._connected) {
        this._pending.push({ method: 'setValue', args: [v] });
        return;
      }
      this._setPlainText(v == null ? '' : String(v));
    }

    setValue(v) {
      this.value = v;
    }

    get markdown() {
      return this.hasAttribute('markdown');
    }

    set markdown(v) {
      this.toggleAttribute('markdown', !!v);
    }

    get uiSyntax() {
      return this.hasAttribute('ui-syntax');
    }

    set uiSyntax(v) {
      this.toggleAttribute('ui-syntax', !!v);
    }

    get blocks() {
      return this._blockElements().map((el, index) => this._describeBlock(el, index));
    }

    get activeBlock() {
      return this._activeBlock && this._activeBlock.parentElement === this ? this._activeBlock : null;
    }

    get disabled() {
      return this.hasAttribute('disabled');
    }

    set disabled(v) {
      this.toggleAttribute('disabled', !!v);
    }

    get readOnly() {
      return this.hasAttribute('readonly');
    }

    set readOnly(v) {
      this.toggleAttribute('readonly', !!v);
    }

    get form() { return this._internals ? this._internals.form : null; }
    get validity() { return this._internals ? this._internals.validity : this._area.validity; }
    get validationMessage() { return this._internals ? this._internals.validationMessage : this._area.validationMessage; }
    checkValidity() { return this._internals ? this._internals.checkValidity() : this._area.checkValidity(); }
    reportValidity() { return this._internals ? this._internals.reportValidity() : this._area.reportValidity(); }

    /* -------------------------- Public methods -------------------------- */

    focus(options) {
      if (this.disabled) return;
      this._area.focus(options);
    }

    blur() {
      this._area.blur();
    }

    select() {
      this._area.focus();
      this._area.select();
    }

    getBlock(idOrIndex) {
      const el = this._resolveBlock(idOrIndex);
      if (!el) return null;
      const all = this._blockElements();
      return this._describeBlock(el, all.indexOf(el));
    }

    insertBlock(spec, position = 'end') {
      if (!this._connected) {
        this._pending.push({ method: 'insertBlock', args: [spec, position] });
        return null;
      }
      const el = this._createBlockElement(spec);
      const all = this._blockElements();

      if (position === 'start' || position === 0) {
        if (all.length) this.insertBefore(el, all[0]);
        else this.appendChild(el);
      } else if (position === 'end' || position == null) {
        this.appendChild(el);
      } else if (typeof position === 'number') {
        const ref = all[Math.max(0, Math.min(position, all.length))];
        if (ref) this.insertBefore(el, ref);
        else this.appendChild(el);
      } else if (typeof position === 'object') {
        if (position.before != null) {
          const ref = this._resolveBlock(position.before);
          if (ref) this.insertBefore(el, ref);
          else this.appendChild(el);
        } else if (position.after != null) {
          const ref = this._resolveBlock(position.after);
          if (ref && ref.nextSibling) this.insertBefore(el, ref.nextSibling);
          else this.appendChild(el);
        } else {
          this.appendChild(el);
        }
      } else {
        this.appendChild(el);
      }

      if (el.dataset.block !== 'action') this._syncAreaFromBlocks();
      this._afterBlocksMutated('insert', el);
      const idx = this._blockElements().indexOf(el);
      if (el.dataset.block === 'text') {
        this.dispatchEvent(new CustomEvent('wysiwyg-line-add', {
          bubbles: true,
          composed: true,
          detail: { id: el.dataset.id, index: idx, text: this._readTextBlockRaw(el) },
        }));
      }
      return this._describeBlock(el, idx);
    }

    replaceBlock(idOrIndex, spec) {
      if (!this._connected) {
        this._pending.push({ method: 'replaceBlock', args: [idOrIndex, spec] });
        return null;
      }
      const target = this._resolveBlock(idOrIndex);
      if (!target) return null;

      const specs = Array.isArray(spec) ? spec : [spec];
      const prevText = target.dataset.block === 'action' ? '' : this._blockLineText(target);
      const created = specs.map((raw) => {
        const norm = typeof raw === 'string' ? { type: 'text', text: raw } : { ...raw };
        if (norm.type === 'element' || norm.html != null || norm.node != null) {
          norm.type = 'element';
          norm.meta = { ...(norm.meta || {}) };
          if (prevText && norm.meta.originalText == null) norm.meta.originalText = prevText;
          if (norm.meta.currentText == null && norm.meta.originalText != null) norm.meta.currentText = norm.meta.originalText;
          if (norm.revertible === undefined) norm.revertible = true;
        }
        return this._createBlockElement(norm);
      });

      const frag = document.createDocumentFragment();
      created.forEach((n) => frag.appendChild(n));
      target.replaceWith(frag);

      this._syncAreaFromBlocks();
      this._afterBlocksMutated('replace', created[0] || null);
      const all = this._blockElements();
      const described = created.map((n) => this._describeBlock(n, all.indexOf(n)));
      return Array.isArray(spec) ? described : described[0] || null;
    }

    replaceText(match, spec, blockId) {
      if (!this._connected) {
        this._pending.push({ method: 'replaceText', args: [match, spec, blockId] });
        return null;
      }
      const candidates = blockId != null
        ? [this._resolveBlock(blockId)].filter((el) => el && el.dataset.block === 'text')
        : this._textBlocks();

      for (const span of candidates) {
        const text = this._readTextBlockRaw(span);
        let start = -1;
        let len = 0;
        let matchedStr = '';
        if (match instanceof RegExp) {
          const m = match.exec(text);
          if (!m) continue;
          start = m.index;
          len = m[0].length;
          matchedStr = m[0];
        } else {
          const needle = String(match || '');
          if (!needle) continue;
          start = text.indexOf(needle);
          if (start < 0) continue;
          len = needle.length;
          matchedStr = needle;
        }

        const before = text.slice(0, start);
        const after = text.slice(start + len);
        const norm = typeof spec === 'string' ? { type: 'element', html: spec } : { ...spec };
        if (norm.type == null) norm.type = norm.html != null || norm.node != null ? 'element' : 'text';
        if (norm.type === 'element') {
          norm.meta = { ...(norm.meta || {}), before, after };
          if (norm.meta.originalText == null) norm.meta.originalText = text;
          if (norm.meta.currentText == null) norm.meta.currentText = text;
          if (norm.meta.matchedText == null) norm.meta.matchedText = matchedStr;
          if (norm.revertible === undefined) norm.revertible = true;
        }
        return this.replaceBlock(span.dataset.id, norm);
      }
      return null;
    }

    updateBlock(idOrIndex, patch) {
      if (!this._connected) {
        this._pending.push({ method: 'updateBlock', args: [idOrIndex, patch] });
        return null;
      }
      const target = this._resolveBlock(idOrIndex);
      if (!target || !patch || typeof patch !== 'object') return null;

      if (target.dataset.block === 'text') {
        if (patch.text != null) this._renderTextBlock(target, String(patch.text));
      } else if (target.dataset.block === 'action') {
        const btn = target.querySelector('button[data-wysiwyg-add]');
        if (btn && patch.label != null) {
          const txt = btn.querySelector('span');
          if (txt) txt.textContent = String(patch.label);
        }
      } else {
        if (patch.html != null) {
          const body = target.querySelector(':scope > .kakao-wysiwyg-el-body');
          if (body) body.replaceChildren(parseSafeHtml(patch.html));
        }
        if (patch.node instanceof Node) {
          const body = target.querySelector(':scope > .kakao-wysiwyg-el-body');
          if (body) body.replaceChildren(patch.node);
        }
        if (patch.display) target.dataset.display = patch.display;
      }

      const layoutPatch = patch.layout || (('row' in patch || 'col' in patch || 'span' in patch)
        ? { row: patch.row, col: patch.col, span: patch.span } : null);
      if (layoutPatch) applyBlockLayout(target, layoutPatch);

      if (patch.meta && typeof patch.meta === 'object') {
        const merged = { ...this._readMeta(target), ...patch.meta };
        this._writeMeta(target, merged);
      }
      if (patch.attrs && typeof patch.attrs === 'object') {
        const body = target.querySelector(':scope > .kakao-wysiwyg-el-body');
        const dest = (body && body.firstElementChild) || target;
        Object.entries(patch.attrs).forEach(([k, v]) => {
          if (v == null || v === false) dest.removeAttribute(k);
          else dest.setAttribute(k, v === true ? '' : String(v));
        });
      }

      if (target.dataset.block !== 'action') this._syncAreaFromBlocks();
      this._afterBlocksMutated('update', target);
      const all = this._blockElements();
      return this._describeBlock(target, all.indexOf(target));
    }

    removeBlock(idOrIndex) {
      if (!this._connected) {
        this._pending.push({ method: 'removeBlock', args: [idOrIndex] });
        return false;
      }
      const target = this._resolveBlock(idOrIndex);
      if (!target) return false;
      const wasAction = target.dataset.block === 'action';
      const id = target.dataset.id;
      const idx = this._blockElements().indexOf(target);
      target.remove();
      this._ensureAtLeastOneContentBlock();
      if (!wasAction) this._syncAreaFromBlocks();
      this._afterBlocksMutated('remove', null, id, idx);
      return true;
    }

    revertBlock(idOrIndex) {
      if (!this._connected) {
        this._pending.push({ method: 'revertBlock', args: [idOrIndex] });
        return null;
      }
      const target = this._resolveBlock(idOrIndex);
      if (!target || target.dataset.block !== 'element') return null;
      const restoredText = this._blockLineText(target);
      const textSpan = this._createBlockElement({ type: 'text', text: restoredText });
      target.replaceWith(textSpan);
      this._syncAreaFromBlocks();
      this._afterBlocksMutated('revert', textSpan);
      const idx = this._blockElements().indexOf(textSpan);
      return this._describeBlock(textSpan, idx);
    }

    applyOperations(ops) {
      if (!this._connected) {
        this._pending.push({ method: 'applyOperations', args: [ops] });
        return { applied: 0, skipped: 0, blocks: [] };
      }
      const list = Array.isArray(ops) ? ops : [];
      let applied = 0;
      let skipped = 0;

      const idMap = new Map();
      const remapId = (id) => (idMap.has(String(id)) ? idMap.get(String(id)) : id);

      for (const raw of list) {
        if (!raw || typeof raw !== 'object') { skipped++; continue; }
        const kind = String(raw.op || raw.action || '').toLowerCase();
        const layout = raw.layout || ((raw.row != null || raw.col != null || raw.span != null)
          ? { row: raw.row, col: raw.col, span: raw.span } : undefined);

        if (kind === 'add-action' || kind === 'add_action') {
          const targetId = raw.target != null ? remapId(raw.target) : null;
          const meta = { ...(raw.meta || {}) };
          if (Array.isArray(meta.cloneFrom)) meta.cloneFrom = meta.cloneFrom.map(remapId);
          const label = raw.label || meta.label || 'New entry';
          const existing = this._blockElements().find((b) => (
            b.dataset.block === 'action' && (this._readMeta(b).label || '') === label
          ));
          if (existing) existing.remove();
          const res = this.insertBlock({
            type: 'action',
            label,
            layout: layout || { span: 12 },
            meta: { ...meta, label },
          }, targetId != null ? { after: targetId } : 'end');
          if (res) applied++;
          else skipped++;
          continue;
        }

        const spec = raw.block || {
          type: raw.html != null ? 'element' : (raw.type || (raw.text != null ? 'text' : 'element')),
          html: raw.html,
          text: raw.text,
          meta: raw.meta,
          layout,
          display: raw.display,
          revertible: raw.revertible !== false,
        };

        let ok = false;
        const target = raw.target != null ? remapId(raw.target) : null;
        if (kind === 'replace' && target != null) {
          const replaced = this.replaceBlock(target, spec);
          if (replaced) {
            idMap.set(String(raw.target), replaced.id);
            ok = true;
          }
        } else if ((kind === 'replace-text' || kind === 'replace_text') && raw.match != null) {
          const replaced = this.replaceText(raw.match, spec, target);
          if (replaced) {
            if (raw.target != null) idMap.set(String(raw.target), replaced.id);
            ok = true;
          }
        } else if (kind === 'insert') {
          const pos = raw.position || (target != null ? { after: target } : 'end');
          ok = !!this.insertBlock(spec, pos);
        } else if (kind === 'update' && target != null) {
          ok = !!this.updateBlock(target, raw.patch || raw);
        } else if (kind === 'remove' && target != null) {
          ok = this.removeBlock(target);
        } else if (kind === 'revert' && target != null) {
          ok = !!this.revertBlock(target);
        }

        if (ok) applied++;
        else skipped++;
      }

      const detail = { applied, skipped, blocks: this.blocks };
      this.dispatchEvent(new CustomEvent('wysiwyg-apply', {
        bubbles: true,
        composed: true,
        detail,
      }));
      return detail;
    }

    clear() {
      this._clear(false);
    }

    /* -------------------------- Text, Markdown & UI Syntax rendering -------------------------- */

    _readTextBlockRaw(span) {
      return span._rawText !== undefined ? span._rawText : (span.textContent || '').replace(/\r/g, '');
    }

    /** Render a plain-text span as UI shorthand, Markdown, or raw text depending on active toolbar toggles. */
    _renderTextBlock(span, rawText) {
      const text = rawText == null ? '' : String(rawText).replace(/\r/g, '');
      span._rawText = text;
      span.removeAttribute('data-md');
      span.removeAttribute('data-md-done');

      const trimmed = text.trim();
      if (trimmed === '---' || ((this.markdown || this.uiSyntax) && /^(\*{3,}|_{3,}|-{3,})$/.test(trimmed))) {
        this._clearUiRowAttrs(span);
        span.setAttribute('data-divider', '');
        span.textContent = text;
        return;
      }
      span.removeAttribute('data-divider');

      // 1. UI prototyping shorthand (pipe-separated rows, controls, [+ New entry])
      if (this.uiSyntax) {
        const ui = parseUiLine(text);
        if (ui) {
          if (ui.type === 'action') {
            this._clearUiRowAttrs(span);
            span.setAttribute('data-ui-action', '');
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.disabled = this.disabled || this.readOnly;
            btn.setAttribute('data-wysiwyg-add', '');
            btn.innerHTML = `${PLUS_SVG}<span></span>`;
            btn.querySelector('span').textContent = ui.label;
            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              if (this.disabled || this.readOnly) return;
              this._runSyntaxActionLine(span, ui.label);
            });
            span.replaceChildren(btn);
            return;
          }

          // Fast path: if the row's cell structure is identical (only values changed from left textarea),
          // update controls in place without tearing down DOM or losing component state.
          if (span.hasAttribute('data-ui-row') && span._uiSig === ui.sig && span._uiCells) {
            span._uiCells.forEach((cellInfo, i) => {
              const nextCell = ui.cells[i];
              cellInfo.raw = nextCell.raw;
              cellInfo.spec = nextCell.spec;
              if (nextCell.spec && cellInfo.ctrl) {
                syncParsedUiCellValue(cellInfo.ctrl, nextCell.spec);
              } else if (!nextCell.spec && cellInfo.el) {
                if (this.markdown) cellInfo.el.innerHTML = renderInlineMarkdown(nextCell.raw.trim());
                else cellInfo.el.textContent = nextCell.raw.trim();
              }
            });
            return;
          }

          span.removeAttribute('data-ui-action');
          span.setAttribute('data-ui-row', '');
          span.style.setProperty('--_ui-cols', String(ui.cells.length));
          span._uiSig = ui.sig;
          span._uiCells = [];

          const frag = document.createDocumentFragment();
          ui.cells.forEach((cell, cellIdx) => {
            const box = document.createElement('span');
            box.className = 'kakao-wysiwyg-ui-cell';
            box.dataset.cellIndex = String(cellIdx);
            if (!cell.spec) {
              box.dataset.cellKind = 'plain';
              if (this.markdown) box.innerHTML = renderInlineMarkdown(cell.raw.trim());
              else box.textContent = cell.raw.trim();
              span._uiCells.push({ raw: cell.raw, spec: null, el: box, ctrl: null });
              frag.appendChild(box);
              return;
            }
            box.dataset.cellKind = cell.spec.kind;
            box.appendChild(parseSafeHtml(cell.spec.html));
            const ctrl = box.firstElementChild;
            span._uiCells.push({ raw: cell.raw, spec: cell.spec, el: box, ctrl });
            frag.appendChild(box);
          });
          span.replaceChildren(frag);
          return;
        }
      }

      this._clearUiRowAttrs(span);

      // 2. Markdown conversion
      if (!this.markdown) {
        span.textContent = text;
        return;
      }

      const heading = text.match(/^(#{1,4})\s+(.*)$/);
      if (heading) {
        span.setAttribute('data-md', `h${heading[1].length}`);
        span.innerHTML = renderInlineMarkdown(heading[2]);
        return;
      }

      const quote = text.match(/^>\s?(.*)$/);
      if (quote) {
        span.setAttribute('data-md', 'quote');
        span.innerHTML = renderInlineMarkdown(quote[1]);
        return;
      }

      const task = text.match(/^(\s*[-*]\s+)\[([ xX])\]\s*(.*)$/);
      if (task) {
        const checked = task[2].toLowerCase() === 'x';
        span.setAttribute('data-md', 'task');
        span.toggleAttribute('data-md-done', checked);
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.className = 'kakao-wysiwyg-md-task';
        cb.checked = checked;
        cb.disabled = this.disabled || this.readOnly;
        cb.setAttribute('aria-label', task[3] || 'Task item');
        cb.addEventListener('change', (e) => {
          e.stopPropagation();
          if (this.disabled || this.readOnly) return;
          const updated = `${task[1]}[${cb.checked ? 'x' : ' '}] ${task[3]}`;
          this._renderTextBlock(span, updated);
          this._syncAreaFromBlocks();
          this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
          this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
        });
        const body = document.createElement('span');
        body.className = 'kakao-wysiwyg-md-body';
        body.innerHTML = renderInlineMarkdown(task[3]);
        span.replaceChildren(cb, body);
        return;
      }

      const bullet = text.match(/^\s*[-*]\s+(.*)$/);
      if (bullet) {
        span.setAttribute('data-md', 'li');
        span.innerHTML = `<span class="kakao-wysiwyg-md-marker" aria-hidden="true">•</span><span class="kakao-wysiwyg-md-body">${renderInlineMarkdown(bullet[1])}</span>`;
        return;
      }

      const ordered = text.match(/^\s*(\d+\.)\s+(.*)$/);
      if (ordered) {
        span.setAttribute('data-md', 'oli');
        span.innerHTML = `<span class="kakao-wysiwyg-md-marker" aria-hidden="true">${escapeHtml(ordered[1])}</span><span class="kakao-wysiwyg-md-body">${renderInlineMarkdown(ordered[2])}</span>`;
        return;
      }

      span.innerHTML = renderInlineMarkdown(text);
    }

    _clearUiRowAttrs(span) {
      span.removeAttribute('data-ui-row');
      span.removeAttribute('data-ui-action');
      span.removeAttribute('data-ui-group');
      span.removeAttribute('data-ui-group-member');
      span.removeAttribute('data-ui-pipe-sep');
      if (span.hasAttribute('data-ui-joined')) {
        span.removeAttribute('data-ui-joined');
        applyBlockLayout(span, readBlockLayout(span));
      }
      span.style.removeProperty('--_ui-cols');
      span._uiSig = null;
      span._uiCells = null;
      span._uiGroupSig = null;
      span._uiGroupMembers = null;
    }

    /** Group consecutive `Label:\n- [ ] …` (checkboxes) or `Label:\n- ( ) …` (radio group) lines
        into one rendered component while keeping 1:1 light-DOM line blocks intact. */
    _syncMultiLineUiGroups() {
      const content = this._contentBlocks();
      const claimed = new Set();

      if (this.uiSyntax) {
        let i = 0;
        while (i < content.length) {
          const blk = content[i];
          if (blk.dataset.block !== 'text') { i++; continue; }
          const raw = this._readTextBlockRaw(blk);
          const headerM = raw.trim().match(/^([^:\n]+):$/);

          // Case 1: "Label:" header followed by 1+ checkbox or radio item lines.
          if (headerM && i + 1 < content.length && content[i + 1].dataset.block === 'text') {
            const firstItem = parseGroupItemLine(this._readTextBlockRaw(content[i + 1]));
            if (firstItem) {
              const kind = firstItem.kind;
              const members = [];
              let j = i + 1;
              while (j < content.length && content[j].dataset.block === 'text') {
                const it = parseGroupItemLine(this._readTextBlockRaw(content[j]));
                if (!it || it.kind !== kind) break;
                members.push({ span: content[j], item: it });
                j++;
              }
              if (members.length) {
                this._renderMultiLineGroup(blk, headerM[1].trim(), kind, members);
                claimed.add(blk);
                members.forEach((m) => {
                  claimed.add(m.span);
                  m.span.setAttribute('data-ui-group-member', '');
                  m.span.removeAttribute('data-ui-group');
                  m.span._uiGroupSig = null;
                  m.span._uiGroupMembers = null;
                });
                i = j;
                continue;
              }
            }
          }

          // Case 2: 2+ standalone radio item lines `- ( ) …` without a header line.
          const soloItem = parseGroupItemLine(raw);
          if (soloItem && soloItem.kind === 'radio') {
            const members = [{ span: blk, item: soloItem }];
            let j = i + 1;
            while (j < content.length && content[j].dataset.block === 'text') {
              const it = parseGroupItemLine(this._readTextBlockRaw(content[j]));
              if (!it || it.kind !== 'radio') break;
              members.push({ span: content[j], item: it });
              j++;
            }
            if (members.length >= 2) {
              this._renderMultiLineGroup(blk, '', 'radio', members);
              claimed.add(blk);
              for (let k = 1; k < members.length; k++) {
                claimed.add(members[k].span);
                members[k].span.setAttribute('data-ui-group-member', '');
                members[k].span.removeAttribute('data-ui-group');
              }
              i = j;
              continue;
            }
          }

          i++;
        }
      }

      // Restore any block that used to be a group header or member but no longer is.
      for (const blk of content) {
        if (blk.dataset.block !== 'text' || claimed.has(blk)) continue;
        if (blk.hasAttribute('data-ui-group') || blk.hasAttribute('data-ui-group-member')) {
          this._clearUiRowAttrs(blk);
          this._renderTextBlock(blk, this._readTextBlockRaw(blk));
        }
      }

      this._syncUiPipeJoins(content);
    }

    /** Place adjacent UI groups/rows separated by a standalone `|` line side by side in the 12-col grid. */
    _syncUiPipeJoins(content) {
      for (const blk of content) {
        blk.removeAttribute('data-ui-pipe-sep');
        if (blk.hasAttribute('data-ui-joined')) {
          blk.removeAttribute('data-ui-joined');
          applyBlockLayout(blk, readBlockLayout(blk));
        }
      }
      if (!this.uiSyntax) return;

      const visible = content.filter((b) => !b.hasAttribute('data-ui-group-member'));
      const isJoinable = (b) => b.dataset.block === 'text' && (b.hasAttribute('data-ui-group') || b.hasAttribute('data-ui-row'));
      const isPipeSep = (b) => (
        b.dataset.block === 'text' &&
        !b.hasAttribute('data-ui-group') &&
        !b.hasAttribute('data-ui-row') &&
        !b.hasAttribute('data-ui-action') &&
        this._readTextBlockRaw(b).trim() === '|'
      );

      let i = 0;
      while (i < visible.length) {
        if (isJoinable(visible[i])) {
          const chain = [visible[i]];
          const seps = [];
          while (i + 2 < visible.length && isPipeSep(visible[i + 1]) && isJoinable(visible[i + 2])) {
            seps.push(visible[i + 1]);
            chain.push(visible[i + 2]);
            i += 2;
          }
          if (chain.length >= 2) {
            seps.forEach((sep) => sep.setAttribute('data-ui-pipe-sep', ''));
            const n = chain.length;
            if (n <= 6) {
              const base = Math.floor(12 / n);
              const rem = 12 % n;
              let start = 1;
              chain.forEach((blk, idx) => {
                const span = base + (idx < rem ? 1 : 0);
                blk.setAttribute('data-ui-joined', '');
                blk.style.setProperty('--_w-col', `${start} / span ${span}`);
                start += span;
              });
            } else {
              chain.forEach((blk) => {
                blk.setAttribute('data-ui-joined', '');
                blk.style.setProperty('--_w-col', 'span 2');
              });
            }
          }
        }
        i++;
      }
    }

    /** Render a multi-line checkbox list or <kakao-radio-group> onto `hostSpan` with two-way sync. */
    _renderMultiLineGroup(hostSpan, groupLabel, kind, members) {
      const sig = `${kind}:${groupLabel}:${members.map((m) => m.item.label).join('|')}`;
      hostSpan.removeAttribute('data-ui-row');
      hostSpan.removeAttribute('data-ui-action');
      hostSpan.removeAttribute('data-ui-group-member');
      hostSpan.removeAttribute('data-md');
      hostSpan.removeAttribute('data-md-done');
      hostSpan.setAttribute('data-ui-group', kind);
      hostSpan._uiGroupMembers = members;

      // In-place fast update when only checked/selected states changed from the left textarea.
      const isLocked = this.disabled || this.readOnly;
      if (hostSpan._uiGroupSig === sig) {
        if (kind === 'radio') {
          const rg = hostSpan.querySelector('kakao-radio-group');
          const picked = members.find((m) => m.item.checked);
          const nextVal = picked ? picked.item.label : '';
          if (rg) {
            if (String(rg.value ?? '') !== nextVal) rg.value = nextVal;
            rg.toggleAttribute('disabled', isLocked);
          }
          return;
        }
        const boxes = hostSpan.querySelectorAll('kakao-checkbox');
        if (boxes.length === members.length) {
          members.forEach((m, idx) => {
            if (boxes[idx].checked !== m.item.checked) boxes[idx].checked = m.item.checked;
            boxes[idx].toggleAttribute('disabled', isLocked);
          });
          return;
        }
      }

      hostSpan._uiGroupSig = sig;
      const frag = document.createDocumentFragment();
      const disAttr = isLocked ? ' disabled' : '';

      if (kind === 'radio') {
        const listData = members.map((m) => ({ value: m.item.label, label: m.item.label }));
        const picked = members.find((m) => m.item.checked);
        const labelAttr = groupLabel
          ? `label="${escapeHtml(groupLabel)}"`
          : 'aria-label="Options"';
        const valAttr = picked ? ` value="${escapeHtml(picked.item.label)}"` : '';
        frag.appendChild(parseSafeHtml(
          `<kakao-radio-group ${labelAttr} size="sm"${valAttr}${disAttr} list-data='${escapeAttrSingle(JSON.stringify(listData))}'></kakao-radio-group>`
        ));
        hostSpan.replaceChildren(frag);
        return;
      }

      const list = document.createElement('span');
      list.className = 'kakao-wysiwyg-group-list';
      list.setAttribute('role', 'group');
      if (groupLabel) {
        const lbl = document.createElement('span');
        const lblId = `${this._id}-grp-${hostSpan.dataset.id}`;
        lbl.id = lblId;
        lbl.className = 'kakao-wysiwyg-group-label';
        lbl.textContent = groupLabel;
        frag.appendChild(lbl);
        list.setAttribute('aria-labelledby', lblId);
      } else {
        list.setAttribute('aria-label', 'Options');
      }
      members.forEach((m, idx) => {
        const cbFrag = parseSafeHtml(
          `<kakao-checkbox label="${escapeHtml(m.item.label)}" size="sm" data-group-index="${idx}"${m.item.checked ? ' checked' : ''}${disAttr}></kakao-checkbox>`
        );
        list.appendChild(cbFrag);
      });
      frag.appendChild(list);
      hostSpan.replaceChildren(frag);
    }

    /** Live-reflect an edit inside a multi-line checkbox or radio group back into the member lines. */
    _handleUiGroupEvent(groupSpan, path, nativeType) {
      if (this.disabled || this.readOnly) return;
      const kind = groupSpan.getAttribute('data-ui-group');
      const members = groupSpan._uiGroupMembers;
      if (!members || !members.length) return;

      if (kind === 'radio') {
        const rg = groupSpan.querySelector('kakao-radio-group');
        if (!rg) return;
        const val = String(rg.value ?? '');
        members.forEach((m) => {
          const isPicked = m.item.label === val;
          m.item.checked = isPicked;
          m.span._rawText = `${m.item.prefix}(${isPicked ? 'x' : ' '}) ${m.item.label}`;
        });
        this._activeBlock = groupSpan;
        this._syncAreaFromBlocks();
        this.dispatchEvent(new CustomEvent('wysiwyg-element-change', {
          bubbles: true,
          composed: true,
          detail: { id: groupSpan.dataset.id, value: val, element: rg, meta: { kind: 'radio-group' } },
        }));
        this.dispatchEvent(new Event(nativeType, { bubbles: true, composed: true }));
        return;
      }

      const cb = path.find((n) => n instanceof HTMLElement && n.localName === 'kakao-checkbox' && groupSpan.contains(n));
      if (!cb) return;
      const idx = Number(cb.dataset.groupIndex);
      const member = members[idx];
      if (!member) return;
      member.item.checked = !!cb.checked;
      member.span._rawText = `${member.item.prefix}[${cb.checked ? 'x' : ' '}] ${member.item.label}`;
      this._activeBlock = member.span;
      this._syncAreaFromBlocks();
      this.dispatchEvent(new CustomEvent('wysiwyg-element-change', {
        bubbles: true,
        composed: true,
        detail: { id: member.span.dataset.id, value: member.span._rawText, element: cb, meta: { kind: 'checkbox-group', label: member.item.label } },
      }));
      this.dispatchEvent(new Event(nativeType, { bubbles: true, composed: true }));
    }

    /** Execute a `[+ Label]` UI-syntax line: collects preceding UI rows back to the last heading,
        divider or blank line and inserts a `---` separator + blank clones directly above it. */
    _runSyntaxActionLine(actionSpan, label) {
      const content = this._contentBlocks();
      const idx = content.indexOf(actionSpan);
      if (idx < 0) return;

      const group = [];
      for (let i = idx - 1; i >= 0; i--) {
        const blk = content[i];
        const raw = this._blockLineText(blk);
        const t = raw.trim();
        if (!t || t === '---' || /^#{1,4}\s/.test(t) || /^\[\+/.test(t)) break;
        if (blk.hasAttribute('data-ui-row') || blk.hasAttribute('data-ui-group') || blk.hasAttribute('data-ui-group-member') || blk.hasAttribute('data-ui-pipe-sep')) {
          group.unshift(raw);
        } else {
          break;
        }
      }

      const inserted = [];
      const frag = document.createDocumentFragment();
      if (group.length > 1) {
        const sep = this._createBlockElement({ type: 'text', text: '---' });
        frag.appendChild(sep);
        inserted.push(sep);
      }
      const linesToAdd = group.length ? group.map(blankUiLine) : [''];
      linesToAdd.forEach((line) => {
        const span = this._createBlockElement({ type: 'text', text: line });
        frag.appendChild(span);
        inserted.push(span);
      });

      actionSpan.before(frag);
      this._syncMultiLineUiGroups();
      this._syncAreaFromBlocks();
      this._afterBlocksMutated('insert', inserted[inserted.length - 1] || actionSpan);

      const firstRow = inserted.find((b) => b.hasAttribute('data-ui-row') || b.hasAttribute('data-ui-group'));
      if (firstRow) {
        const focusable = firstRow.querySelector('kakao-select, kakao-combobox, kakao-text-input, kakao-textarea, kakao-date-input, kakao-time-input, kakao-number-input input, kakao-checkbox, kakao-radio-group, kakao-tag-input, input, button');
        if (focusable && typeof focusable.focus === 'function') {
          requestAnimationFrame(() => focusable.focus());
        }
      }

      this.dispatchEvent(new CustomEvent('wysiwyg-entry-add', {
        bubbles: true,
        composed: true,
        detail: {
          id: actionSpan.dataset.id,
          label,
          insertedIds: inserted.map((b) => b.dataset.id),
          blocks: this.blocks,
        },
      }));
      this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    }

    _rerenderTextBlocks() {
      for (const span of this._textBlocks()) {
        this._clearUiRowAttrs(span);
        this._renderTextBlock(span, this._readTextBlockRaw(span));
      }
      this._syncMultiLineUiGroups();
    }

    /* -------------------------- Internal block helpers -------------------------- */

    _blockElements() {
      return Array.from(this.children).filter((el) => el.hasAttribute('data-block'));
    }

    /** Blocks that map 1:1 to lines in the left <textarea> (excludes programmatic action blocks). */
    _contentBlocks() {
      return this._blockElements().filter((el) => el.dataset.block !== 'action');
    }

    _textBlocks() {
      return this._blockElements().filter((el) => el.dataset.block === 'text');
    }

    _resolveBlock(idOrIndex) {
      const all = this._blockElements();
      if (typeof idOrIndex === 'number') return all[idOrIndex] || null;
      if (idOrIndex instanceof HTMLElement && idOrIndex.parentElement === this && idOrIndex.hasAttribute('data-block')) {
        return idOrIndex;
      }
      const key = String(idOrIndex);
      return all.find((el) => el.dataset.id === key) || (/^\d+$/.test(key) ? all[Number(key)] || null : null);
    }

    _nextBlockId() {
      return `b${++this._blockSeq}`;
    }

    _readMeta(el) {
      const raw = el.getAttribute('data-meta');
      if (!raw) return {};
      try {
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object' ? parsed : {};
      } catch {
        return {};
      }
    }

    _writeMeta(el, meta) {
      if (!meta || !Object.keys(meta).length) el.removeAttribute('data-meta');
      else el.setAttribute('data-meta', JSON.stringify(meta));
    }

    /** Canonical plain-text line corresponding to a content block. */
    _blockLineText(el) {
      if (el.dataset.block === 'action') return '';
      if (el.dataset.block === 'text') return this._readTextBlockRaw(el);
      const meta = this._readMeta(el);
      if (meta.currentText != null) return String(meta.currentText);
      if (meta.originalText != null) return String(meta.originalText);
      return formatWidgetLine(el, meta);
    }

    _describeBlock(el, index) {
      const type = el.dataset.block || 'text';
      const meta = this._readMeta(el);
      const layout = readBlockLayout(el);
      if (type === 'text') {
        const text = this._readTextBlockRaw(el);
        const rich = this.markdown || el.hasAttribute('data-ui-row') || el.hasAttribute('data-ui-action') || el.hasAttribute('data-ui-group');
        return { id: el.dataset.id, index, type, text, html: rich ? el.innerHTML : '', value: text, layout, meta, element: el };
      }
      if (type === 'action') {
        const label = meta.label || (el.textContent || '').trim();
        return { id: el.dataset.id, index, type, text: label, html: '', value: '', layout, meta, element: el };
      }
      const body = el.querySelector(':scope > .kakao-wysiwyg-el-body');
      const html = body ? body.innerHTML : el.innerHTML;
      const lineText = this._blockLineText(el);
      return { id: el.dataset.id, index, type, text: lineText, html, value: lineText, layout, meta, element: el };
    }

    _createBlockElement(spec) {
      const norm = typeof spec === 'string' ? { type: 'text', text: spec } : (spec || {});
      const span = document.createElement('span');
      span.dataset.id = norm.id || this._nextBlockId();

      const layout = norm.layout || ((norm.row != null || norm.col != null || norm.span != null)
        ? { row: norm.row, col: norm.col, span: norm.span } : null);
      if (layout) applyBlockLayout(span, layout);

      if (norm.type === 'action') {
        span.dataset.block = 'action';
        const label = norm.label || (norm.meta && norm.meta.label) || 'New entry';
        const meta = { ...(norm.meta || {}), label };
        this._writeMeta(span, meta);

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.disabled = this.disabled || this.readOnly;
        btn.setAttribute('data-wysiwyg-add', '');
        btn.innerHTML = `${PLUS_SVG}<span></span>`;
        btn.querySelector('span').textContent = label;
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (this.disabled || this.readOnly) return;
          this._runActionBlock(span);
        });
        span.appendChild(btn);
        return span;
      }

      const isElement = norm.type === 'element' || norm.html != null || norm.node != null;
      if (!isElement) {
        span.dataset.block = 'text';
        this._renderTextBlock(span, norm.text == null ? '' : String(norm.text));
        if (norm.meta) this._writeMeta(span, norm.meta);
        return span;
      }

      span.dataset.block = 'element';
      if (norm.display === 'inline') span.dataset.display = 'inline';
      if (norm.meta) this._writeMeta(span, norm.meta);

      const body = document.createElement('span');
      body.className = 'kakao-wysiwyg-el-body';
      if (norm.node instanceof Node) {
        body.appendChild(norm.node);
      } else if (norm.html != null) {
        body.appendChild(parseSafeHtml(norm.html));
      } else if (norm.text != null) {
        body.textContent = String(norm.text);
      }
      span.appendChild(body);

      if (norm.revertible) {
        const hasOriginal = norm.meta && (norm.meta.currentText != null || norm.meta.originalText != null);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('data-wysiwyg-revert', '');
        const actionLabel = hasOriginal ? 'Revert to text' : 'Remove element';
        btn.setAttribute('aria-label', actionLabel);
        btn.title = actionLabel;
        btn.innerHTML = hasOriginal ? REVERT_SVG : REMOVE_SVG;
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (this.disabled || this.readOnly) return;
          if (hasOriginal) this.revertBlock(span.dataset.id);
          else this.removeBlock(span.dataset.id);
        });
        span.appendChild(btn);
      }

      return span;
    }

    /** Execute a programmatic "New entry" action block: clones a logical block unfilled
        (preserving row/col grid spans) or inserts its template lines above the action button. */
    _runActionBlock(actionSpan) {
      const meta = this._readMeta(actionSpan);
      const label = meta.label || 'New entry';
      const cloneIds = Array.isArray(meta.cloneFrom) ? meta.cloneFrom : [];
      const templateLines = meta.template != null
        ? String(meta.template).split(/\r?\n/)
        : [];
      const sources = cloneIds.map((id) => this._resolveBlock(id)).filter((el) => el && el.dataset.block !== 'action');

      const inserted = [];
      const frag = document.createDocumentFragment();

      if (sources.length) {
        if (sources.length > 1) {
          const sep = this._createBlockElement({ type: 'text', text: '---' });
          frag.appendChild(sep);
          inserted.push(sep);
        }
        sources.forEach((src, i) => {
          const lineOverride = templateLines[i];
          if (src.dataset.block === 'element') {
            const srcMeta = this._readMeta(src);
            const srcLayout = readBlockLayout(src);
            const nextLayout = {};
            if (srcLayout.span) nextLayout.span = srcLayout.span;
            if (srcLayout.col && !srcLayout.row) nextLayout.col = srcLayout.col;

            const html = cloneControlBlankHtml(src);
            const blankLine = blankSourceLine(this._blockLineText(src), srcMeta);
            const defaultLine = lineOverride != null && lineOverride.trim() !== '' ? lineOverride : blankLine;
            const cloned = this._createBlockElement({
              type: 'element',
              html,
              layout: Object.keys(nextLayout).length ? nextLayout : undefined,
              revertible: true,
              meta: {
                ...srcMeta,
                originalText: defaultLine,
                currentText: defaultLine,
              },
            });
            const afterColon = defaultLine.indexOf(':') > -1 ? defaultLine.slice(defaultLine.indexOf(':') + 1).trim() : defaultLine.trim();
            if (afterColon) {
              trySyncLineIntoWidget(cloned, this._readMeta(cloned), defaultLine);
              queueMicrotask(() => trySyncLineIntoWidget(cloned, this._readMeta(cloned), defaultLine));
            }
            frag.appendChild(cloned);
            inserted.push(cloned);
          } else {
            const txt = lineOverride != null ? lineOverride : '';
            const span = this._createBlockElement({ type: 'text', text: txt });
            frag.appendChild(span);
            inserted.push(span);
          }
        });
      } else {
        const lines = templateLines.length ? templateLines : [''];
        lines.forEach((line) => {
          const span = this._createBlockElement({ type: 'text', text: line });
          frag.appendChild(span);
          inserted.push(span);
        });
      }

      actionSpan.before(frag);
      this._syncMultiLineUiGroups();
      this._syncAreaFromBlocks();
      this._afterBlocksMutated('insert', inserted[inserted.length - 1] || actionSpan);

      const firstWidget = inserted.find((b) => b.dataset.block === 'element');
      if (firstWidget) {
        const focusable = firstWidget.querySelector('kakao-select, kakao-combobox, kakao-text-input, kakao-textarea, kakao-date-input, kakao-time-input, kakao-number-input input, kakao-checkbox, kakao-step-switch, kakao-radio-group, kakao-tag-input, input, button');
        if (focusable && typeof focusable.focus === 'function') {
          requestAnimationFrame(() => focusable.focus());
        }
      } else {
        this._area.focus();
        const len = this._area.value.length;
        this._area.setSelectionRange(len, len);
      }

      this.dispatchEvent(new CustomEvent('wysiwyg-entry-add', {
        bubbles: true,
        composed: true,
        detail: {
          id: actionSpan.dataset.id,
          label,
          insertedIds: inserted.map((b) => b.dataset.id),
          blocks: this.blocks,
        },
      }));
      this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    }

    _adoptInitialChildren() {
      const existing = [];
      for (const node of Array.from(this.childNodes)) {
        if (node.nodeType === 1 && (node.getAttribute('slot') === 'icon' || node.getAttribute('slot') === 'toolbar')) continue;
        existing.push(node);
      }

      const hasExplicitBlocks = existing.some((n) => n.nodeType === 1 && n.hasAttribute('data-block'));
      const hasMeaningfulContent = existing.some((n) => (
        (n.nodeType === 1) || (n.nodeType === 3 && n.nodeValue.trim() !== '')
      ));

      if (hasExplicitBlocks) {
        for (const node of existing) {
          if (node.nodeType === 3) {
            if (node.nodeValue.trim()) {
              node.replaceWith(this._createBlockElement({ type: 'text', text: node.nodeValue.trim() }));
            } else {
              node.remove();
            }
          } else if (node.nodeType === 1) {
            if (!node.hasAttribute('data-block')) {
              node.replaceWith(this._createBlockElement({ type: 'element', node: node.cloneNode(true) }));
            } else {
              if (!node.dataset.id) node.dataset.id = this._nextBlockId();
              applyBlockLayout(node, readBlockLayout(node));
              if (node.dataset.block === 'text') this._renderTextBlock(node, this._readTextBlockRaw(node));
            }
          }
        }
      } else if (hasMeaningfulContent) {
        const toInsert = [];
        for (const node of existing) {
          if (node.nodeType === 3) {
            const lines = node.nodeValue.replace(/^\n+|\n+$/g, '').split(/\r?\n/);
            lines.forEach((line) => {
              if (line.trim() !== '' || lines.length === 1) {
                toInsert.push(this._createBlockElement({ type: 'text', text: line.trim() }));
              }
            });
          } else if (node.nodeType === 1) {
            toInsert.push(this._createBlockElement({ type: 'element', node }));
          }
          if (node.parentNode === this) node.remove();
        }
        toInsert.forEach((el) => this.appendChild(el));
      } else {
        existing.forEach((n) => n.remove());
        const attrVal = this.getAttribute('value');
        if (attrVal) {
          attrVal.split(/\r?\n/).forEach((line) => {
            this.appendChild(this._createBlockElement({ type: 'text', text: line }));
          });
        }
      }

      this._ensureAtLeastOneContentBlock();
      this._syncAreaFromBlocks();
    }

    _ensureAtLeastOneContentBlock() {
      if (!this._contentBlocks().length) {
        const firstAction = this._blockElements().find((b) => b.dataset.block === 'action');
        const blank = this._createBlockElement({ type: 'text', text: '' });
        if (firstAction) this.insertBefore(blank, firstAction);
        else this.appendChild(blank);
      }
    }

    _setPlainText(text) {
      for (const el of this._blockElements()) el.remove();
      const lines = String(text).split(/\r?\n/);
      lines.forEach((line) => {
        this.appendChild(this._createBlockElement({ type: 'text', text: line }));
      });
      this._syncMultiLineUiGroups();
      this._area.value = String(text);
      this._syncState();
    }

    /** Push the content blocks' canonical lines into the left <textarea>. */
    _syncAreaFromBlocks() {
      const text = this._contentBlocks().map((el) => this._blockLineText(el)).join('\n');
      if (this._area.value !== text) {
        const start = this._area.selectionStart;
        const end = this._area.selectionEnd;
        const focused = this.shadowRoot && this.shadowRoot.activeElement === this._area;
        this._area.value = text;
        if (focused && typeof start === 'number' && typeof end === 'number') {
          this._area.setSelectionRange(Math.min(start, text.length), Math.min(end, text.length));
        }
      }
      this._syncState();
    }

    /** Reconcile edits in the left <textarea> into the right rendered blocks, keeping untouched widgets & actions alive. */
    _reconcileBlocksFromArea(text) {
      const oldBlocks = this._contentBlocks();
      const oldLines = oldBlocks.map((el) => this._blockLineText(el));
      const newLines = String(text).split(/\r?\n/);

      let prefix = 0;
      const minLen = Math.min(oldLines.length, newLines.length);
      while (prefix < minLen && oldLines[prefix] === newLines[prefix]) prefix++;

      let suffix = 0;
      while (
        suffix < oldLines.length - prefix &&
        suffix < newLines.length - prefix &&
        oldLines[oldLines.length - 1 - suffix] === newLines[newLines.length - 1 - suffix]
      ) {
        suffix++;
      }

      const oldMidStart = prefix;
      const oldMidEnd = oldLines.length - suffix;
      const newMidStart = prefix;
      const newMidEnd = newLines.length - suffix;
      const oldMidCount = oldMidEnd - oldMidStart;
      const newMidCount = newMidEnd - newMidStart;

      const addedSpans = [];

      const commonMid = Math.min(oldMidCount, newMidCount);
      for (let i = 0; i < commonMid; i++) {
        const blk = oldBlocks[oldMidStart + i];
        const line = newLines[newMidStart + i];
        if (blk.dataset.block === 'text') {
          this._renderTextBlock(blk, line);
        } else {
          const meta = this._readMeta(blk);
          if (trySyncLineIntoWidget(blk, meta, line)) {
            meta.currentText = line;
            this._writeMeta(blk, meta);
          } else {
            const replacement = this._createBlockElement({ type: 'text', text: line });
            blk.replaceWith(replacement);
          }
        }
      }

      if (newMidCount > oldMidCount) {
        const anchor = oldBlocks[oldMidEnd] || this._blockElements().find((b) => b.dataset.block === 'action') || null;
        for (let i = commonMid; i < newMidCount; i++) {
          const span = this._createBlockElement({ type: 'text', text: newLines[newMidStart + i] });
          if (anchor) this.insertBefore(span, anchor);
          else this.appendChild(span);
          addedSpans.push(span);
        }
      }

      if (oldMidCount > newMidCount) {
        for (let i = commonMid; i < oldMidCount; i++) {
          oldBlocks[oldMidStart + i].remove();
        }
      }

      this._ensureAtLeastOneContentBlock();
      this._syncMultiLineUiGroups();
      const all = this._blockElements();
      for (const span of addedSpans) {
        this.dispatchEvent(new CustomEvent('wysiwyg-line-add', {
          bubbles: true,
          composed: true,
          detail: { id: span.dataset.id, index: all.indexOf(span), text: this._readTextBlockRaw(span) },
        }));
      }
    }

    _isEmpty() {
      return this._area.value === '' && this._contentBlocks().every((b) => b.dataset.block === 'text');
    }

    /* -------------------------- Events -------------------------- */

    _onMarkdownToggle() {
      if (this.disabled) return;
      this.markdown = !this.markdown;
      this.dispatchEvent(new CustomEvent('wysiwyg-markdown-change', {
        bubbles: true,
        composed: true,
        detail: { markdown: this.markdown },
      }));
    }

    _onUiSyntaxToggle() {
      if (this.disabled) return;
      this.uiSyntax = !this.uiSyntax;
      this.dispatchEvent(new CustomEvent('wysiwyg-ui-syntax-change', {
        bubbles: true,
        composed: true,
        detail: { uiSyntax: this.uiSyntax },
      }));
    }

    _onAreaInput() {
      this._reconcileBlocksFromArea(this._area.value);
      this._syncState();
      this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      this._scheduleIdle();
      this._mirrorDataAttrs();
    }

    _onAreaChange() {
      this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    }

    _onEmbeddedInput(e) {
      if (e.target === this) return;
      const path = e.composedPath();
      const uiGroup = path.find((n) => n instanceof HTMLElement && n.parentElement === this && n.hasAttribute('data-ui-group'));
      if (uiGroup) {
        e.stopPropagation();
        this._handleUiGroupEvent(uiGroup, path, 'input');
        return;
      }
      const uiRow = path.find((n) => n instanceof HTMLElement && n.parentElement === this && n.hasAttribute('data-ui-row'));
      if (uiRow) {
        e.stopPropagation();
        this._handleUiRowCellEvent(uiRow, path, 'input');
        return;
      }
      const block = path.find((n) => n instanceof HTMLElement && n.parentElement === this && n.dataset.block === 'element');
      if (!block) return;
      e.stopPropagation();
      this._handleEmbeddedElementEvent(block, 'input');
    }

    _onEmbeddedChange(e) {
      if (e.target === this) return;
      const path = e.composedPath();
      const uiGroup = path.find((n) => n instanceof HTMLElement && n.parentElement === this && n.hasAttribute('data-ui-group'));
      if (uiGroup) {
        e.stopPropagation();
        this._handleUiGroupEvent(uiGroup, path, 'change');
        return;
      }
      const uiRow = path.find((n) => n instanceof HTMLElement && n.parentElement === this && n.hasAttribute('data-ui-row'));
      if (uiRow) {
        e.stopPropagation();
        this._handleUiRowCellEvent(uiRow, path, 'change');
        return;
      }
      const block = path.find((n) => n instanceof HTMLElement && n.parentElement === this && n.dataset.block === 'element');
      if (!block) return;
      e.stopPropagation();
      this._handleEmbeddedElementEvent(block, 'change');
    }

    /** Live-reflect an edit to any cell inside a pipe-separated UI syntax row back into that line. */
    _handleUiRowCellEvent(rowSpan, path, nativeType) {
      const cellEl = path.find((n) => n instanceof HTMLElement && n.parentElement === rowSpan && n.classList.contains('kakao-wysiwyg-ui-cell'));
      if (!cellEl || !rowSpan._uiCells) return;
      const idx = Number(cellEl.dataset.cellIndex);
      const cell = rowSpan._uiCells[idx];
      if (!cell || !cell.spec || !cell.ctrl) return;

      cell.raw = cell.spec.format(cell.ctrl);
      const updatedLine = rowSpan._uiCells.map((c) => c.raw.trim()).join(' | ');
      rowSpan._rawText = updatedLine;
      this._activeBlock = rowSpan;

      this._syncAreaFromBlocks();

      this.dispatchEvent(new CustomEvent('wysiwyg-element-change', {
        bubbles: true,
        composed: true,
        detail: {
          id: rowSpan.dataset.id,
          value: updatedLine,
          element: cell.ctrl,
          meta: { label: cell.spec.label, kind: cell.spec.kind, cellIndex: idx },
        },
      }));
      this.dispatchEvent(new Event(nativeType, { bubbles: true, composed: true }));
    }

    _handleEmbeddedElementEvent(block, nativeType) {
      const meta = this._readMeta(block);
      const updatedLine = formatWidgetLine(block, meta);
      meta.currentText = updatedLine;
      this._writeMeta(block, meta);
      this._activeBlock = block;

      this._syncAreaFromBlocks();

      const body = block.querySelector(':scope > .kakao-wysiwyg-el-body');
      const ctrl = (body && body.firstElementChild) || block;
      this.dispatchEvent(new CustomEvent('wysiwyg-element-change', {
        bubbles: true,
        composed: true,
        detail: { id: block.dataset.id, value: updatedLine, element: ctrl, meta },
      }));
      this.dispatchEvent(new Event(nativeType, { bubbles: true, composed: true }));
    }

    /** Clicking a plain rendered line on the right focuses that exact line in the left textarea. */
    _onPreviewClick(e) {
      if (this.disabled) return;
      const path = e.composedPath();
      if (path.some((n) => n instanceof HTMLElement && (
        n.tagName === 'A' || n.tagName === 'INPUT' || n.tagName === 'BUTTON' ||
        (n.classList && n.classList.contains('kakao-wysiwyg-ui-cell') && n.dataset.cellKind !== 'plain')
      ))) return;
      const nonText = path.find((n) => n instanceof HTMLElement && n.parentElement === this && (
        n.dataset.block === 'element' || n.dataset.block === 'action' || n.hasAttribute('data-ui-action') || n.hasAttribute('data-ui-group')
      ));
      if (nonText) return;
      const textBlock = path.find((n) => n instanceof HTMLElement && n.parentElement === this && n.dataset.block === 'text');
      const content = this._contentBlocks();
      const lineIdx = textBlock ? content.indexOf(textBlock) : content.length - 1;
      const lines = this._area.value.split(/\r?\n/);
      const clamped = Math.max(0, Math.min(lineIdx, lines.length - 1));
      let offset = 0;
      for (let i = 0; i < clamped; i++) offset += lines[i].length + 1;
      const lineLen = (lines[clamped] || '').length;
      this._area.focus();
      this._area.setSelectionRange(offset + lineLen, offset + lineLen);
    }

    _afterBlocksMutated(action, focusTarget, explicitId, explicitIndex) {
      if (focusTarget) this._activeBlock = focusTarget;
      this._syncState();
      const all = this._blockElements();
      const id = explicitId || (focusTarget && focusTarget.dataset.id) || '';
      const index = explicitIndex != null ? explicitIndex : (focusTarget ? all.indexOf(focusTarget) : -1);
      this.dispatchEvent(new CustomEvent('wysiwyg-block-change', {
        bubbles: true,
        composed: true,
        detail: { action, id, index, blocks: this.blocks },
      }));
    }

    _scheduleIdle() {
      this._cancelIdle();
      const ms = parseInt(this.getAttribute('idle-delay') || '0', 10);
      if (!ms || ms <= 0 || this.disabled || this.readOnly) return;
      this._idleTimer = setTimeout(() => {
        this._idleTimer = null;
        if (!this._connected || this.disabled || this.readOnly) return;
        this.dispatchEvent(new CustomEvent('wysiwyg-idle', {
          bubbles: true,
          composed: true,
          detail: { value: this.value, blocks: this.blocks },
        }));
      }, ms);
    }

    _cancelIdle() {
      if (this._idleTimer) {
        clearTimeout(this._idleTimer);
        this._idleTimer = null;
      }
    }

    /* -------------------------- Rendering & Sync -------------------------- */

    _syncToolbar() {
      if (this._mdBtn) {
        this._mdBtn.setAttribute('aria-pressed', this.markdown ? 'true' : 'false');
        this._mdBtn.disabled = this.disabled;
      }
      if (this._uiBtn) {
        this._uiBtn.setAttribute('aria-pressed', this.uiSyntax ? 'true' : 'false');
        this._uiBtn.disabled = this.disabled;
      }
    }

    _sync() {
      this._area.placeholder = this.getAttribute('placeholder') || '';
      this._area.name = this.getAttribute('name') || '';
      this._area.disabled = this.hasAttribute('disabled');
      this._area.readOnly = this.hasAttribute('readonly');
      this._area.required = this.hasAttribute('required');
      const spell = this.getAttribute('spellcheck');
      if (spell == null) this._area.removeAttribute('spellcheck');
      else this._area.setAttribute('spellcheck', spell);

      const maxH = this.getAttribute('max-height') || '';
      this._area.style.maxHeight = maxH;
      this._previewEl.style.maxHeight = maxH;

      const label = this.getAttribute('label') || '';
      this._labelEl.textContent = label;
      this._area.setAttribute('aria-label', label || this.getAttribute('aria-label') || this.getAttribute('placeholder') || 'Editor');

      this._syncToolbar();
      this._syncIconShortcut();

      const hint = this.getAttribute('hint') || '';
      const error = this.getAttribute('error') || '';
      this._hintEl.textContent = hint;
      this._errorEl.textContent = error;

      const describedBy = [hint && this._hintEl.id, error && this._errorEl.id].filter(Boolean).join(' ');
      if (describedBy) this._area.setAttribute('aria-describedby', describedBy);
      else this._area.removeAttribute('aria-describedby');
      if (error) this._area.setAttribute('aria-invalid', 'true');
      else this._area.removeAttribute('aria-invalid');
      this._area.setCustomValidity(error);

      this._rerenderTextBlocks();
      this.querySelectorAll('button[data-wysiwyg-add]').forEach((b) => { b.disabled = this.disabled || this.readOnly; });
      this._syncState();
      this._mirrorDataAttrs();
    }

    _syncState() {
      const val = this._area.value;
      const empty = this._isEmpty();
      this._previewEl.classList.toggle('is-empty', empty);
      this._clearWrap.classList.toggle('has-value', !empty);
      this._grow();
      this._reflectValue(val);
      this._syncForm(val);
    }

    _grow() {
      this._area.style.height = 'auto';
      this._area.style.height = `${this._area.scrollHeight}px`;
    }

    _syncIconShortcut() {
      const cls = (this.getAttribute('icon') || '').trim();
      let made = this.querySelector(':scope > i[data-kakao-icon]');
      const own = Array.from(this.children).some((c) => c !== made && c.getAttribute('slot') === 'icon');
      if (!cls || own) {
        if (made) made.remove();
        return;
      }
      if (!made) {
        made = document.createElement('i');
        made.setAttribute('slot', 'icon');
        made.setAttribute('data-kakao-icon', '');
        made.setAttribute('aria-hidden', 'true');
        this.prepend(made);
      }
      if (made.className !== cls) made.className = cls;
    }

    _syncForm(val) {
      if (!this._internals) return;
      const value = val != null ? val : this._area.value;
      this._internals.setFormValue(value);
      const error = this.getAttribute('error');
      if (error) {
        this._internals.setValidity({ customError: true }, error, this._area);
        return;
      }
      const v = this._area.validity;
      const flags = {};
      VALIDITY_FLAGS.forEach((k) => { if (v[k]) flags[k] = true; });
      if (Object.keys(flags).length) {
        this._internals.setValidity(flags, this._area.validationMessage || 'Please check this field.', this._area);
      } else if (this.hasAttribute('required') && !value.trim()) {
        this._internals.setValidity({ valueMissing: true }, 'Please fill out this field.', this._area);
      } else {
        this._internals.setValidity({});
      }
    }

    _reflectValue(value) {
      if (this.getAttribute('value') === value) return;
      this._reflecting = true;
      this.setAttribute('value', value);
      this._reflecting = false;
    }

    _clear(fromButton) {
      const previous = this.value;
      if (this._isEmpty()) return;
      this._cancelIdle();
      this._setPlainText('');
      if (fromButton) {
        this._area.focus();
        this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
        this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
        this.dispatchEvent(new CustomEvent('wysiwyg-clear', {
          bubbles: true,
          composed: true,
          detail: { value: '', previous },
        }));
      }
    }

    _mirrorDataAttrs() {
      Array.from(this._area.attributes).forEach((attr) => {
        if (attr.name.startsWith('data-') && !this.hasAttribute(attr.name)) this._area.removeAttribute(attr.name);
      });
      Array.from(this.attributes).forEach((attr) => {
        if (attr.name.startsWith('data-')) this._area.setAttribute(attr.name, attr.value);
      });
    }
  }

  /** The first frame (see FIRST_FRAME), for tools/export-first-frames.js. */
  KakaoWysiwyg.firstFrame = () => FIRST_FRAME.trim();

  customElements.define(TAG_NAME, KakaoWysiwyg);
})();
