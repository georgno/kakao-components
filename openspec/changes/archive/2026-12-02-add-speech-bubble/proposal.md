# Proposal

## Why

Projects that use the library build chat screens (the consuming app's `/chat`), but the library has no message bubble, so each screen draws its own box, tail and "is typing" dots. A shared `<kakao-speech-bubble>` gives them one themed, accessible bubble, and its typing indicator can turn into the message in one continuous motion instead of swapping one box for another.

## What Changes

- New shadow DOM component **`<kakao-speech-bubble>`** (`components/speech-bubble/`): a chat message bubble.
  - Content in the default slot (text, links, an image, a small list); optional `meta` slot under it (time, "Read").
  - `side`: `start` (default, incoming, tail on the start side) · `end` (outgoing, tail on the end side, own colours).
  - `tail` placement on the first line; `no-tail` for follow-up messages in a run.
  - `tone`: none (default) · `primary` (the usual outgoing look) · `muted`.
- **Typing indicator** (`typing` attribute): the bubble shrinks to a small pill fitting three dots, which jump one after the other in a loop.
- **Reveal**: when `typing` is removed (or `reveal()` is called) the message arrives. The bubble grows from the dots' size to the size of its content, and the dot that is active at that moment expands as a circular mask, centred on itself, that uncovers the content; the other two dots fade out. `bubble-reveal` fires when the motion ends.
- **Reduced motion**: the dots pulse their opacity in turn instead of jumping; the reveal is a short cross-fade with no growth.
- Accessibility: while typing the bubble exposes a "Typing" label (`typing-label`) and hides the not-yet-arrived content from assistive technology; after the reveal the content is ordinary content of the page. The chat list around it (a `role="log"`) does the announcing.
- Settings block, `construction.html`, `demo.html`, first frame, and the usual registrations: components list, styleguide component audit, CATALOG (with a "which one?" row against tooltip, popover and card), style-checker values for `side` and `tone`, CHANGELOG (Unreleased, Added; `**Upgrade:** none.`).

Out of scope: a message list / thread component, grouping and timestamps logic, read receipts, avatars inside the bubble (place a `kakao-avatar` next to it).

## Capabilities

### New Capabilities
- `speech-bubble`: the `<kakao-speech-bubble>` component: message bubble with sides, tail and tones, its typing indicator, the dot-mask reveal, reduced motion, accessibility and theming hooks.

### Modified Capabilities

## Impact

New `components/speech-bubble/{speech-bubble.js, speech-bubble.frame.html, demo.html, construction.html}`. Generated files regenerate (`custom-elements.json`, `tokens.json`, `shared/kakao.js` dependency map, `CATALOG.md` list, Font Awesome subset if the demo uses icons, index component count). Hand edits: `components.html`, `styleguide.html` audit, `kitchen-sink.html` if it fits, `CATALOG.md` "which one?" table, `tools/style-check/helpers.js` (`VALUES`), `CHANGELOG.md`. No change to existing components; no new dependencies.
