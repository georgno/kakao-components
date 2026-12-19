# Proposal

## Why

Pages that use the library play short audio clips (a project's findings page lists sound samples in a table), but the library has no player, so they fall back to the browser's `<audio controls>`. That control looks different in every browser, ignores the theme, can't be styled and has a fixed minimum width of about 300px: in a table cell or on a 390px phone it pushes the page sideways. A shared `<kakao-audio-player>` gives one themed, accessible, compact player that shrinks with its container.

## What Changes

- New shadow DOM component **`<kakao-audio-player>`** (`components/audio-player/`): a compact player for one audio file.
  - One row: play/pause button, elapsed time, seek bar, total time. The seek bar takes the remaining width and shrinks to nothing before anything else does; when the row gets too short for everything, the total time is hidden. The player never needs more width than its container gives it (`min-width: 0`).
  - `src` (the file), `label` (accessible name, e.g. the clip's title), `preload`: `none` (default) · `metadata` · `auto`, `loop`, `disabled`.
  - The seek bar is a native range input: keyboard (arrows ±5 s, Page Up/Down ±10 %, Home/End), screen readers hear "0:42 of 3:10".
  - Starting one player pauses any other `kakao-audio-player` on the page that is playing.
  - Loading and error state: while the file can't be played the button shows that, the seek bar is disabled and an error is announced.
  - Touch screens: the button grows to the touch size (44px), the seek bar's thumb gets bigger.
  - Methods `play()`, `pause()`, `toggle()`, `seek(seconds)`; properties `currentTime`, `duration`, `paused`; events `audio-play`, `audio-pause`, `audio-ended`, `audio-seek` `{ time, previous }`, `audio-error`.
  - Tiny widths: below the button + one time + the shortest seek bar the player folds into a compact widget (the button in a progress ring, plus the time; arrow keys on the button seek); `layout`: `auto` (default) · `full` · `compact`.
  - Wide players: `chapters` (JSON `{ start, title }`, Podcasting 2.0 chapters, WebVTT, by URL or a `<track kind="chapters">`) split the bar, show a caption and are read out; `markers` `{ time, label }` are dots; `heatmap` (numbers spread over the clip, or audiowaveform peaks) is a soft area above the bar. A hover preview shows the time, chapter or marker under the pointer. Page Up/Down jumps chapters; `nextChapter()`, `previousChapter()`, `currentChapter`, `audio-chapter`.
  - Players start one another: same `playlist` name (page order) or `next="id"`; `audio-ended` `{ next }` is cancelable; `playNext()`, `playPrevious()`, `nextPlayer`, `previousPlayer`.
- Settings block, `construction.html`, `demo.html`, first frame, and the usual registrations: components list, styleguide component audit, CATALOG (generated line), style-checker values for `preload`, CHANGELOG (Unreleased, Added; `**Upgrade:** none.`).

Out of scope: a volume slider (devices have their own volume; a mute button may come later), playback speed, video, a built-in playlist list view (the page lays players out; they chain by attribute).

## Capabilities

### New Capabilities
- `audio-player`: the `<kakao-audio-player>` component: compact themed player, narrow-container behaviour, keyboard and screen reader support, one-at-a-time playback, error state and theming hooks.

### Modified Capabilities

## Impact

New `components/audio-player/{audio-player.js, audio-player.frame.html, demo.html, construction.html}` and a short sample clip for the demo. Generated files regenerate (`custom-elements.json`, `tokens.json`, `shared/kakao.js` dependency map, `CATALOG.md` list, index component count). Hand edits: `components.html`, `styleguide.html` audit, `tools/style-check/helpers.js` (`VALUES`), `CHANGELOG.md`. No change to existing components; no new dependencies.
