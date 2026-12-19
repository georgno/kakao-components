# Design

## Context

`<kakao-daylight-switch>` (added in this release) applies one of four themes in auto mode through `KakaoThemeSwitch.setTheme()`. Themes are blocks of `--kakao-color-*` roles in `shared/tokens.css` (light) and `shared/themes.css`; `tools/check-themes.js` holds the list of foreground / background pairs every theme must pass (WCAG AA). Components read only the roles, so painting the roles inline on `<html>` repaints the whole page.

## Goals / Non-Goals

Goals: colours that move with the sun; contrast that holds at every elevation, proven by a test with the real theme values; anchors that stay the page's own themes; a clean hand-over to manual themes.

Non-goals: blending component-specific tokens (`--kakao-card-bg` …), animating each one-minute step, blending outside auto mode.

## Decisions

### Anchors and curve
Anchor elevations (degrees of the sun's centre): night −12 (nautical dusk: dark from there down), twilight −4, golden +2, day +10 (fully light from there up). Between two neighbouring anchors the mix is `smoothstep((h − h0) / (h1 − h0))`: the anchor themes hold for a while around their elevation and the change is fastest between them. Below −12° the night theme, above +10° the day theme, as they are. The discrete phases (−6, −0.833, +6) stay as labels and do not move. At mid latitudes this gives about 40 minutes from day to golden in the evening, about 35 from golden to twilight and about 50 from twilight to night; a minute's step is well under a visible jump.

### Reading the anchors
For each anchor theme (after `phases`), a hidden `<span data-kakao-theme="x">` is appended to `<body>`, its computed `--kakao-color-*` values and `color-scheme` read, and removed again in the same task (no frame sees it). Inline daylight colours on `<html>` are lifted first, so nothing inherited leaks in, and put back. Values are parsed from hex or `rgb()` (the theme switch registers the roles as `<color>` during a fade, which computes to `rgb()`). Media queries in the CSS (`prefers-contrast: more`) apply to the probe, so their values are blended too. If any role of an anchor cannot be read (no themes.css), blending turns itself off and the switch snaps as with `blend="off"`. Anchors are read once on first paint, again when `phases` changes, and when the window's `prefers-contrast` changes.

### Roles and the blend
Roles (21): the ones `check-themes.js` pairs, plus `line` and `field-border`. Colours are mixed in OKLab (perceptually even, no grey mud between hues), output as `#rrggbb`.

### The two sides and contrast
Naive blending crosses mid-grey, where neither dark nor light text passes 4.5:1. So the result is built per side:
1. Surfaces (`page`, `bg`, `raised`, `subtle`, `subtle-strong`, `line`, `field-border`) are mixed continuously between the two neighbouring anchors.
2. The side is light when the mixed `bg` has a relative luminance of 0.18 or more (where black and white text are equally far from it), else dark.
3. The text-bearing surfaces are kept in the side's band: luminance ≥ 0.26 on the light side, ≤ 0.12 on the dark side (raised / lowered in OKLab L, towards white / black). In that band black or white text reaches 6:1, so the anchor text colours mostly hold and muted keeps its own tone, so every target below is reachable.
4. Foregrounds (`text`, `text-soft`, `muted`, `primary`, `success`, `warning`, `focus`, `border`, `field-border`) and the filled controls (`ink`, `ink-hover`, `danger`, `danger-hover`) and their labels (`on-ink`, `on-danger`) come from the anchors of the current side only: mixed between the two neighbouring anchors when both are on that side, else the nearest anchor on that side. So they move continuously except at the one flip at dawn and at dusk, where the text turns from dark to light (as it must).
5. Filled controls are kept in the opposite band (light side: ≤ 0.12, dark side: ≥ 0.26), so their labels can always reach 4.5:1.
6. Each foreground is then solved against all the backgrounds it is paired with: OKLab L moved towards black (light side) or white (dark side, and the labels on filled controls the other way), with chroma fading towards the extreme, by bisection to the smallest move that meets every target (+0.05 margin for rounding). `ink` and `danger` are solved first (against `page` / `bg`), then their labels.
7. Every pair is verified on the rounded hex values; if one still fails, that foreground becomes black or white, which passes by construction.

The pair list is `PAIRS` from `tools/check-themes.js`, which now also exports it (with `parseColor`, `ratio`, `lightTheme`, `namedThemes`) and only runs its check when called directly. The component must stay one inlineable file with no runtime dependency on a tool, so it carries a copy of the pairs (fg, bg, minimum) inside its `@blend` block; the node test asserts the copy equals `check-themes.js`'s list, so they cannot drift.

### Painting
`paint()` is module-level (one painter for all switches): it writes the 21 roles and `color-scheme` inline on `<html>` and `data-bs-theme` = side, skipping the write when the hex map is unchanged. `data-kakao-theme` is the nearest anchor on the current side; when it changes, it is set through `KakaoThemeSwitch.setTheme(anchor, { animate: false, source: "daylight" })` (stored under the theme key, so the next page's first paint is that anchor); the switch's MutationObserver sees the attribute land and paints the blend in the same microtask, before anything renders. When auto turns on by a click, the anchor arrives with the ripple and the blend is painted inside the view transition's update, so the ripple reveals the blended colours.

### Cleaning up
`unpaint()` removes the inline roles and `color-scheme` and resets `data-bs-theme` from the theme's computed scheme. It runs when auto turns off, a theme is picked, `blend` turns off, or the last auto switch disconnects. When the visitor leaves auto by a click, the switch requests the theme with the ripple and unpaints from its MutationObserver when the attribute changes, i.e. inside the view transition's update, so the new snapshot is the clean theme; if the attribute does not change (same anchor), it unpaints at once. A theme set by anyone else while painting is noticed the same way (an attribute value the painter did not ask for) and unpaints before the next frame; the `theme-change` that follows turns auto off.

### Timer
One timer: the earlier of 60 s and the next phase boundary (for `phase-change`), only while visible; visibilitychange and pageshow recompute at once. Steps are written directly, without view transitions or fades, so reduced motion needs nothing more.

### `blend` attribute
Boolean-ish like `auto` (default on; `false` / `off` / `0` / `no` snap). It earns its place for pages that style by theme name, or that want the theme switch's whole-theme look. No enumerated value, so the style checker's VALUES table is unchanged.

### Static API
`KakaoDaylightSwitch.colorsAt(elevation, anchors)`: anchors `{ day, golden, twilight, night }`, each `{ colors: { role: "#hex" }, scheme }`; returns `{ colors, side, anchor, mix }` (`anchor` the nearest anchor phase on that side). Pure, in the `@blend` block, which the node test evaluates without a DOM.

### Demo
A demo-only card "Simulate the day": a `<kakao-slider>` over 24 hours for the first switch's place and today's date; moving it paints the blend for that time (through an internal `_preview(date)` hook kept off the public API) and shows time, elevation and phase. Leaving the card's control (a "Back to now" button) resumes real time.

## Risks / Trade-offs

- Text flips at one moment at dawn and at dusk, with a short plateau in the surfaces around it; unavoidable without breaking contrast.
- Inline colours beat page CSS that sets roles on `:root`; only while auto mode paints.
- A probe read costs one style recalculation per anchor, a few times per page view.
