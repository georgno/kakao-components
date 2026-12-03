/**
 * <kakao-speech-bubble>
 * ============================================================================
 * One chat message as a bubble, with a tail on its sender's side. While the
 * message is still being written (typing) the bubble is a small pill with
 * three dots that jump one after the other. When the message arrives, the
 * bubble grows to the size of the message, the dots fade away and a circle
 * opening from the dot that was moving uncovers the text. Vanilla JS, Shadow
 * DOM, no deps.
 *
 * The bubble is one message, not the conversation: put bubbles in a list
 * with role="log" (which announces new messages) and place a <kakao-avatar>
 * next to a bubble if the sender needs a face.
 *
 * ----------------------------------------------------------------------------
 * CATALOG
 * ----------------------------------------------------------------------------
 *  for        One chat message with attachments and reactions, and typing dots.
 *  not for    A hint on hover: kakao-tooltip; a box of content: kakao-card.
 *
 * ----------------------------------------------------------------------------
 * FILES
 * ----------------------------------------------------------------------------
 *  script     speech-bubble.js
 *  css        none
 *  requires   none
 *  enhanced   none
 *
 * ----------------------------------------------------------------------------
 * USAGE
 * ----------------------------------------------------------------------------
 *   <script src="speech-bubble.js"><\/script>
 *
 *   <div role="log" aria-label="Chat with Mina">
 *     <kakao-speech-bubble>Are you coming tonight?</kakao-speech-bubble>
 *     <kakao-speech-bubble side="end">
 *       Yes, at eight.
 *       <span slot="meta">10:42 · Read</span>
 *     </kakao-speech-bubble>
 *     <kakao-speech-bubble id="reply" typing></kakao-speech-bubble>
 *   </div>
 *
 *   // The reply arrives: fill it, then remove typing (same task, any order).
 *   reply.textContent = 'Great, see you there!';
 *   reply.typing = false;               // or: await reply.reveal();
 *
 * ----------------------------------------------------------------------------
 * ATTRIBUTES
 * ----------------------------------------------------------------------------
 *  side          start (default) · end. start: an incoming message, at the
 *                start of the row with the tail on that side; end: your own
 *                message, at the end of the row. Follows the writing direction.
 *  tone          none (default) · primary · muted. none: a subtle fill for
 *                start, the ink fill for end. primary: the ink fill (as the
 *                primary button). muted: a stronger subtle fill.
 *  no-tail       No tail: for the second and later messages of a run.
 *  typing        Shows the typing indicator instead of the content. Removing
 *                it reveals the content (see REVEAL).
 *  typing-label  What assistive technology hears while typing. Default
 *                "Typing".
 *  reactions-label  Name of the reactions group. Default "Reactions".
 *  hidden        The native attribute: no bubble, no space.
 *
 * ----------------------------------------------------------------------------
 * PROPERTIES
 * ----------------------------------------------------------------------------
 *  typing      Reflects the typing attribute.
 *  revealing   true while the reveal runs (read-only).
 *
 * ----------------------------------------------------------------------------
 * METHODS
 * ----------------------------------------------------------------------------
 *  reveal()    Removes typing and returns a promise that resolves when the
 *              reveal has finished (or was stopped). Without typing it does
 *              nothing and resolves at once.
 *
 * ----------------------------------------------------------------------------
 * EVENTS (bubble, composed)
 * ----------------------------------------------------------------------------
 *  bubble-reveal  {}   after a reveal has finished, at the bubble's final
 *                      size. Also emitted as a trigger (shared/component-api.js).
 *                      A stopped reveal sends nothing.
 *
 * ----------------------------------------------------------------------------
 * TRIGGERS
 * ----------------------------------------------------------------------------
 * Through KakaoComponents (shared/component-api.js):
 *  bubble-reveal  {}  The same as the event.
 *
 * ----------------------------------------------------------------------------
 * SLOTS
 * ----------------------------------------------------------------------------
 *  (default)    The message: text, links, a short list.
 *  meta         A small muted line under the message: time, "Read".
 *  attachments  Photos (kakao-image), a photo pile (kakao-stack
 *               direction="end"), file rows, link previews: above the
 *               text, fitted to the bubble's corners (see ATTACHMENTS).
 *  reactions    Emoji and counts, chips or small buttons: a pill on the
 *               bubble's bottom edge (see REACTIONS).
 *
 * ----------------------------------------------------------------------------
 * REVEAL
 * ----------------------------------------------------------------------------
 *  When typing goes away the bubble grows from the pill to the size of its
 *  content, the three dots fade away, and a circular mask centred on the dot
 *  that was moving at that moment grows until it uncovers all of the content.
 *  The content shown is what the slot holds once the current script has run,
 *  so filling the bubble and removing typing can happen in either order.
 *  Setting typing again stops a reveal at once (no reverse motion). A bubble
 *  that comes without typing (history) shows its content without motion.
 *
 * ----------------------------------------------------------------------------
 * ATTACHMENTS
 * ----------------------------------------------------------------------------
 *  The attachment area sits --kakao-speech-bubble-attachment-inset (4px)
 *  inside the bubble's edge and its outer corners follow the nesting rule:
 *  bubble corner − inset, never below 0 (14 − 4 = 10px; 0 at the 4px tail
 *  corner). The bottom corners do so too when the bubble has no text;
 *  between attachments and above the text they take the inner radius.
 *  Content is clipped to that shape. Each kakao-image gets its corners as
 *  --kakao-image-radius (so its skeleton and error frame fit too), a
 *  kakao-stack gets the outer radius for its cards. Give images a size
 *  (width and ratio, or width and height) so the reveal measures them.
 *  A focusable attachment draws its focus ring inside its edge.
 *    <kakao-speech-bubble side="end">
 *      <kakao-image slot="attachments" src="hills.jpg" alt="…" width="240" ratio="4/3"></kakao-image>
 *      The view from the house
 *    </kakao-speech-bubble>
 *
 * ----------------------------------------------------------------------------
 * REACTIONS
 * ----------------------------------------------------------------------------
 *  A small raised pill overlapping the bubble's bottom edge by half its
 *  height, at the end away from the tail, with a ring in the surface colour
 *  (--kakao-speech-bubble-reactions-ring-color; set it on another surface).
 *  The half below the bubble is reserved, so the next message starts after
 *  it. A named group ("Reactions"). Hidden while typing; after a reveal it
 *  fades in. Counting and picking reactions is the page's job.
 *    <span slot="reactions">👍 2 ❤️ 1</span>
 *
 * ----------------------------------------------------------------------------
 * ACCESSIBILITY
 * ----------------------------------------------------------------------------
 *  While typing, assistive technology finds only the typing label; the dots
 *  and the not-yet-arrived content are hidden from it (and the content is out
 *  of the tab order). After the reveal the content is ordinary page content.
 *  The bubble is not a live region: the list around it (role="log") is.
 *  Reduced motion: the dots fade in turn instead of jumping; the reveal is a
 *  short cross-fade with no growing and no circle.
 *
 * ----------------------------------------------------------------------------
 * CSS CUSTOM PROPERTIES (defaults in the settings block; edit on construction.html)
 * ----------------------------------------------------------------------------
 *  --kakao-speech-bubble-bg / -text                    start side, no tone
 *  --kakao-speech-bubble-end-bg / -end-text            end side, no tone
 *  --kakao-speech-bubble-primary-bg / -primary-text    tone="primary"
 *  --kakao-speech-bubble-muted-bg / -muted-text        tone="muted"
 *  --kakao-speech-bubble-radius / -tail-radius / -tail-size
 *  --kakao-speech-bubble-padding-y / -padding-x / -max-width
 *  --kakao-speech-bubble-font-size / -line-height
 *  --kakao-speech-bubble-meta-font-size / -meta-opacity / -meta-gap
 *  --kakao-speech-bubble-dot-size / -dot-gap / -dot-opacity / -jump
 *  --kakao-speech-bubble-pill-padding-y / -pill-padding-x
 *  --kakao-speech-bubble-loop-duration / -dot-stagger
 *  --kakao-speech-bubble-reveal-duration / -reveal-easing / -fade-duration
 *  --kakao-speech-bubble-attachment-inset / -attachment-gap / -attachment-inner-radius
 *  --kakao-speech-bubble-reactions-bg / -reactions-text / -reactions-ring-color
 *  --kakao-speech-bubble-reactions-ring-width / -reactions-radius / -reactions-shadow
 *  --kakao-speech-bubble-reactions-padding-y / -reactions-padding-x / -reactions-gap
 *  --kakao-speech-bubble-reactions-offset / -reactions-font-size
 *
 * Parts: wrap, tail, bubble, dots, dot, content, attachments, text, meta,
 * reactions.
 *
 * Server-rendered: paste speech-bubble.frame.html (generated by
 * node tools/export-first-frames.js) inside the element: a declarative shadow
 * root, painted before the script runs and adopted on upgrade (no rebuild).
 * A bubble written with typing paints as the dot pill.
 *
 * force: a boolean attribute read only by the style checker
 * (tools/style-check.js). It marks this placement as a deliberate exception
 * to the style rules and has no effect in the browser.
 * ============================================================================
 */
(function () {
  'use strict';

  const TAG_NAME = 'kakao-speech-bubble';
  if (customElements.get(TAG_NAME)) return;

  const DEFAULT_TYPING_LABEL = 'Typing';
  const DEFAULT_REACTIONS_LABEL = 'Reactions';
  /* The share of one loop a dot spends jumping (the jump keyframes below). */
  const JUMP_END = 0.32;
  const JUMP_PEAK = 0.16;

  /* "520ms", "0.52s" → milliseconds; anything else → fallback. */
  function parseTime(value, fallback) {
    const match = /^\s*(\d*\.?\d+)\s*(ms|s)\s*$/i.exec(value || '');
    if (!match) return fallback;
    return parseFloat(match[1]) * (match[2].toLowerCase() === 's' ? 1000 : 1);
  }

  function reducedMotion() {
    return typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /* The first frame: the initial shadow markup, the one render source for the
     browser (TEMPLATE) and the server (tools/export-first-frames.js writes it to
     speech-bubble.frame.html, pasted into the element as a declarative shadow
     root). Typing styles also match :host([typing]) before the script has set
     data-state, so a server-written typing bubble paints as the pill. */
  const FIRST_FRAME = `
    <style>
      :host {
        /* @kakao-settings:start prefix=--kakao-speech-bubble- (written by construction.html, edit there) */
        --_bg: var(--kakao-speech-bubble-bg, var(--kakao-color-subtle, #f0f0f1));
        --_text: var(--kakao-speech-bubble-text, var(--kakao-color-text, #18181b));
        --_end-bg: var(--kakao-speech-bubble-end-bg, var(--kakao-color-ink, #18181b));
        --_end-text: var(--kakao-speech-bubble-end-text, var(--kakao-color-on-ink, #fafafa));
        --_primary-bg: var(--kakao-speech-bubble-primary-bg, var(--kakao-color-ink, #18181b));
        --_primary-text: var(--kakao-speech-bubble-primary-text, var(--kakao-color-on-ink, #fafafa));
        --_muted-bg: var(--kakao-speech-bubble-muted-bg, var(--kakao-color-subtle-strong, #e6e6e8));
        --_muted-text: var(--kakao-speech-bubble-muted-text, var(--kakao-color-text, #18181b));
        --_radius: var(--kakao-speech-bubble-radius, var(--kakao-radius-lg, 14px));
        --_tail-radius: var(--kakao-speech-bubble-tail-radius, var(--kakao-radius-xs, 4px));
        --_tail-size: var(--kakao-speech-bubble-tail-size, 8px);
        --_padding-y: var(--kakao-speech-bubble-padding-y, 0.5rem);
        --_padding-x: var(--kakao-speech-bubble-padding-x, 0.75rem);
        --_max-width: var(--kakao-speech-bubble-max-width, 32rem);
        --_font-size: var(--kakao-speech-bubble-font-size, var(--kakao-font-size, 0.95rem));
        --_line-height: var(--kakao-speech-bubble-line-height, 1.4);
        --_meta-font-size: var(--kakao-speech-bubble-meta-font-size, 0.78em);
        --_meta-opacity: var(--kakao-speech-bubble-meta-opacity, 0.75);
        --_meta-gap: var(--kakao-speech-bubble-meta-gap, 0.2rem);
        --_dot-size: var(--kakao-speech-bubble-dot-size, 7px);
        --_dot-gap: var(--kakao-speech-bubble-dot-gap, 4px);
        --_dot-opacity: var(--kakao-speech-bubble-dot-opacity, 0.6);
        --_jump: var(--kakao-speech-bubble-jump, 5px);
        --_pill-padding-y: var(--kakao-speech-bubble-pill-padding-y, 0.8rem);
        --_pill-padding-x: var(--kakao-speech-bubble-pill-padding-x, 0.9rem);
        --_loop-duration: var(--kakao-speech-bubble-loop-duration, 1.3s);
        --_dot-stagger: var(--kakao-speech-bubble-dot-stagger, 0.16s);
        --_reveal-duration: var(--kakao-speech-bubble-reveal-duration, 560ms);
        --_reveal-easing: var(--kakao-speech-bubble-reveal-easing, var(--kakao-ease-standard, cubic-bezier(.2, 0, 0, 1)));
        --_fade-duration: var(--kakao-speech-bubble-fade-duration, 180ms);
        --_attachment-inset: var(--kakao-speech-bubble-attachment-inset, 4px);
        --_attachment-gap: var(--kakao-speech-bubble-attachment-gap, 2px);
        --_attachment-inner-radius: var(--kakao-speech-bubble-attachment-inner-radius, var(--kakao-radius-xs, 4px));
        --_reactions-bg: var(--kakao-speech-bubble-reactions-bg, var(--kakao-color-raised, #ffffff));
        --_reactions-text: var(--kakao-speech-bubble-reactions-text, var(--kakao-color-text, #18181b));
        --_reactions-ring-color: var(--kakao-speech-bubble-reactions-ring-color, var(--kakao-color-bg, #ffffff));
        --_reactions-ring-width: var(--kakao-speech-bubble-reactions-ring-width, 2px);
        --_reactions-radius: var(--kakao-speech-bubble-reactions-radius, var(--kakao-radius-pill, 999px));
        --_reactions-padding-y: var(--kakao-speech-bubble-reactions-padding-y, 0.15rem);
        --_reactions-padding-x: var(--kakao-speech-bubble-reactions-padding-x, 0.45rem);
        --_reactions-gap: var(--kakao-speech-bubble-reactions-gap, 0.3rem);
        --_reactions-offset: var(--kakao-speech-bubble-reactions-offset, 0.5rem);
        --_reactions-font-size: var(--kakao-speech-bubble-reactions-font-size, 0.8rem);
        --_reactions-shadow: var(--kakao-speech-bubble-reactions-shadow, 0 1px 4px rgb(0 0 0 / .12));
        /* @kakao-settings:end */
        --_fill: var(--_bg);
        --_ink: var(--_text);
        display: flex;
        justify-content: flex-start;
        min-width: 0;
        position: relative;
      }
      :host([hidden]) { display: none; }
      /* The widest the attachments can get (the bubble at its max width,
         minus the insets): measured and handed to a photo pile as
         --kakao-stack-room, so it can fan out past the text's width. */
      .room {
        position: absolute;
        inset-inline-start: 0;
        top: 0;
        width: max(0px, calc(min(var(--_max-width), 100% - var(--_tail-size)) - 2 * var(--_attachment-inset)));
        height: 0;
        visibility: hidden;
        pointer-events: none;
      }
      :host([side="end"]) { justify-content: flex-end; --_fill: var(--_end-bg); --_ink: var(--_end-text); }
      :host([tone="primary"]) { --_fill: var(--_primary-bg); --_ink: var(--_primary-text); }
      :host([tone="muted"]) { --_fill: var(--_muted-bg); --_ink: var(--_muted-text); }

      .wrap {
        position: relative;
        min-width: 0;
        max-width: min(var(--_max-width), 100% - var(--_tail-size));
        margin-inline-start: var(--_tail-size);
      }
      :host([side="end"]) .wrap {
        margin-inline-start: 0;
        margin-inline-end: var(--_tail-size);
      }

      /* The tail: a small corner-point at the first line, on the sender's side.
         It reaches under the bubble's corner (tail radius + 1px), so tail and
         bubble are one shape: no notch at the rounded corner, no seam. The
         part under the bubble is covered by it in the same colour.
         Drawn with box backgrounds (a solid block and a gradient triangle),
         not a clip-path: browsers snap a box's background to device pixels,
         so tail and bubble land on the same pixel rows even when the bubble
         sits at a fractional position; a clipped polygon would not. Physical
         sides, so right to left flips the gradients rather than transforming. */
      .tail {
        --_solid: linear-gradient(var(--_fill), var(--_fill));
        position: absolute;
        top: 0;
        width: calc(var(--_tail-size) + var(--_tail-radius) + 1px);
        height: max(calc(var(--_tail-size) * 1.4), calc(var(--_tail-radius) + 1px));
      }
      /* Pointing left: start in left-to-right, end in right-to-left. */
      .tail,
      :host([side="end"]:dir(rtl)) .tail {
        left: calc(-1 * var(--_tail-size));
        right: auto;
        background:
          var(--_solid) right / calc(100% - var(--_tail-size)) 100% no-repeat,
          linear-gradient(to bottom left, var(--_fill) calc(50% - 0.5px), transparent calc(50% + 0.5px))
            left / var(--_tail-size) 100% no-repeat;
      }
      /* Pointing right: end in left-to-right, start in right-to-left. */
      :host([side="end"]) .tail,
      :host(:not([side="end"]):dir(rtl)) .tail {
        left: auto;
        right: calc(-1 * var(--_tail-size));
        background:
          var(--_solid) left / calc(100% - var(--_tail-size)) 100% no-repeat,
          linear-gradient(to bottom right, var(--_fill) calc(50% - 0.5px), transparent calc(50% + 0.5px))
            right / var(--_tail-size) 100% no-repeat;
      }
      :host([no-tail]) .tail { display: none; }

      .bubble {
        position: relative;
        box-sizing: border-box;
        min-width: 0;
        padding: var(--_padding-y) var(--_padding-x);
        border-radius: var(--_radius);
        border-start-start-radius: var(--_tail-radius);
        background: var(--_fill);
        color: var(--_ink);
        font-size: var(--_font-size);
        line-height: var(--_line-height);
        overflow-wrap: anywhere;
      }
      :host([side="end"]) .bubble {
        border-start-start-radius: var(--_radius);
        border-start-end-radius: var(--_tail-radius);
      }
      :host([no-tail]) .bubble { border-radius: var(--_radius); }

      .content { display: block; }

      /* Attachments: above the text, an inset inside the bubble's edge, the
         outer corners concentric with the bubble's (nesting rule: bubble
         corner − inset, never below 0). Physical corners, chosen like the
         tail's side: --_a-tl / --_a-tr are the top corners, --_a-bottom the
         bottom ones (the inner radius above text, the outer one without). */
      .attachments { display: none; }
      .bubble {
        --_a-outer: max(0px, calc(var(--_radius) - var(--_attachment-inset)));
        --_a-tail: max(0px, calc(var(--_tail-radius) - var(--_attachment-inset)));
        --_a-inner: var(--_attachment-inner-radius);
        --_a-tl: var(--_a-tail);
        --_a-tr: var(--_a-outer);
        --_a-bottom: var(--_a-inner);
      }
      :host([side="end"]) .bubble,
      :host(:not([side="end"]):dir(rtl)) .bubble { --_a-tl: var(--_a-outer); --_a-tr: var(--_a-tail); }
      :host([side="end"]:dir(rtl)) .bubble { --_a-tl: var(--_a-tail); --_a-tr: var(--_a-outer); }
      :host([no-tail]) .bubble { --_a-tl: var(--_a-outer); --_a-tr: var(--_a-outer); }
      .bubble[data-has-attachments]:not([data-has-text]) { --_a-bottom: var(--_a-outer); }
      .bubble {
        /* Shapes handed to each attachment (see _syncAttachments): the only,
           first, middle and last one. */
        --_a-only: var(--_a-tl) var(--_a-tr) var(--_a-bottom) var(--_a-bottom);
        --_a-first: var(--_a-tl) var(--_a-tr) var(--_a-inner) var(--_a-inner);
        --_a-middle: var(--_a-inner);
        --_a-last: var(--_a-inner) var(--_a-inner) var(--_a-bottom) var(--_a-bottom);
      }
      .bubble[data-has-attachments] .attachments {
        display: flex;
        flex-direction: column;
        gap: var(--_attachment-gap);
        margin:
          calc(var(--_attachment-inset) - var(--_padding-y))
          calc(var(--_attachment-inset) - var(--_padding-x))
          var(--_padding-y);
        border-radius: var(--_a-only);
        overflow: clip;
      }
      .bubble[data-has-attachments]:not([data-has-text]) .attachments {
        margin-bottom: calc(var(--_attachment-inset) - var(--_padding-y));
      }
      .bubble[data-has-attachments]:not([data-has-text]) .text { display: none; }
      ::slotted([slot="attachments"]) { display: block; max-width: none; }
      /* The corners clip a focus ring drawn outside: draw it inside. */
      ::slotted([slot="attachments"]:focus-visible) { outline-offset: -3px; }

      /* Reactions: a small pill on the bubble's bottom edge, at the end away
         from the tail; the space it hangs into is reserved below the bubble
         (--_reactions-half, measured) so the next message starts after it. */
      .reactions {
        display: none;
        position: absolute;
        inset-block-end: 0;
        inset-inline-end: var(--_reactions-offset);
        translate: 0 50%;
        z-index: 1;
        align-items: center;
        gap: var(--_reactions-gap);
        padding: var(--_reactions-padding-y) var(--_reactions-padding-x);
        border-radius: var(--_reactions-radius);
        background: var(--_reactions-bg);
        color: var(--_reactions-text);
        font-size: var(--_reactions-font-size);
        line-height: 1.4;
        white-space: nowrap;
        box-shadow: 0 0 0 var(--_reactions-ring-width) var(--_reactions-ring-color), var(--_reactions-shadow);
      }
      :host([side="end"]) .reactions { inset-inline-end: auto; inset-inline-start: var(--_reactions-offset); }
      .wrap[data-has-reactions] .bubble[data-state="shown"] .reactions { display: flex; }
      .wrap[data-has-reactions]:has(> .bubble[data-state="shown"]) {
        padding-bottom: var(--_reactions-half, 0.75rem);
      }
      /* The half of the pill inside the bubble needs room of its own, so it
         never covers the last line. */
      .wrap[data-has-reactions] .bubble:not([data-state="typing"]) {
        padding-bottom: max(var(--_padding-y), calc(var(--_reactions-half, 0.75rem) + var(--_padding-y) / 2));
      }
      ::slotted(*) { max-width: 100%; }
      .meta {
        display: block;
        font-size: var(--_meta-font-size);
        opacity: var(--_meta-opacity);
      }
      ::slotted([slot="meta"]) { display: block; margin-top: var(--_meta-gap); }

      .dots {
        display: none;
        gap: var(--_dot-gap);
        align-items: center;
        height: var(--_dot-size);
      }
      .typing-dot {
        display: block;
        flex: none;
        width: var(--_dot-size);
        height: var(--_dot-size);
        border-radius: 50%;
        background: currentColor;
        opacity: var(--_dot-opacity);
        animation: jump var(--_loop-duration) linear infinite;
      }
      .typing-dot:nth-child(2) { animation-delay: var(--_dot-stagger); }
      .typing-dot:nth-child(3) { animation-delay: calc(var(--_dot-stagger) * 2); }

      /* Typing: the pill. Before the script runs (first frame) the attribute
         decides; afterwards data-state does, so the pill can stay measurable
         while the reveal is prepared. */
      :host([typing]) .bubble:not([data-state]),
      .bubble[data-state="typing"] {
        padding: var(--_pill-padding-y) var(--_pill-padding-x);
        overflow: clip;
      }
      :host([typing]) .bubble:not([data-state]) .dots,
      .bubble[data-state="typing"] .dots { display: flex; }
      :host([typing]) .bubble:not([data-state]) .content,
      .bubble[data-state="typing"] .content {
        position: absolute;
        inset-block-start: 0;
        inset-inline-start: 0;
        visibility: hidden;
      }

      /* Measuring and revealing: the dots float where they were in the pill,
         the content takes its place (measure) or is drawn at its final width
         under the growing mask (revealing). */
      .bubble[data-state="measure"] .dots,
      .bubble[data-state="revealing"] .dots {
        display: flex;
        position: absolute;
        inset-block-start: var(--_pill-padding-y);
        inset-inline-start: var(--_pill-padding-x);
      }
      :host([side="end"]) .bubble[data-state="measure"] .dots,
      :host([side="end"]) .bubble[data-state="revealing"] .dots {
        inset-inline-start: auto;
        inset-inline-end: var(--_pill-padding-x);
      }
      .bubble[data-state="revealing"] { overflow: clip; }
      .bubble[data-state="revealing"] .content {
        position: absolute;
        inset-block-start: var(--_padding-y);
        inset-inline-start: var(--_padding-x);
      }
      :host([side="end"]) .bubble[data-state="revealing"] .content {
        inset-inline-start: auto;
        inset-inline-end: var(--_padding-x);
      }

      .sr {
        position: absolute;
        width: 1px;
        height: 1px;
        margin: -1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }

      @keyframes jump {
        0% { transform: translateY(0); animation-timing-function: cubic-bezier(.3, 0, .4, 1); }
        16% { transform: translateY(calc(-1 * var(--_jump))); animation-timing-function: cubic-bezier(.6, 0, .7, 1); }
        32%, 100% { transform: translateY(0); }
      }
      @keyframes pulse {
        0%, 40%, 100% { opacity: calc(var(--_dot-opacity) * 0.45); }
        16% { opacity: 1; }
      }

      /* Reduced motion: no jumping, the dots light up in turn. */
      @media (prefers-reduced-motion: reduce) {
        .typing-dot { animation-name: pulse; }
      }

      @media (forced-colors: active) {
        .bubble { border: 1px solid CanvasText; }
        .reactions { border: 1px solid CanvasText; }
        .tail { --_fill: CanvasText; forced-color-adjust: none; }
        .typing-dot { background: CanvasText; forced-color-adjust: none; }
      }
    </style>
    <span class="room" aria-hidden="true"></span>
    <div class="wrap" part="wrap">
      <span class="tail" part="tail" aria-hidden="true"></span>
      <div class="bubble" part="bubble">
        <span class="dots" part="dots" aria-hidden="true"><span class="typing-dot" part="dot"></span><span class="typing-dot" part="dot"></span><span class="typing-dot" part="dot"></span></span>
        <div class="content" part="content"><div class="attachments" part="attachments"><slot name="attachments"></slot></div><div class="text" part="text"><slot></slot><span class="meta" part="meta"><slot name="meta"></slot></span></div></div>
        <div class="reactions" part="reactions" role="group" aria-label="Reactions"><slot name="reactions"></slot></div>
        <span class="sr"></span>
      </div>
    </div>
  `;
  const TEMPLATE = document.createElement('template');
  TEMPLATE.innerHTML = FIRST_FRAME;

  class KakaoSpeechBubble extends HTMLElement {
    static get observedAttributes() {
      return ['typing', 'typing-label', 'reactions-label'];
    }

    constructor() {
      super();
      // A declarative shadow root (the server pasted the frame) is already attached:
      // adopt it. Otherwise, or if it is not our frame, build it.
      let shadow = this.shadowRoot;
      const adopted = !!shadow && !!shadow.querySelector('div.bubble');
      if (!adopted) {
        shadow = shadow || this.attachShadow({ mode: 'open' });
        shadow.replaceChildren(TEMPLATE.content.cloneNode(true));
      }
      this._wrap = shadow.querySelector('.wrap');
      this._bubble = shadow.querySelector('.bubble');
      this._content = shadow.querySelector('.content');
      this._dotsBox = shadow.querySelector('.dots');
      this._dots = Array.from(shadow.querySelectorAll('.typing-dot'));
      this._sr = shadow.querySelector('.sr');
      this._reactions = shadow.querySelector('.reactions');
      this._attachmentsBox = shadow.querySelector('.attachments');
      this._room = shadow.querySelector('.room');
      this._roomObserver = typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => this._measureRoom())
        : null;
      this._slots = {
        text: shadow.querySelector('slot:not([name])'),
        meta: shadow.querySelector('slot[name="meta"]'),
        attachments: shadow.querySelector('slot[name="attachments"]'),
        reactions: shadow.querySelector('slot[name="reactions"]'),
      };
      this._shaped = new Set();  // attachments given a corner shape
      for (const slot of Object.values(this._slots)) slot.addEventListener('slotchange', () => this._syncSlots());
      this._reactionsObserver = typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => this._measureReactions())
        : null;
      this._animations = [];
      this._pending = null;     // resolve() of the running reveal's promise
      this._scheduled = false;  // a reveal is queued for the end of the current script
    }

    connectedCallback() {
      // Arriving: no motion, whichever state the attribute asks for.
      this._syncSlots();
      this._renderReactionsLabel();
      this._settle();
    }

    disconnectedCallback() {
      this._stop();
      if (this._reactionsObserver) this._reactionsObserver.disconnect();
      if (this._roomObserver) this._roomObserver.disconnect();
    }

    attributeChangedCallback(name, oldValue, newValue) {
      if (name === 'typing-label') {
        this._renderLabel();
        return;
      }
      if (name === 'reactions-label') {
        this._renderReactionsLabel();
        return;
      }
      if (!this.isConnected || (oldValue === null) === (newValue === null)) return;
      if (newValue !== null) {
        // Back to typing: stop a reveal, show the pill at once.
        this._stop();
        this._settle();
      } else {
        this._scheduleReveal();
      }
    }

    get typing() {
      return this.hasAttribute('typing');
    }

    set typing(value) {
      this.toggleAttribute('typing', !!value);
    }

    /** true while the reveal runs. */
    get revealing() {
      return this._scheduled || this._bubble.getAttribute('data-state') === 'revealing';
    }

    /** Removes typing; resolves when the reveal has finished or was stopped. */
    reveal() {
      if (!this.hasAttribute('typing') && !this.revealing) return Promise.resolve();
      const done = new Promise((resolve) => {
        const previous = this._pending;
        this._pending = () => { if (previous) previous(); resolve(); };
      });
      this.removeAttribute('typing');
      return done;
    }

    /* The state the attribute asks for, without motion. */
    _settle() {
      const typing = this.hasAttribute('typing');
      if (typing && this._bubble.getAttribute('data-state') !== 'typing') {
        // Hide the dots for one style pass, so their CSS jump loop starts
        // from the beginning (also after a stopped reveal cancelled it).
        this._bubble.setAttribute('data-state', 'shown');
        getComputedStyle(this._dotsBox).display;
      }
      this._bubble.setAttribute('data-state', typing ? 'typing' : 'shown');
      this._content.toggleAttribute('aria-hidden', typing);
      this._renderLabel();
    }

    _renderReactionsLabel() {
      const label = (this.getAttribute('reactions-label') || '').trim() || DEFAULT_REACTIONS_LABEL;
      if (this._reactions.getAttribute('aria-label') !== label) this._reactions.setAttribute('aria-label', label);
    }

    /* What the slots hold: flags for the CSS, corner shapes for the
       attachments, the reactions' measured height. */
    _syncSlots() {
      const filled = (slot) => slot.assignedNodes({ flatten: true })
        .some((n) => n.nodeType === 1 || (n.nodeType === 3 && n.textContent.trim()));
      const attachments = this._slots.attachments.assignedElements({ flatten: true });
      const text = filled(this._slots.text) || filled(this._slots.meta);
      const reactions = filled(this._slots.reactions);
      this._bubble.toggleAttribute('data-has-attachments', attachments.length > 0);
      this._bubble.toggleAttribute('data-has-text', text);
      this._wrap.toggleAttribute('data-has-reactions', reactions);
      this._syncAttachments(attachments);
      if (this._roomObserver) {
        if (attachments.length) this._roomObserver.observe(this._room);
        else this._roomObserver.unobserve(this._room);
      }
      this._measureRoom();
      if (this._reactionsObserver) {
        if (reactions) this._reactionsObserver.observe(this._reactions);
        else this._reactionsObserver.unobserve(this._reactions);
      }
      this._measureReactions();
    }

    /* Each attachment gets its corners as the radius variables of the
       library's media (kakao-image, kakao-stack): the shape of its place
       (only, first, middle, last), defined on .bubble and inherited. */
    _syncAttachments(list) {
      const keep = new Set(list);
      for (const el of this._shaped) {
        if (keep.has(el)) continue;
        el.style.removeProperty('--kakao-image-radius');
        el.style.removeProperty('--kakao-stack-radius');
      }
      list.forEach((el, i) => {
        const place = list.length === 1 ? 'only' : i === 0 ? 'first' : i === list.length - 1 ? 'last' : 'middle';
        const shape = `var(--_a-${place})`;
        el.style.setProperty('--kakao-image-radius', shape);
        // A pile's cards are loose photos, not the area's edge: one round
        // corner for all (the area's own clip still fits the bubble corner).
        el.style.setProperty('--kakao-stack-radius', el.localName === 'kakao-stack' ? 'var(--_a-outer)' : shape);
      });
      this._shaped = keep;
    }

    /* How wide the attachments may grow: for a photo pile fanning out. */
    _measureRoom() {
      const has = this._bubble.hasAttribute('data-has-attachments');
      const w = has ? this._room.getBoundingClientRect().width : 0;
      const value = w ? `${Math.floor(w)}px` : '';
      if (this._attachmentsBox.style.getPropertyValue('--kakao-stack-room') !== value) {
        if (value) this._attachmentsBox.style.setProperty('--kakao-stack-room', value);
        else this._attachmentsBox.style.removeProperty('--kakao-stack-room');
      }
    }

    /* The reactions hang half their height below the bubble: reserve it. */
    _measureReactions() {
      const h = this._wrap.hasAttribute('data-has-reactions') ? this._reactions.offsetHeight : 0;
      const value = h ? `${h / 2}px` : '';
      if (this._wrap.style.getPropertyValue('--_reactions-half') !== value) {
        if (value) this._wrap.style.setProperty('--_reactions-half', value);
        else this._wrap.style.removeProperty('--_reactions-half');
      }
    }

    _renderLabel() {
      const typing = this._bubble.getAttribute('data-state') === 'typing'
        || (this.hasAttribute('typing') && !this._bubble.hasAttribute('data-state'));
      const label = (this.getAttribute('typing-label') || '').trim() || DEFAULT_TYPING_LABEL;
      const text = typing ? label : '';
      if (this._sr.textContent !== text) this._sr.textContent = text;
    }

    /* Wait until the current script is done, so content written after
       removing typing (in the same task) is what gets revealed. */
    _scheduleReveal() {
      if (this._scheduled) return;
      this._scheduled = true;
      queueMicrotask(() => {
        this._scheduled = false;
        if (!this.isConnected || this.hasAttribute('typing')) {
          this._finish(false);
          return;
        }
        this._reveal();
      });
    }

    _settings() {
      const style = getComputedStyle(this);
      return {
        duration: parseTime(style.getPropertyValue('--_reveal-duration'), 560),
        easing: style.getPropertyValue('--_reveal-easing').trim() || 'ease',
        fade: parseTime(style.getPropertyValue('--_fade-duration'), 180),
      };
    }

    /* The dot that "has the move": the one nearest the top of its jump; when
       none is jumping (the rest after the third), the one that landed last. */
    _activeDot() {
      let best = null;
      let bestScore = Infinity;
      let latest = null;
      let latestScore = Infinity;
      for (const dot of this._dots) {
        const anim = dot.getAnimations ? dot.getAnimations()[0] : null;
        if (!anim || !anim.effect) continue;
        const timing = anim.effect.getComputedTiming();
        if (timing.currentIteration === null || timing.progress === null) continue;
        const p = timing.progress;
        if (p <= JUMP_END) {
          const score = Math.abs(p - JUMP_PEAK);
          if (score < bestScore) { bestScore = score; best = dot; }
        } else if (p - JUMP_END < latestScore) {
          latestScore = p - JUMP_END;
          latest = dot;
        }
      }
      return best || latest || this._dots[1];
    }

    _reveal() {
      const bubble = this._bubble;
      const pill = bubble.getBoundingClientRect();
      const settings = this._settings();

      // Not drawn (hidden, display: none around it): nothing to animate.
      if (!pill.width || !pill.height) {
        this._settle();
        this._finish(true);
        return;
      }

      if (reducedMotion()) {
        this._crossFade(settings);
        return;
      }

      // Freeze the dots where they are, and find the one that is moving.
      for (const dot of this._dots) {
        for (const anim of dot.getAnimations ? dot.getAnimations() : []) anim.pause();
      }
      const active = this._activeDot();
      const dotRect = active.getBoundingClientRect();

      // The final size: the content in flow, the dots floating where they were.
      bubble.setAttribute('data-state', 'measure');
      const final = bubble.getBoundingClientRect();
      const box = this._content.getBoundingClientRect();

      // From here the content is drawn at its final width and uncovered.
      bubble.setAttribute('data-state', 'revealing');
      this._content.style.width = `${box.width}px`;
      this._content.removeAttribute('aria-hidden');
      this._renderLabel();

      const cx = dotRect.left + dotRect.width / 2 - box.left;
      const cy = dotRect.top + dotRect.height / 2 - box.top;
      const r0 = dotRect.width / 2;
      // Far enough to pass every corner of the finished bubble (attachments
      // reach past the content box, into the padding).
      const x0 = final.left - box.left;
      const y0 = final.top - box.top;
      const x1 = x0 + final.width;
      const y1 = y0 + final.height;
      const r1 = Math.max(
        Math.hypot(cx - x0, cy - y0),
        Math.hypot(x1 - cx, cy - y0),
        Math.hypot(cx - x0, y1 - cy),
        Math.hypot(x1 - cx, y1 - cy),
      ) + 1;
      const timing = { duration: settings.duration, easing: settings.easing, fill: 'forwards' };
      const at = `${cx}px ${cy}px`;

      this._animations = [
        bubble.animate(
          [{ width: `${pill.width}px`, height: `${pill.height}px` },
           { width: `${final.width}px`, height: `${final.height}px` }],
          timing,
        ),
        this._content.animate(
          [{ clipPath: `circle(${r0}px at ${at})` }, { clipPath: `circle(${r1}px at ${at})` }],
          timing,
        ),
        // The dots, the active one too, just fade away: only the mask moves.
        ...this._dots.map((dot) => dot.animate(
          [{ opacity: getComputedStyle(dot).opacity }, { opacity: 0 }],
          { duration: settings.duration / 3, easing: 'ease-out', fill: 'forwards' },
        )),
      ];
      this._animations[0].finished.then(() => this._done(), () => {});
    }

    /* Reduced motion: the dots fade out, then the finished bubble (with its
       tail) fades in. */
    _crossFade(settings) {
      const bubble = this._bubble;
      const timing = { duration: settings.fade, easing: 'ease-out', fill: 'forwards' };
      bubble.setAttribute('data-state', 'typing');
      const out = this._dots.map((dot) => dot.animate([{}, { opacity: 0 }], timing));
      this._animations = out;
      out[0].finished.then(() => {
        this._clearAnimations();
        bubble.setAttribute('data-state', 'shown');
        this._content.removeAttribute('aria-hidden');
        this._renderLabel();
        // The wrap holds tail and bubble, so they fade in as one.
        const fadeIn = this._wrap.animate([{ opacity: 0 }, { opacity: 1 }], timing);
        this._animations = [fadeIn];
        fadeIn.finished.then(() => this._done(), () => {});
      }, () => {});
    }

    _done() {
      this._clearAnimations();
      this._content.style.width = '';
      this._bubble.setAttribute('data-state', 'shown');
      this._renderLabel();
      this._measureReactions();
      // The reactions arrive once the bubble has its final size.
      if (this._wrap.hasAttribute('data-has-reactions') && !reducedMotion()) {
        this._reactions.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: this._settings().fade, easing: 'ease-out',
        });
      }
      this._finish(true);
    }

    /* Resolve reveal()'s promise; announce only a reveal that finished. */
    _finish(completed) {
      const pending = this._pending;
      this._pending = null;
      if (completed) {
        this.dispatchEvent(new CustomEvent('bubble-reveal', { detail: {}, bubbles: true, composed: true }));
        if (typeof KakaoComponents !== 'undefined') KakaoComponents.emit(this, 'bubble-reveal', {});
      }
      if (pending) pending();
    }

    _clearAnimations() {
      for (const anim of this._animations) anim.cancel();
      this._animations = [];
      for (const dot of this._dots) {
        for (const anim of dot.getAnimations ? dot.getAnimations() : []) {
          // The loop frozen for the reveal: drop it (resuming it would leave
          // it running on hidden dots). _settle() starts it afresh.
          if (anim.playState === 'paused') anim.cancel();
        }
      }
    }

    /* Stop a reveal (typing again, removal): no event, promise resolved. */
    _stop() {
      const running = this._animations.length > 0
        || this._bubble.getAttribute('data-state') === 'revealing'
        || this._bubble.getAttribute('data-state') === 'measure';
      this._clearAnimations();
      this._content.style.width = '';
      if (running) this._bubble.setAttribute('data-state', 'shown');
      if (this._pending) this._finish(false);
    }
  }

  if (typeof KakaoComponents !== 'undefined') {
    KakaoComponents.register(TAG_NAME, {
      triggers: ['bubble-reveal'],
      reactions: {},
    });
  }

  /** The first frame (see FIRST_FRAME), for tools/export-first-frames.js. */
  KakaoSpeechBubble.firstFrame = () => FIRST_FRAME.trim();

  customElements.define(TAG_NAME, KakaoSpeechBubble);
})();
