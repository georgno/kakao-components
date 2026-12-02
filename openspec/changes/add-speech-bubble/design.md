# Design

## Context

A shadow DOM component like `kakao-spinner` (`components/spinner/spinner.js`): CSS in a `<style>` in the shadow root, one `@kakao-settings` block in the JS, `static firstFrame()` from the template string, `KakaoComponents.register()` for its trigger. The typing → message transition is the new part: it animates size and a mask at once, and must start from whichever dot is active, so it can't be a fixed CSS keyframe.

## Goals / Non-Goals

**Goals:**
- One continuous motion from pill to message: growth plus a circle that opens from the active dot.
- No layout jump around the bubble other than its own growth.
- Interruptible (re-`typing`, removal from the page) without stale state.

**Non-Goals:**
- Animating content changes on an already revealed bubble.
- A reverse (message → typing) animation.
- Message list behaviour (scroll anchoring, grouping); pages do that, using `bubble-reveal`.

## Decisions

**Structure.** Shadow root: `.bubble` (background, radius, tail as a `::before` shape on the `side` edge) holding `.content` (default slot + `meta` slot) and `.dots` (three `<span>`s, `aria-hidden`), plus a visually hidden `.label` for `typing-label`. While typing, `.content` is `position: absolute; visibility: hidden` inside the bubble (so it is measurable but takes no space) and gets `aria-hidden` via the shadow wrapper; `.dots` is in flow and sizes the pill.

**Dot loop in CSS.** One `@keyframes` jump (translateY up by `--…-jump`, back, then rest) on each dot with `animation-delay: calc(var(--i) * var(--…-dot-stagger))`, period `--…-loop-duration`. Pure CSS keeps it running before/without script work and in the first frame.

**Finding the active dot.** At reveal time read `dot.getAnimations()[0].currentTime` for each dot and pick the one whose phase is inside its jump and furthest along (the one that "has the move"); if none is jumping (rest phase), pick the one that jumped last. Alternative considered: a JS timer tracking the active index — rejected, drifts from the CSS animation and runs while nothing changes.

**Reveal with the Web Animations API.**
1. FLIP the size: measure the pill box (`getBoundingClientRect`), switch `.content` into flow and `.dots` to absolute (overlaid at the same spot), measure the final box, then animate the bubble's `width`/`height` from pill to final (with `overflow: clip` during the motion). Animating width/height (not `transform: scale`) keeps the text unscaled and the tail and radius undistorted; the bubble is small, so the layout cost is acceptable.
2. Mask: animate `.content`'s `clip-path: circle(r at x y)` from the dot radius to the distance from the dot centre to the farthest corner of the final box, where `(x, y)` is the active dot's centre relative to the final box. The dot's own colour animates to transparent as the circle passes its size, so it reads as the dot opening up; the other two dots fade out over the first third.
3. Both animations share duration and easing (`--…-reveal-duration`, `--…-reveal-easing`); on `finished` clean up inline styles, dispatch `bubble-reveal`, emit the trigger, resolve the `reveal()` promise.
Alternative considered: CSS `@property`-animated custom properties driving the clip — rejected; the start point depends on the measured dot position, so values must be computed in JS anyway.

**Interruption.** Keep the running `Animation`s; `typing` set again or `disconnectedCallback` cancels them, clears inline styles, and resolves the pending promise without firing the event.

**Reduced motion.** CSS media query swaps the jump keyframes for an opacity pulse; the JS reveal checks `matchMedia('(prefers-reduced-motion: reduce)')` and runs only an opacity cross-fade at the final size (as `kakao-animated-number` does).

**Tail and sides.** `side` is a reflected attribute driving `:host([side=end])` styles; logical properties (`margin-inline-start: auto`, `inset-inline-*`) make RTL work without extra code. `no-tail` drops the `::before` and restores the corner radius.

**Colours.** Settings default to theme roles: start → `surface`/`text`, end → `primary-subtle`-type role if it exists in `shared/tokens.css`, `tone=primary` → `primary`/`on-primary`, `muted` → muted roles. Exact role names are picked from `shared/tokens.css` at implementation; any new role needed is added there and to every theme, passing `node tools/check-themes.js`.

## Risks / Trade-offs

- [Animating width/height reflows siblings each frame] → bubbles sit in their own rows in a chat list; only the list below moves, which is the expected effect of a message arriving.
- [`getAnimations()` / `clip-path: circle()` support] → both are baseline in current Firefox, Chrome, Safari; without `getAnimations` fall back to the middle dot.
- [Content that loads late (an image) after the reveal measured it] → after the reveal the bubble has no fixed size, so it simply grows normally; the demo notes that images should have dimensions.
- [Rich content with its own focusable elements hidden while typing] → `.content` is `visibility: hidden` while typing, which also removes it from the tab order.
