## ADDED Requirements

### Requirement: One compact row
The component SHALL render one row: a play/pause button, the elapsed time, a seek bar and the total time, in that order (mirrored in right-to-left text). The seek bar SHALL take the remaining width. The host SHALL be a block with `min-width: 0` and SHALL never need more width than its container gives it: as the container narrows the seek bar shrinks first, and when the row is too narrow for the button, both times and the shortest seek bar (`--kakao-audio-player-seek-min-width`) the total time SHALL be hidden. Times SHALL use tabular figures so the row does not jitter while playing.

#### Scenario: Phone width
- **WHEN** a player is placed in a table cell on a 390px wide screen
- **THEN** the page does not scroll sideways and the player fits its cell

#### Scenario: Very narrow
- **WHEN** the player is 150px wide
- **THEN** it shows the button, the elapsed time and the seek bar, but not the total time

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
On touch screens (`pointer: coarse`) the button SHALL be the touch size (44px by default) and the seek thumb larger. Every control SHALL show the library's focus ring. Nothing SHALL animate under `prefers-reduced-motion: reduce`. The component SHALL honour `hidden`.

#### Scenario: Phone
- **WHEN** the player is shown on a touch screen
- **THEN** the play button is at least 44px high

### Requirement: Theming
All colours, sizes and the font SHALL come from the settings block (`--kakao-audio-player-*`), each colour defaulting to a theme role, editable on `construction.html`. The component SHALL ship a first frame (`audio-player.frame.html`) that a server can paste as a declarative shadow root.

#### Scenario: Dark theme
- **WHEN** the page switches to the dark theme
- **THEN** the player's button, bar and times use the dark theme's colours
