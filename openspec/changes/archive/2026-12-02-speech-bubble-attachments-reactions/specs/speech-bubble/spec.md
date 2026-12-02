# Spec Delta

## ADDED Requirements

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
