# Design

## Context

Builds on `manifest-strict-headers` and `manifest-enums-and-errors`. Every event and enum is now in the manifest, the header-vs-code test checks dispatched events against headers, and the vocabulary test holds the four prefixed events on a temporary legacy list. Components follow `shared/component-api.js` for triggers. The `releases` spec requires an upgrade note per version. See proposal.md for the renames.

## Goals / Non-Goals

**Goals:**
- One release where old and new names both work, then the old names go.
- Every rename caught by a test, so nothing is half-renamed.

**Non-Goals:**
- Removing the old names (the release after next, in its own small change).
- The renames recorded as "not renamed" in proposal.md.

## Decisions

1. **One shared helper for deprecations.** `shared/component-api.js` gets `KakaoComponents.deprecated(el, oldName, newName)`, which logs one warning per page and name. Components call it from the old attribute's branch in `attributeChangedCallback`, or from the old method's wrapper. Events get no warning, because listeners can't be detected. *Alternative:* a per-component `console.warn`. Rejected: the dedupe-per-page logic would be copied six times. component-api.js is already loaded first on every page.
2. **Old events are dispatched right after the new one, with the same detail object.** For the cancelable `sheet-close` / `sheet-hide` pair, the close is cancelled when either is `defaultPrevented`, so old cancel handlers keep working.
3. **Old attributes are read, not reflected.** `stacked` is treated as `layout="stacked"` when `layout` is absent. `variant="danger"` is treated as `tone="danger"`. The component doesn't rewrite the attribute, so server-rendered markup and diffing frameworks see no surprise mutation. The style checker reports the old forms as warnings, with a new rule module `deprecated-names`, so the site's own pages are migrated.
4. **`previous` is added, never replacing.** stepper (`stepper-change`, `stepper-select`) and step-switch (`step-change`) gain `previous` (the earlier value). Their `previousIndex` / `previousValue` stay. switch-change and slider-change gain `previous` too, the earlier checked state and value.
5. **The header documents the new name only, plus a DEPRECATED prose section** listing old → new until removal, so the manifest and catalog show the vocabulary-clean API, while `tools/api.js` users can still find the old name.
6. **Triggers follow the events.** aside-sheet emits `sheet-open` / `sheet-close` / `sheet-closed` triggers, and the old trigger names too for one release (same mechanism as events).

## Risks / Trade-offs

- [Double dispatch makes a page that listens to both names react twice] → Only possible if a page already migrated half-way. The CHANGELOG bullet says to switch all listeners at once.
- [`KakaoComponents.deprecated` is new API in component-api.js] → Document it there and in the component-conventions spec when this change is archived. It's internal-facing, and consumers don't need to call it.
- [aside-sheet's look-alike rows in CATALOG.md and the skill still say show/hide] → Search for `show()`, `sheet-show` and `variant="danger"` across `skills/`, CATALOG.md, recipes/ and templates/ as a task.

## Migration Plan

1. Land the renames with aliases, the CHANGELOG `**Upgrade:**` bullets and the site's own pages migrated (the deprecated-names style rule is clean).
2. Release as the next minor version.
3. A follow-up change in the release after next removes the aliases and the DEPRECATED sections, with an upgrade note saying they're gone.
Rollback: revert the PR. Old names were never removed, so pages keep working.
