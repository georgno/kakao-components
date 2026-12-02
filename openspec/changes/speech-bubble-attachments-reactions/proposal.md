# Proposal

## Why

Chat messages carry more than text: photos, files and links, and the reactions people leave on them. Today a page can only put these in the bubble's default slot, where an image sits inside the text padding with a corner that does not follow the bubble's, and reactions have no place at all. The bubble should give both a proper place, with media fitted to its corners by the styleguide's nesting rule.

## What Changes

- **`attachments` slot** on `<kakao-speech-bubble>`: photos (`kakao-image`), a photo pile (`kakao-stack`, see the `stack-direction` change), file rows and link previews, shown above the message text.
  - The attachment area sits a small inset (`--kakao-speech-bubble-attachment-inset`, default 4px) inside the bubble's edge, and its outer corners follow the nesting rule: inner radius = bubble corner − inset (14 − 4 = 10px by default; 0 at the tail corner, which is 4px). When the bubble has no text, the bottom corners follow it too.
  - Several attachments stack with a small gap; their inner corners take a small radius setting.
  - Slotted `kakao-image` and `kakao-stack` pick up the fitted radius through their own radius variables, so they need no attributes for it.
  - Attachments take part in the typing state (hidden) and the reveal (measured and uncovered with the text).
- **`reactions` slot**: a small row (emoji and counts, chips or buttons) that overlaps the bubble's bottom edge at the end away from the tail, on a raised pill with a ring in the surface colour. The bubble reserves space below itself while reactions are present, so the next message never sits under them. It is a group named by `reactions-label` (default "Reactions"). Hidden while typing; it fades in after the reveal.
- Settings for all new values, the construction page, demo cards (a photo, a photo with text, two photos, a file row, a photo pile, reactions on both sides), CATALOG and CHANGELOG (Unreleased, Added; `**Upgrade:** none.`).

Out of scope: a reaction picker, reaction counting or toggling (the page owns the data), a gallery or lightbox, upload progress.

## Capabilities

### New Capabilities

### Modified Capabilities
- `speech-bubble`: adds the `attachments` slot (fitted corners by the nesting rule, part of typing and reveal) and the `reactions` slot (overlapping row, reserved space, named group).

## Impact

`components/speech-bubble/{speech-bubble.js, speech-bubble.frame.html, demo.html, construction.html}`; generated `custom-elements.json`, `tokens.json`, CATALOG list; `CHANGELOG.md`; the styleguide audit row (attachments follow the nesting rule). The photo-pile demo needs the `stack-direction` change; without it the demo shows the pile in the stack's current (vertical) form or leaves that card out. No breaking change.
