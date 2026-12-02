# Design

## Context

The bubble (`components/speech-bubble/speech-bubble.js`) is a shadow component: `.wrap` > `.tail` + `.bubble` > `.dots`, `.content` (default + `meta` slots), `.sr`. The bubble has padding `--_padding-y`/`--_padding-x` and corners `--_radius`, with `--_tail-radius` on the tail corner (start-start for `start`, start-end for `end`). The reveal measures `.bubble` and masks `.content`. `kakao-image` reads `--kakao-image-radius` (any `border-radius` value, also four corners); `kakao-stack` reads `--kakao-stack-radius`.

## Goals / Non-Goals

**Goals:** media corners that are exact by the nesting rule for any settings; reactions that never overlap the next message; no change to bubbles without the new slots.

**Non-Goals:** layouting several photos into a grid (the page or a stack does that); reaction data or interaction.

## Decisions

**Attachments live inside `.content`.** Markup: `.content` > `.attachments` (named slot) + `.text` (default slot + meta). Being inside `.content` puts attachments in the typing hiding, the measuring and the reveal mask with no extra code. `.attachments` is hidden (`display: none`) when its slot is empty (slotchange toggles a `data-has-attachments` on `.bubble`; the first frame has no attachments, so nothing jumps on upgrade).

**Inset by negative margins, not by changing the bubble's padding.** `.attachments` gets `margin: calc(var(--_inset) - var(--_padding-y)) calc(var(--_inset) - var(--_padding-x)) var(--_padding-y)`, so it reaches to `inset` from the bubble edge while the text keeps the normal padding. Without text (`.bubble:not([data-has-text])`) the bottom margin is `calc(var(--_inset) - var(--_padding-y))` too. Alternative: a second padding mode on `.bubble` — rejected, it doubles every padding rule (typing, measure, revealing).

**Corners computed in CSS.** On `.attachments`:
`--_outer: max(0px, calc(var(--_radius) - var(--_inset)))`, `--_outer-tail: max(0px, calc(var(--_tail-radius) - var(--_inset)))`, and `border-radius` from logical longhands (`border-start-start-radius` etc.) chosen by side and by `data-has-text` (bottom corners outer or `--_attachment-inner-radius`). `overflow: clip` clips content to the shape. The same four values are exported as one `border-radius` string in `--kakao-image-radius` and `--kakao-stack-radius` on `.attachments`; custom properties inherit into the slotted elements, so a `kakao-image` frame and its skeleton round themselves the same way (needed because the image's own frame would otherwise draw its default 10px inside the clip, visible where the clip is 0). Physical vs logical: `--kakao-image-radius` is a physical `border-radius` string, so the side and direction variants write it per case (as the tail does for left/right). Several attachments: `.attachments` is a flex column with `gap`; the slotted items in between get `--kakao-image-radius: var(--_attachment-inner-radius)` from `::slotted(:not(:first-child))`-style rules where CSS can express it, and the outer clip of `.attachments` supplies the outer corners regardless.

**Focus ring.** `overflow: clip` would cut outlines; `overflow-clip-margin` cannot be shaped. Slotted focusable attachments get `outline-offset: -2px` via `::slotted(:focus-visible)` and a documented note that focusable descendants should draw their ring inset (`--kakao-*-focus` offsets where they exist). Alternative: no clipping, only the exported radius variables — rejected, arbitrary content (a file row div) would poke out at 0px corners.

**Reactions outside `.bubble`.** `.reactions` is absolutely positioned in `.wrap` (`bottom: 0; translate: 0 50%`, `inset-inline-end: var(--_reactions-offset)` for `start`, `inset-inline-start` for `end`), so the bubble's `overflow: clip` during typing/reveal never cuts it. Space: `.wrap` gets `padding-bottom: calc(var(--_reactions-height) / 2)` while `data-has-reactions` is set; the height is measured once per slotchange and resize (ResizeObserver on `.reactions`) into `--_reactions-height`. It is a `role="group"` with `aria-label`. Hidden while typing; after `_done()` it fades in (`opacity` transition) — the reveal's `bubble-reveal` timing already exists.

**Settings (all `--kakao-speech-bubble-*`):** `attachment-inset` 4px, `attachment-gap` 2px, `attachment-inner-radius` var(--kakao-radius-xs, 4px), `reactions-bg` var(--kakao-color-raised), `reactions-text` var(--kakao-color-text), `reactions-ring-color` var(--kakao-color-bg), `reactions-ring-width` 2px, `reactions-radius` var(--kakao-radius-pill), `reactions-padding-y/-x`, `reactions-offset` 0.5rem, `reactions-font-size` 0.8rem, `reactions-shadow`.

## Risks / Trade-offs

- [Images without reserved size grow after the reveal] → demo and header say: give `ratio` or `width`/`height`; after the reveal the bubble has no fixed size, so late growth is a normal reflow, not a broken mask.
- [`::slotted` cannot see "the last of several"] → outer corners come from the container clip, which is exact; only the inner corners of middle items rely on per-item variables, and a wrong guess there is a small radius on an inner edge, never a gap at the bubble edge.
- [Reactions measuring per resize] → one ResizeObserver per bubble with reactions only; bubbles without the slot pay nothing.
- [Ring colour on a coloured page] → it defaults to the surface (`bg`) role; pages on another surface set `--kakao-speech-bubble-reactions-ring-color`, as the avatar group does.
