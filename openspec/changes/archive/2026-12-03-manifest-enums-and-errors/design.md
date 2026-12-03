# Design

## Context

Builds on `manifest-strict-headers`: every header passes `--strict`, and `tools/manifest.js` collects problems instead of skipping silently. Remaining gaps (see proposal.md):
- `enumOf()` rejects `(default: …)`, trailing words after values, and the prose form (`"list" (default): …`).
- `lightDom` is `!/attachShadow\(/.test(src)`, which is wrong for `class KakaoToast extends KakaoStack`.
- `KakaoStack.firstFrame` deliberately uses the stack's own styles. Toast overrides `static get stackStyles()`.
- `export-first-frames.js` only looks at files containing `firstFrame`.

## Goals / Non-Goals

**Goals:**
- No header problem can be committed.
- Every enumerated attribute is validated by the style checker.
- The manifest's lightDom, statics, triggers and defaults are right for all 73 components.

**Non-Goals:**
- Renaming kakao-setting's `variant` (change `api-naming-alignment`).
- Rewriting header prose or the section order (HDR-14 stays a judgement item; not enforced).

## Decisions

1. **Enum lines are fixed in the header.** `autocomplete  list (default) · both: typing filters …`, `marker  auto (default) · none: …`, `step  1 (default) · 0.5: half symbols`. `enumOf()` is not loosened. The VALUES entries are added in the same commit, so the vocabulary test ("Value table follows the manifest") stays green.
2. **lightDom follows `extends`.** If the source matches `class \w+ extends (Kakao\w+)` and that class belongs to a component in the FILES `requires` list, lightDom is taken from that component's module. Otherwise the `attachShadow(` test stays. *Alternative:* an explicit `lightDom` marker in FILES. Rejected: one more thing to keep in sync, while `requires` already names the base.
3. **Subclass frames.** `KakaoStack.firstFrame()` reads `this.stackStyles` (static, inherited), so `KakaoToast.firstFrame()` yields the toast's styles. `export-first-frames.js` loads a file's `requires` first (it already evaluates component sources in a sandbox) and asks each defined class for `firstFrame`, own or inherited. The "frame or note" check uses the manifest's lightDom and a `no first frame:` phrase in the header. *Alternative:* a header note for toast instead of a frame. Rejected: server-written toasts (flash messages) are a documented use, and they'd flash without a frame.
4. **STATIC and TRIGGERS are new KIND entries.** STATIC entries go into `members` with `static: true` (CEM 2.1 supports it). TRIGGERS go into `kakao.triggers` as `{ name, description }`. `catalog.js` ignores both, so CATALOG.md stays within budget. `tools/api.js` prints them.
5. **Strict becomes the default by deleting the switch.** The problems list makes `build()` throw a ManifestError when non-empty. `--strict` remains accepted as a no-op for one release, so scripts that call it don't break.
6. **Token estimate = characters / 4.** Crude but stable, and there's no tokenizer dependency. Warning threshold 3,500 (about 3k plus slack). Today's file (≈20k chars) warns. Trimming it is RULE-06's job in `demo-pages-and-site-audit`.

## Risks / Trade-offs

- [The sandbox in export-first-frames may not evaluate a subclass whose base isn't loaded] → Load `requires` in order, as the loader does. Add a test that the toast frame contains a toast-only selector.
- [Making strict the default blocks unrelated commits if a header slipped in after change 1] → Run `--strict` in CI from change 1 onward, so the list is empty when this lands.
- [`(default X)` parsing picks up prose like "default to the label"] → Only accept a value matching `[\w.%-]+` right after `default ` or `Default: `, and test the 35 known cases.

## Migration Plan

One PR. Regenerate manifest, catalog, loader and frames. `**Upgrade:** none.`
