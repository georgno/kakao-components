# audio-player Specification

## Purpose
`<kakao-audio-player>` is a compact, themed audio player that shrinks with its container and folds into a small widget when tiny; wide players show chapters, markers and a heatmap, and players chain into a playlist.

## Requirements
### Requirement: One compact row
The component SHALL render one row: a play/pause button, the elapsed time, a seek bar and the total time, in that order (mirrored in right-to-left text). The seek bar SHALL take the remaining width. The host SHALL be a block with `min-width: 0` and SHALL never need more width than its container gives it: as the container narrows the seek bar shrinks first, and when the row is too narrow for the button, both times and the shortest seek bar (`--kakao-audio-player-seek-min-width`) the total time SHALL be hidden. Times SHALL use tabular figures so the row does not jitter while playing.

#### Scenario: Phone width
- **WHEN** a player is placed in a table cell on a 390px wide screen
- **THEN** the page does not scroll sideways and the player fits its cell

#### Scenario: Very narrow
- **WHEN** the player is 160px wide
- **THEN** it shows the button, the elapsed time and the seek bar, but not the total time

### Requirement: Compact widget
With `layout="auto"` (default), when the player is narrower than the button, one time, the shortest seek bar and their gaps, it SHALL become a compact widget: the play button inside a progress ring, followed by the elapsed time (and, narrower still, the button and ring alone). The seek bar SHALL then be hidden; the play button SHALL be described by the position ("0:42 of 3:10") and SHALL seek with the seek bar's keys. `layout="compact"` SHALL show the widget at any width; `layout="full"` SHALL never show it.

#### Scenario: Tiny cell
- **WHEN** the player is 110px wide
- **THEN** it shows the play button in a ring that fills as the clip plays, and the elapsed time, without sideways scroll

### Requirement: Chapters, markers and heatmap
`chapters` SHALL accept a JSON array of `{ start, title }` (start in seconds or "m:ss", `startTime` read too), a Podcasting 2.0 chapters object, or the URL of such JSON or of a WebVTT file; a `<track kind="chapters" src>` child SHALL work when the attribute is absent. The bar SHALL show a gap at each chapter start; on players at least `--kakao-audio-player-rich-min-width` wide the current chapter's title SHALL show under the row; `aria-valuetext` SHALL add the chapter title. Page Up / Page Down on the bar SHALL move to the next / previous chapter. `audio-chapter` SHALL fire when the position enters another chapter. `markers` (`{ time, label }`) SHALL draw dots on the bar. `heatmap` (an array of numbers spread evenly over the clip, or an audiowaveform `{ data, channels }` object, or a URL) SHALL draw a filled area above the bar on wide players, the played part tinted. A mouse over the bar SHALL show a preview of the time with the chapter title or a nearby marker's label. The compact widget SHALL show none of them.

#### Scenario: Podcast chapters
- **WHEN** `chapters` names a Podcasting 2.0 chapters JSON file with four chapters
- **THEN** the bar is split in four and Page Up from the first chapter moves to the second chapter's start

### Requirement: Playlist
Players with the same `playlist` value SHALL form a playlist in document order; `next` SHALL name the id of the player that follows instead. When a player ends (without `loop`) it SHALL fire a cancelable `audio-ended` with `{ next }` and, unless cancelled, start the next player from the start. `playNext()` and `playPrevious()` SHALL pause this player and start its neighbour.

#### Scenario: Album
- **WHEN** three players share `playlist="album"` and the first one ends
- **THEN** the second one starts playing

### Requirement: Source and loading
`src` SHALL name the audio file. `preload` SHALL be `none` (default), `metadata` or `auto`, passed to the internal audio element. Until the duration is known the total time SHALL show "-:--". Changing `src` SHALL stop playback and reset the position to 0.

#### Scenario: Nothing loaded up front
- **WHEN** a page shows twenty players with the default `preload`
- **THEN** no audio file is downloaded until one of them is played

### Requirement: Play and pause
The button SHALL toggle playback; its accessible name SHALL be "Play" or "Pause" followed by the `label` when one is given, and its glyph SHALL be an inline SVG in the current text colour. `loop` SHALL restart the clip at its end. When playback ends without `loop` the position SHALL return to 0 and `audio-ended` SHALL fire. `play()`, `pause()` and `toggle()` SHALL do the same from script; `paused`, `currentTime` and `duration` SHALL be readable. `audio-play` and `audio-pause` SHALL fire on every change.

#### Scenario: Named control
- **WHEN** `<kakao-audio-player src="a.mp3" label="Morse, album 250">` is shown
- **THEN** a screen reader finds a button "Play Morse, album 250"

### Requirement: One at a time
When a player starts playing, every other `kakao-audio-player` in the document that is playing SHALL pause.

#### Scenario: Second clip
- **WHEN** clip A is playing and the user starts clip B
- **THEN** A pauses and B plays

### Requirement: Seeking
The seek bar SHALL be a native range input labelled "Position" (plus the `label`), with `aria-valuetext` like "0:42 of 3:10". Arrow keys SHALL move 5 seconds, Page Up/Down 10 % and Home/End to the start and end. Dragging or clicking SHALL move the position; `seek(seconds)` SHALL do the same from script. Each committed seek SHALL fire `audio-seek` with `{ time, previous }`.

#### Scenario: Keyboard
- **WHEN** the seek bar has focus at 0:10 and the user presses the right arrow
- **THEN** playback continues from 0:15 and a screen reader hears "0:15 of …"

### Requirement: Error and disabled state
When the file cannot be loaded or played the component SHALL disable the seek bar, show an error glyph in the button, set `data-state="error"` on the host, announce "Can't play" (plus the `label`) through a polite live region and fire `audio-error`. `disabled` SHALL disable the button and the seek bar and dim the player.

#### Scenario: Missing file
- **WHEN** `src` points to a file that does not exist and the user presses play
- **THEN** the button shows the error glyph and a screen reader hears "Can't play"

### Requirement: Touch, focus and motion
On touch screens (`pointer: coarse`) the button SHALL be the touch size (44px by default) and the seek thumb larger. Every control SHALL show the library's focus ring. While playing, the bar, thumb, heatmap tint and compact ring SHALL advance every frame, never backwards; the play and pause glyphs SHALL morph into each other where the browser can transition `d`; every play and pause (click or script) SHALL pulse the icon (scale down, bounce back); the button SHALL squash while pressed and bounce back on release like kakao-button; the compact ring's played arc SHALL end in a round cap. Under `prefers-reduced-motion: reduce` the morph, pulse and squash SHALL not animate; the progress SHALL still advance every frame (it is information, and stepping reads as stuck). The ring's dash SHALL be set by the script, not by `calc()` in the stroke. The component SHALL honour `hidden`.

#### Scenario: Phone
- **WHEN** the player is shown on a touch screen
- **THEN** the play button is at least 44px high

### Requirement: Theming
All colours, sizes and the font SHALL come from the settings block (`--kakao-audio-player-*`), each colour defaulting to a theme role, editable on `construction.html`. The component SHALL ship a first frame (`audio-player.frame.html`) that a server can paste as a declarative shadow root.

#### Scenario: Dark theme
- **WHEN** the page switches to the dark theme
- **THEN** the player's button, bar and times use the dark theme's colours
