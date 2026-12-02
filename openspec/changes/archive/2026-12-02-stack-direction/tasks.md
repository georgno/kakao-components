# Tasks

## 1. Direction

- [x] 1.1 Add `direction` (`down` · `up` · `start` · `end`, default from `position`) to `stack.js`: observed attribute, `data-dir`, header ATTRIBUTES entry; add `direction` to `VALUES` in `tools/style-check/helpers.js`; verify `node --test` and `node tools/manifest.js --check` after regenerating
- [x] 1.2 Vertical path reads the new direction (inline `up` works); verify the existing stack and toast demos are pixel-identical before/after (visual check screenshots) and an inline `direction="up"` stack reserves its height

## 2. Sideways pile

- [x] 2.1 Sideways layout in `_layout()`: x offsets, `rotateY` tilt, left/right clip, host width and height, card width from the width setting or the card; verify a three-photo pile with `direction="end"` in LTR and RTL at 1x and 2x
- [x] 2.2 Sideways expanding that fits its container (even overlap when narrow, re-layout on resize); verify at 30rem and 14rem container widths and at 390px viewport with no sideways scroll (visual check overflow)
- [x] 2.3 Leave/enter motion along the sideways axis and reduced motion; verify dismissing a photo and the reduced-motion check
- [x] 2.4 `--kakao-image-radius` from the card radius on slotted items; verify a loading `kakao-image` in the pile has the card corners

## 3. Pages and docs

- [x] 3.1 Demo cards (photo pile sideways, upward inline pile) and construction preview; verify `node tools/style-check.js` and `node tools/visual-check.js components/stack/demo.html components/toast/demo.html`
- [x] 3.2 CATALOG (stack entry: photo pile), CHANGELOG Unreleased under Added; regenerate and verify every `--check`
- [x] 3.3 Run the ux-ui-designer brief review and fix Blocking findings

## Workflow follow-up

- Archive the change once the tasks are done; then add the photo-pile card to the speech-bubble demo (task 3.2 of speech-bubble-attachments-reactions).
