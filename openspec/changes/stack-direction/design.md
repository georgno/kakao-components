# Design

## Context

`_layout()` in `components/stack/stack.js` computes, per card, a translate `y`, scale `s`, tilt `t` (applied as `rotateX`), a clip (`inset()` on the top or bottom) and the host height `--_stack-height`. The vertical sense comes from `dataset.v` (`bottom` piles upwards). Cards are absolutely positioned with `left: 0; right: 0`, so they are as wide as the host (`min(100%, --_width)`). The toast extends `KakaoStack` and overrides `_position()`, `_fade()` and `_leaveTransform()`.

## Goals / Non-Goals

**Goals:** a sideways pile with the same feel as the vertical one; no change for stacks without `direction`; the toast untouched.

**Non-Goals:** a two-dimensional grid of photos; swiping through the pile; `direction` on corner stacks beyond what falls out of the same code (allowed, not designed for).

## Decisions

**One axis switch in `_layout()`.** Read `direction` into `this.dataset.dir` (`down` · `up` · `start` · `end`, default from position as today). The existing vertical code path stays as is for `down`/`up` (the `down` flag becomes `dir !== 'up'` instead of `dataset.v !== 'bottom'`). For sideways, the same loop computes `x` instead of `y` from card widths (`offsetWidth`), the tilt goes to a new `--_stack-tilt-y` (applied as `rotateY`, sign by direction) with `--_stack-tilt` 0, the clip insets left or right, and the host gets `--_stack-width` (front + peeks) next to `--_stack-height` (front card height). Alternative: a separate subclass for sideways piles — rejected, every hook (fade, max, focus, enter/leave) would be duplicated.

**Logical sides resolved once per layout.** `start`/`end` are turned into left/right with `getComputedStyle(this).direction`, so the transform maths stays physical (translate X) and RTL works without mirrored CSS.

**Card width.** Sideways, cards are no longer `left: 0; right: 0`: `::slotted([data-stack-item])` under `:host([data-dir="start"]), :host([data-dir="end"])` gets `right: auto; width: var(--_width)` unless the card sets its own width (the rule uses `width: var(--_item-width, var(--_width))` and the docs say to set `width` on the card). The host's `width` becomes `var(--_stack-width)` instead of `min(100%, --_width)`.

**Expanded row that fits.** Expanded sideways: wanted step = card width + gap; available = host container's content width (`this.parentElement` client width, read at layout) minus the front card's width; if `(n − 1) × step > available`, step = available / (n − 1). Cards at `x = i × step` in the peek direction; host width = front + (n − 1) × step. Re-run on resize through the ResizeObserver the stack already uses for card heights (extended to the parent).

**Image cards.** `::slotted([data-stack-item])` also sets `--kakao-image-radius: var(--_radius)`; custom properties inherit into the image's shadow root, so its frame and skeleton round the same as the card clip and shadow. No coupling in code: the stack only sets a documented variable.

**Leave and enter motion.** Sideways piles leave along the peek axis (default `_leaveTransform` gets the axis); subclasses that override it (toast) are unaffected because the toast never sets `direction`.

## Risks / Trade-offs

- [Reading the parent's width couples layout to the container] → only for expanded sideways stacks; collapsed piles keep their intrinsic size, so no layout loop (the stack's width never feeds back into its container's width when the container has a definite width; a shrink-to-fit container — a speech bubble — is measured at the bubble's max width, documented).
- [`rotateY` with large peeks looks off] → the tilt setting is shared; sideways uses half of it by default (`--kakao-stack-tilt` × 0.5), tuned on the construction page.
- [Toast regression] → task to run the toast demo and visual check before and after.
