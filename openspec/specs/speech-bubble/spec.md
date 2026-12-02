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

### Requirement: Attachments slot
The `attachments` slot SHALL show its children above the message text, inside the bubble, in slot order with `--kakao-speech-bubble-attachment-gap` between them. With text in the default slot, the text SHALL follow below the attachments with the bubble's usual padding; with no text, the bubble SHALL hold only the attachments.

#### Scenario: Photo with a caption
- **WHEN** a bubble has a `kakao-image` in `slot="attachments"` and the text "Look at this view"
- **THEN** the photo shows at the top of the bubble and the text below it

#### Scenario: Photo only
- **WHEN** a bubble has only a `kakao-image` in `slot="attachments"`
- **THEN** the bubble is the photo with a narrow frame of the bubble colour around it and no empty text line

### Requirement: Attachments fitted to the corners
The attachment area SHALL sit `--kakao-speech-bubble-attachment-inset` inside the bubble's edge, and each of its outer corners SHALL have the radius of the bubble corner it faces minus that inset, never below 0 (the styleguide's nesting rule): the top corners always, the bottom corners when the bubble has no text. Corners between attachments and towards the text SHALL take `--kakao-speech-bubble-attachment-inner-radius`. Content SHALL be clipped to that shape.

#### Scenario: Default corners
- **WHEN** a start-side bubble with the default settings (radius 14px, tail corner 4px, inset 4px) shows a photo above text
- **THEN** the photo's top corners are 0px at the tail and 10px at the other side, and its bottom corners take the inner radius

#### Scenario: Corners follow a changed setting
- **WHEN** `--kakao-speech-bubble-radius` is set to 20px
- **THEN** the photo's outer corners away from the tail become 16px without any change to the photo's markup

#### Scenario: End side
- **WHEN** the same photo is in a `side="end"` bubble
- **THEN** the 0px corner is at the top end, where that bubble's tail is

### Requirement: Fitted radius for library media
Slotted `kakao-image` and `kakao-stack` elements in the attachments slot SHALL receive the fitted radius through their radius custom properties, so their own frames, skeletons and error states follow the same corners without attributes on them.

#### Scenario: Image still loading
- **WHEN** a slotted `kakao-image` with a `ratio` is still loading
- **THEN** its skeleton already has the fitted corners

### Requirement: Attachments in typing and reveal
While `typing`, attachments SHALL be hidden like the text and hidden from assistive technology. The reveal SHALL measure the bubble with its attachments and uncover them under the same mask as the text.

#### Scenario: Photo arrives
- **WHEN** a typing bubble gets a photo in the attachments slot and `typing` is removed
- **THEN** the bubble grows to the photo's reserved size plus the text, and the circle uncovers photo and text together

### Requirement: Focus inside attachments
A focusable attachment (a link preview, a file row that is a link or button) SHALL keep a fully visible focus indicator despite the clipped corners.

#### Scenario: Tabbing to a file row
- **WHEN** a keyboard user tabs to a link in the attachments slot
- **THEN** its focus ring is visible on all sides

### Requirement: Reactions slot
The `reactions` slot SHALL show its children in a row on a small raised pill that overlaps the bubble's bottom edge by half its height, at the bubble's end away from the tail (inline-end for `start`, inline-start for `end`), with a ring in `--kakao-speech-bubble-reactions-ring-color` (the surface colour) so it reads as lying on top. While the slot has content, the component SHALL reserve the overlapping part below the bubble so following content never sits under it.

#### Scenario: Reactions on an incoming message
- **WHEN** a start-side bubble has `<span slot="reactions">👍 2 ❤️ 1</span>`
- **THEN** a small pill sits on its bottom edge at the end, and the next message starts below the pill

#### Scenario: Reactions removed
- **WHEN** the reactions element is removed from the slot
- **THEN** the pill and the reserved space go away

### Requirement: Reactions accessibility
The reactions pill SHALL be a group named by `reactions-label` (default "Reactions"), read after the message. Interactive reactions (buttons) SHALL stay reachable by keyboard in their slot order.

#### Scenario: Screen reader
- **WHEN** a screen reader reads a bubble with reactions
- **THEN** it reads the message, then a group "Reactions" with its content

### Requirement: Reactions in typing and reveal
While `typing`, the reactions pill SHALL be hidden. After a reveal it SHALL fade in once the bubble has its final size (at once under reduced motion); a bubble shown without typing SHALL show it at once.

#### Scenario: Reaction on a revealed message
- **WHEN** a bubble with reactions finishes its reveal
- **THEN** the pill fades in on the bubble's final edge and does not move with the growth
