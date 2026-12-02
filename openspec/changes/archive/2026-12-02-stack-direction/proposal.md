# Proposal

## Why

A chat message with several photos often shows them as a small pile: one photo in front, the others peeking out beside it, fanning out when pointed at. `<kakao-stack>` already has that behaviour, but it only piles vertically (its direction follows from `position`), and its cards are sized as wide notices. To be that photo pile, inside a speech bubble's attachments slot or anywhere else, it needs a direction setting and to work with small image cards.

## What Changes

- New `direction` attribute on `<kakao-stack>`: `down` · `up` · `start` · `end`. Without it the direction stays what `position` gives today (inline and top corners `down`, bottom corners `up`), so existing stacks are unchanged.
  - `start` / `end`: the cards peek out sideways (towards the inline start or end, following the writing direction), tilted back around the vertical axis. The pile is as wide as the front card plus the peeks, and as tall as the front card.
  - Expanded sideways, the cards spread into a row with the gap; when the row would be wider than the stack's container, the cards overlap just enough to fit, so the fanned pile never overflows a bubble or a phone screen.
  - `down` / `up` on an inline stack: piling upwards in the page flow becomes possible.
- Image cards: a slotted `kakao-image` takes the stack's card radius (`--kakao-stack-radius`) for its frame, so a photo pile has the same corners on every photo; with the speech bubble's fitted radius exported to the stack, the pile's corners match the bubble.
- Docs: header, demo cards (a photo pile sideways, an upward inline pile), construction preview, style-checker values (`direction`), CATALOG note, CHANGELOG (Unreleased, Added; `**Upgrade:** none.`).

## Capabilities

### New Capabilities

### Modified Capabilities
- `stack`: the peek direction becomes a setting (`direction`) with sideways piles and a sideways fan-out that fits its container; slotted images take the card radius.

## Impact

`components/stack/{stack.js, stack.frame.html (if any), demo.html, construction.html}`; `tools/style-check/helpers.js` (`VALUES`); generated `custom-elements.json`, CATALOG list; `CHANGELOG.md`. The toast extends the stack and keeps its current behaviour (it never sets `direction`); it is checked for regressions. No breaking change.
