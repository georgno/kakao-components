---
name: kakao-ui
description: Build web pages with kakao-components (kakao-* web components, plain JS, no build step). Use when a project vendors the library (a kakao/ folder with VERSION and CATALOG.md) or a page uses <kakao-*> tags, and when building or changing such a page, form, table or dashboard.
license: MIT
metadata:
  author: kakao-components
  version: "1.6"
---

kakao-components: web components for server-rendered pages (PHP, Python, plain HTML). Plain JS, no build step, no framework, light and dark themes. Use it for every UI piece it has; write your own markup only for what CATALOG.md lists nothing for.

Paths below assume the library sits in `kakao/` (relative to the page and to where you run the commands); adjust them if the project put it elsewhere.

## Workflow (follow it in this order)

1. **Pick the components.** Read `kakao/CATALOG.md`: one line per component (what for, what not, what to use instead) and a "which one?" table for look-alikes.
2. **Start from a copy, never from a blank page.** `kakao/templates/page.html` is a starting page; `kakao/recipes/` has complete pages: `report.html` (summary tiles, badges, tabs, accordions), `dashboard.html` (stat tiles, progress, table), `form.html` (validation, error summary), `table.html` (filtered, paged grid-view), `list-detail.html` (list plus aside-sheet). Copy the closest one and change `../shared/` to the path of `kakao/shared/`. If none fits the whole page, start from the template and copy sections from several recipes.
3. **Look up every tag before you write it:** `node kakao/tools/api.js kakao-tabs` prints its attributes with their allowed values, slots, events, methods and an example (about 1k tokens). Use only what it lists. Several at once: `node kakao/tools/api.js tabs toast badge`.
4. **Check:** `node kakao/tools/style-check.js path/to/page.html` must report 0 errors. Fix what it names and run it again.
5. **Look:** `node kakao/tools/visual-check.js path/to/page.html` (or a dev server URL) takes light, dark and 390px phone screenshots and checks console errors, sideways scroll, unnamed controls, focus rings and reduced motion. The phone shots are a touch screen (touch layouts show). A view the page shows only after a click (a units switch, a tab) is checked with `--state name=selector`, repeatable. It needs Playwright and says how to install it. Open the screenshots.

## Page head and shell

```html
<link rel="stylesheet" href="kakao/shared/kakao.css">
<script src="kakao/shared/kakao.js"></script><!-- in <head>, no defer: theme before first paint -->
```

- `kakao.js` loads every `<kakao-*>` tag the page uses (also tags added later), with its dependencies and CSS. Add no other kakao script or link tags.
- `kakao.css` brings tokens, font, themes and the page base (body, h1, links). Its rules have no specificity, so your own CSS always wins.
- Before calling a component's methods from a script: `kakaoLoader.ready.then(() => …)`, or `kakaoLoader.load('kakao-toast').then(() => …)`.
- Drawn before any script: paste a shadow component's `kakao/components/<name>/<name>.frame.html` inside its element (the component adopts it). Worth it for what shows on first screen.
- Pages that link to each other: `<script src="kakao/shared/kakao.js" data-first-screen>`. On a repeat visit in the same tab the loader loads the page's first-screen components early and, where the browser supports render-blocking (Chromium, Safari), keeps the previous page up until they are ready, for at most 2 s. First visits and other browsers load as before. Nothing else to change.

Shell of every page:

```html
<body>
<kakao-header-bar>
  <strong>App name</strong>
  <a slot="nav" href="/" aria-current="page">Overview</a>
  <kakao-theme-switch slot="end"></kakao-theme-switch>
</kakao-header-bar>
<main>
  <kakao-page>
    <kakao-flow gap="lg">
      <h1>Title</h1>
      <section>
        <kakao-flow>
          <kakao-section-header heading="Section" count="3"></kakao-section-header>
          …
        </kakao-flow>
      </section>
    </kakao-flow>
  </kakao-page>
</main>
</body>
```

Things the library has no component for, and what to use:
- **Stat tiles** (a label and a big number): `<kakao-grid min="sm">` of `<kakao-card>`, each with `<h3 slot="header">Label</h3><p class="stat">12</p>` and the `.stat` rule from `recipes/dashboard.html` in the page's `<style>`.
- **Forms:** wrap fields in `<kakao-form>` (vertical spacing, trailing `<footer>` actions row with `data-end`, built-in live `<kakao-error-summary>`, `form-submit`, `setErrors()`), or put `form` on `<kakao-card form>`.

Space comes from `kakao-flow` (vertical gaps) and `kakao-grid` (columns that wrap), colours from the `--kakao-color-*` tokens, spacing from `--kakao-space-*`.

## Rules

- **Never invent attributes or values.** If `api.js` doesn't list it, it doesn't exist.
- `tone` values differ per component (an alert has `info`, a spinner or speech bubble `none` and `muted`): take them from `api.js`. Write `danger`, never `error`. `size`: sm · md · lg.
- JSON configuration goes in `list-data`, never `data`. Escape it in HTML attributes: PHP `htmlspecialchars(json_encode($d), ENT_QUOTES)`, Python `html.escape(json.dumps(d))`, JS `el.setAttribute('list-data', JSON.stringify(d))`.
- `label` is the accessible name; an icon-only control always gets one.
- Fields are form-associated (`name`, `value`) and go back to their first value on `form.reset()`.
- Every action is a `<kakao-button>` (variant primary · secondary · ghost · success · danger); links in text stay `<a>`.
- No hard-coded colours, no margins between blocks (use kakao-flow), no CSS for things a component already draws.
- Text in sentence case, never uppercase. No thick coloured stripe on one side of a box; use a tint, a full thin border or weight.
- Events have no `kakao-` prefix (`tab-change`, `sheet-open`), except the button's: `kakao-button-action`. `api.js` lists each tag's events. Overlays (dialog, aside-sheet, popover, …) use `open()` / `close()`; a change event's detail has the earlier value as `previous`.
- A bar's size matches its buttons: `<kakao-action-bar size="sm">` holds `size="sm"` buttons.

## When the library has nothing for it

1. Check CATALOG.md's "which one?" table and `api.js` again first: an existing tag often covers it.
2. Build it in the page (never under `kakao/`), with the tokens, kakao-flow and kakao-grid.
3. Add an entry to `kakao-requests.md` in the project root: what it is for, why no existing tag fits, and the markup and CSS you wrote.
4. Name it in your final message. If `gh` works and the user agrees, look for an open request first (`gh issue list --repo georgno/kakao-components --label component-request --search "<name>"`) and comment there; otherwise file one: `gh issue create --repo georgno/kakao-components --label component-request --title "Component request: <name>" --body-file kakao-requests.md` (only that entry in the body). Never file without the user's yes.

## Without the loader

Only if the project loads single files: load each light-DOM component's CSS (CATALOG.md marks it "light DOM": `components/<name>/<name>.css`) and the components it needs first ("after …"), and `shared/component-api.js` before any component script. `style-check` reports what is missing or in the wrong order.

## Vendor and pin (setting the library up, or upgrading it)

In a checkout of kakao-components, on a release tag:

```sh
git checkout vX.Y.Z
node tools/vendor.js ../myproject/web/kakao            # everything
node tools/vendor.js ../myproject/web/kakao toast tabs  # only these and what they need
```

`kakao/VERSION` holds the tag; vendored from a commit that is not a tag, it holds `git describe` instead (`v0.11.0-3-g1a2b3c4`: 3 commits past v0.11.0), or a bare commit hash when no tag is reachable. Vendor again from a tag before you ship. Copy `kakao/skills/kakao-ui/` to `.claude/skills/` (or `.pi/skills/`) so the skill matches the code. To upgrade, vendor a newer tag into the same folder and read that version's `**Upgrade:**` lines in the library's CHANGELOG.md. Never edit files under `kakao/`.

## Known gotchas

- `kakao-alert` with `tone="info"` or `"success"` hides itself after 8 s; a lasting note needs `duration="0"`.
- `kakao-animated-number` is monospace by default (an odometer): in a heading or next to text, set `--kakao-animated-number-font-family: var(--kakao-font-family)`.
- `kakao-number-input` sends `change` once a stepper press ends (like a native field); update live from `input`.
- `kakao-speech-bubble`: put the bubbles in an element with `role="log"` (it announces new messages; the bubble does not). For a reply that is still being written, add the bubble with `typing`; when the message arrives, fill it and remove `typing` (or `await bubble.reveal()`) in the same task, in either order. Give every `kakao-image` in `slot="attachments"` a size (`width` and `ratio`) so the bubble grows to the right size; its corners are set by the bubble, never give it `radius`. Scroll the log on `bubble-reveal`, not before.
- A pile of photos is `<kakao-stack direction="end">` of `kakao-image`; inside a speech bubble's `slot="attachments"` it fans out to the bubble's width by itself.
- `kakao-breakdown-bar`: proportional multi-part slices in one bar (`list-data` or `.items`); add `interactive` for clickable selection (`selected`, cancelable `segment-select`) and `max` when showing remaining capacity on the track.
- `kakao-floating-window`: non-modal draggable utility panel (`open`, `close()`, `toggle()`); use `persist="key"` to remember `{ x, y }` (and `{ width, height }` with `resizable`) in `localStorage`, `minimizable` for title-bar collapse, and `placement` for the first-open corner.
- `kakao-segmented-control`: compact 2–5 option picker (single with sliding pill, or `multiple` toggles); use `list-data` JSON or direct `<button value="…">` children with inline `<svg>` icons and `data-tone`.
- `kakao-toast`: automatically nudges beside an open `<kakao-aside-menu>` or side `<kakao-aside-sheet>` on its edge, keeps a `2rem` hover cushion while fanned out, and shows a built-in **Clear all** ghost button for 2+ toasts (`KakaoToast.clear()`).
- `kakao-header-bar`: `title-position` (`start` default · `center` · `end`) places the default slot beside `slot="start"`; `nav-position` (`center` default · `start` · `end`) moves `slot="nav"`.
- `kakao/tools/` holds the checkers (`api.js`, `style-check.js`, `visual-check.js`): run them from the project, as `node kakao/tools/…`. visual-check needs Playwright, which is not vendored.

## Before you finish

1. `node kakao/tools/style-check.js <your pages>`: 0 errors.
2. Light and dark theme, and 390px width without sideways scroll (`visual-check.js` does all three).
3. Keyboard only: every control reachable, focus visible, dialogs and sheets trap and return focus.
4. Reduced motion: nothing important slides or rolls.
5. No console errors.
6. Anything you built because the library has no component for it is in `kakao-requests.md` and named in your reply.
