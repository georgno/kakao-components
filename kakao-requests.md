# Component requests from the onboarding wizard example

Things `onboarding.html` had to build in the page, or work around, because no
existing tag covers them. Each one is a candidate for a `component-request`
issue or an OpenSpec change; none has been filed yet.

## 1. Wizard: stepper-driven step panels (biggest gap)

**For:** multi-step flows (onboarding, checkout, import). The stepper shows
where you are, but the page has to do everything else.

**Why nothing fits:** `kakao-stepper` only draws the progress; `kakao-tabs` has
panels but no order, no validation gate and no "done" state.

**What the page writes (about 60 lines of script):**
- show one panel per step (`hidden` on the others) on `stepper-change`;
- move focus to the new step's heading, and scroll back to the stepper when a
  long step left it off screen;
- keep `document.title` as "Step 2 of 5: Workspace · …";
- one `<form>` per step, so the error summary checks only the visible step;
  Continue is the form's submit, Back / Edit call `previous()` / `goTo()`;
- a finished panel after the last step, and turning `clickable` off there.

Possible shape: `<kakao-wizard>` holding the stepper and `<kakao-wizard-step
value="…" label="…">` panels, each validated with its own form, with
`wizard-step-change` (cancelable) and `wizard-finish` events.

## 2. Wizard footer / form actions row

**For:** the row under a step or form: Back at the start, the way forward
(Skip, Continue) at the end, wrapping on a phone.

**Why nothing fits:** the skill says "a row of buttons: a plain div", which
lays buttons out left to right only. Every step repeats this:

```css
.wizard-actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--kakao-space-y); padding-top: var(--kakao-space-y); }
.wizard-actions .wizard-forward { margin-inline-start: auto; display: flex; flex-wrap: wrap; gap: var(--kakao-space-y); }
```

A light-DOM layout primitive (`<kakao-actions>` with a `slot="start"`), or a
styleguide rule plus a shared class, would do. The designer review asked the
same question.

## 3. Success / result block

**For:** "it worked" screens: workspace created, payment done, import finished.

**Why nothing fits:** `kakao-empty-state` has the right layout (icon, heading,
text, centred actions) but is for missing content (a tray glyph, muted tone).
The page built a centred card with a square `kakao-avatar`, an `h2`, a line of
text and two buttons. A `tone="success"` (check glyph) on empty-state, or a
`kakao-result` with success · warning · danger, would cover it.

## 4. Text input with a fixed prefix / suffix

**For:** an address field like `https://[acme].example.app`, amounts with a
currency, a size with a unit.

**Why nothing fits:** `kakao-text-input` has only an `icon` slot. The page puts
the whole address in the hint and rewrites it on every keystroke instead.
Proposed: `prefix` / `suffix` attributes (or slots) drawn inside the box.

## 5. Tag input: validating each tag

**For:** invitation lists, where every tag has to be an email address.

**Why nothing fits:** `kakao-tag-input` takes any text. The page cancels
`tag-add` for anything that isn't an address and sets `error` by hand, then
clears it on the next input. A `type="email"` or `pattern` on the tag input
(refusing or marking chips that don't match) would make this one attribute.

## Smaller findings in existing components

- **radio-group `orientation="horizontal"` doesn't stack when narrow.** At 390px
  four options squeeze into one row and break "2 to 10" over three lines. The
  page switched to vertical. Could wrap, or fall back to vertical below a width,
  like the stepper's `collapse="auto"`.
- **radio-group has no way to read the chosen option's label.** The review
  step needs "2 to 10", not "small". `kakao-select` has `selectedOptions`; the
  radio group needs `getData().find(…)`. A `selectedOption` property would match.
- **section-header actions wrap under the heading on a phone** even when the
  only action is a small "Edit" button, so it sits alone on its own line below
  "Account". Keeping a single small action on the heading row would read better.
