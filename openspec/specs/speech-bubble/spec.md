# speech-bubble Specification

## Purpose

`<kakao-speech-bubble>` shows one chat message as a bubble, and while the message is still being written, a typing indicator that turns into the message when it arrives.

## Requirements

### Requirement: Message bubble
The component SHALL show its default slot's content in a rounded bubble whose width follows the content up to `--kakao-speech-bubble-max-width`, wrapping long text. A `meta` slot, when filled, SHALL show below the content in smaller, muted text. The bubble SHALL never take focus itself; focusable content inside it stays focusable.

#### Scenario: Short and long messages
- **WHEN** one bubble holds "Ok" and another holds three sentences
- **THEN** the first is just wide enough for "Ok" and the second stops at the maximum width and wraps

#### Scenario: Meta line
- **WHEN** a bubble has `<span slot="meta">10:42</span>`
- **THEN** "10:42" shows under the message in smaller muted text

### Requirement: Side and tail
`side` SHALL be `start` (default, incoming) or `end` (outgoing). The bubble SHALL align to that side of its container and draw a tail at its first line on that side. `no-tail` SHALL remove the tail (and its corner) for follow-up messages in a run. Start and end SHALL follow the writing direction.

#### Scenario: Outgoing message
- **WHEN** a bubble has `side="end"` in a left-to-right page
- **THEN** it sits at the right of its container with the tail on its right side

#### Scenario: Right-to-left
- **WHEN** a `side="start"` bubble is inside `dir="rtl"`
- **THEN** it sits at the right with the tail on its right side

#### Scenario: Run of messages
- **WHEN** three bubbles from the same sender follow each other and the last two have `no-tail`
- **THEN** only the first shows a tail

### Requirement: Tones
`tone` SHALL be none (default: the surface colour for `start`, a theme role for `end`), `primary` or `muted`. Every tone SHALL take its background and text colours from theme roles, keep AA text contrast in every theme, and colour the tail and the typing dots to match.

#### Scenario: Primary bubble in dark theme
- **WHEN** a `tone="primary"` bubble is shown and the theme switches to dark
- **THEN** its background and text take the dark theme's primary role colours and its text stays readable

### Requirement: Typing indicator
With the `typing` attribute the bubble SHALL show three dots in a small pill sized to fit them (with its tail), instead of its content. The dots SHALL jump one after the other, left to right in the writing direction, in an endless loop with a short rest after the third. The slotted content SHALL stay in the page but be invisible and take no space.

#### Scenario: Waiting for a reply
- **WHEN** a bubble is added with `typing` and some message text in it
- **THEN** a small pill with three dots shows, the dots jump in turn, and the message text is not visible

#### Scenario: Typing with no content yet
- **WHEN** a bubble has `typing` and an empty default slot
- **THEN** it shows the same dot pill

### Requirement: Reveal
When `typing` is removed, or `reveal()` is called, the bubble SHALL grow from the pill's size to the size of its content, while a circular mask centred on the dot active at that moment SHALL grow until the whole content is uncovered; all three dots SHALL fade out and no dot SHALL grow. The motion SHALL take `--kakao-speech-bubble-reveal-duration` and the content shown SHALL be the slot's content at that moment.

#### Scenario: Message arrives
- **WHEN** the second dot is mid-jump and script removes `typing` from a bubble holding "See you at eight"
- **THEN** the bubble widens and grows to fit the text, a circle opening from where the second dot was uncovers the text, and all three dots fade away

#### Scenario: Content set on arrival
- **WHEN** script replaces the bubble's content and removes `typing` in the same task
- **THEN** the bubble grows to the new content's size and reveals the new content

#### Scenario: Reveal while not typing
- **WHEN** `reveal()` is called on a bubble without `typing`
- **THEN** nothing moves and no event fires

### Requirement: Back to typing
Setting `typing` on a shown or revealing bubble SHALL stop any reveal and show the dot pill at once, without a reverse animation.

#### Scenario: Interrupted reveal
- **WHEN** `typing` is set again halfway through a reveal
- **THEN** the bubble is a dot pill again immediately and no `bubble-reveal` fires for the stopped reveal

### Requirement: Arriving without typing
A bubble added to the page without `typing` SHALL show its content at once, without a reveal.

#### Scenario: History loaded
- **WHEN** twenty past messages are rendered without `typing`
- **THEN** they show as finished bubbles and nothing animates

### Requirement: Events
After a reveal finishes the component SHALL dispatch `bubble-reveal` (bubbles, composed), and SHALL emit the trigger `bubble-reveal` through the component API, so a chat list can scroll or announce after the motion. `reveal()` SHALL return a promise that resolves when the reveal finishes or is stopped.

#### Scenario: Scroll after reveal
- **WHEN** a page listens for `bubble-reveal` on its message list and a bubble finishes revealing
- **THEN** the listener runs once, after the bubble has reached its final size

### Requirement: Reduced motion
With `prefers-reduced-motion: reduce` the dots SHALL not jump; their opacity SHALL pulse in turn. The reveal SHALL be a short cross-fade from the pill to the finished bubble with no growth and no expanding mask; `bubble-reveal` still fires.

#### Scenario: Reduced motion reveal
- **WHEN** the reader prefers reduced motion and `typing` is removed
- **THEN** the dots fade out and the finished bubble fades in at its final size

### Requirement: Accessibility
While typing, the bubble SHALL expose a text label (`typing-label`, default "Typing") to assistive technology and hide its slotted content from it; the dots SHALL be hidden from it. After the reveal the content SHALL be exposed as ordinary content and the label removed. The bubble SHALL not be a live region itself.

#### Scenario: Screen reader in a chat log
- **WHEN** a bubble inside a `role="log"` list changes from typing to revealed
- **THEN** the screen reader has read "Typing" for it and then reads the message text, not the dots

### Requirement: Hidden and first frame
The component SHALL honour `hidden` (`:host([hidden])` takes no space) and SHALL define `static firstFrame()` from its template, drawing the finished bubble (or the dot pill when `typing` is written) before its script runs.

#### Scenario: Hidden bubble
- **WHEN** a bubble has `hidden`
- **THEN** it shows nothing and takes no space

### Requirement: Theming hooks
All visual values (colours per side and tone, radius, padding, tail size, max width, dot size and gap, jump height, loop and reveal durations) SHALL be `--kakao-speech-bubble-*` custom properties in the component's settings block, colours defaulting to theme roles (`var(--kakao-color-<role>, literal)`), editable on `components/speech-bubble/construction.html`. No text SHALL be styled in capitals.

#### Scenario: Construction page
- **WHEN** the dot size is changed on the construction page and saved
- **THEN** the settings block in `speech-bubble.js` holds the new value and the preview's typing pill fits the bigger dots
