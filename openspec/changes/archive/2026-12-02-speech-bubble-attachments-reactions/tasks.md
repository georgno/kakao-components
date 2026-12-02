# Tasks

## 1. Attachments

- [x] 1.1 Restructure `.content` into `.attachments` (named slot) + `.text`, with slotchange flags `data-has-attachments` / `data-has-text`; verify existing demo bubbles look unchanged (visual check screenshots before/after) and `node tools/export-first-frames.js --check` after regenerating
- [x] 1.2 Inset and corner rules (negative margins, nesting-rule radii per side, direction and text/no-text, `overflow: clip`, exported `--kakao-image-radius` / `--kakao-stack-radius`); verify in the browser at 1x and 2x that a photo's corners are concentric with the bubble (0 at the tail, 10px elsewhere by default, 16px with a 20px bubble radius), both sides, LTR and RTL
- [x] 1.3 Several attachments (gap, inner radius) and focus rings inset; verify with a two-photo bubble and by tabbing to a link attachment (`node tools/visual-check.js` focus check)
- [x] 1.4 Typing and reveal with attachments; verify a photo bubble reveals at its final size with the mask over photo and text, and a still-loading image keeps its fitted skeleton

## 2. Reactions

- [x] 2.1 `.reactions` pill in `.wrap` (position by side and direction, ring, group with `reactions-label`), reserved space measured with a ResizeObserver; verify the next message never overlaps it, also when the reactions text changes
- [x] 2.2 Hidden while typing, fade-in after the reveal, at once without typing and under reduced motion; verify in the browser and with the reduced-motion check

## 3. Docs, pages and generated files

- [x] 3.1 Header (SLOTS, ATTRIBUTES `reactions-label`, settings list, a FITTED CORNERS note), settings block entries and `construction.html` rows and previews for every new setting; verify `node tools/manifest.js --check` and a save through `node tools/construct-server.js`
- [x] 3.2 Demo cards: photo only, photo with text, two photos, file row, link preview, photo pile (`kakao-stack direction="end"` once the stack-direction change is in, otherwise left out), reactions on both sides and with buttons, RTL; verify `node tools/style-check.js` and `node tools/visual-check.js components/speech-bubble/demo.html`, looking at the corners in the screenshots
- [x] 3.3 Styleguide audit row (attachments follow the nesting rule), CATALOG (bubble entry mentions attachments and reactions), CHANGELOG Unreleased under Added; regenerate (`manifest`, `catalog`, `export-tokens`, `export-first-frames`) and verify every `--check`
- [x] 3.4 Run the ux-ui-designer brief review and fix Blocking findings

## Workflow follow-up

- Archive the change once the tasks are done.
