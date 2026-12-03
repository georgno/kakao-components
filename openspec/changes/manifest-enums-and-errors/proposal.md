# Proposal

## Why

After `manifest-strict-headers`, every header parses, but the strict rules are only a report, some allowed-value lists still don't parse (so the style checker accepts any value for them), kakao-toast is wrongly recorded as light DOM everywhere the manifest is read, and static APIs, triggers and plain defaults have no place in the manifest. This change closes those gaps and turns the strict report into an error, so a header that loses API can't be committed again. It is the second of five changes from the 2026-12-03 consistency audit (HDR-11, HDR-12, HDR-13, TOOL-01 enforce, TOOL-02, TOOL-03, TOOL-04, TOOL-06, RULE-03).

## What Changes

- Allowed values that don't parse today are rewritten in the enum form and added to the style checker's VALUES table: combobox `autocomplete` (list · both), plain-list `marker` (auto · none), rating `step` (1 · 0.5). The checker then rejects `autocomplete="bogus"`. kakao-setting's `variant="danger"` is left to `api-naming-alignment`, which turns it into `tone`.
- The manifest records kakao-toast (and any component that inherits its shadow root from another component) as shadow DOM. The catalog line and `tools/api.js` stop saying "light DOM" for it.
- kakao-toast gets a first frame: the stack's first frame is built with the subclass's own styles, and `tools/export-first-frames.js` writes `toast.frame.html`. The tool reports a shadow component that has neither a frame nor a header note saying why.
- Two new header sections: STATIC (class-level API such as `KakaoToast.show()`, `KakaoTooltip.delays`, `KakaoTheme.setTheme()`, the `texts` tables) and TRIGGERS (component-API triggers such as toc's `section-change`). The manifest lists static members with `static: true` and triggers under `kakao.triggers`.
- Plain defaults (`(default 600)`, `Default: 150`) on non-enum attributes reach the manifest's `default`.
- "(all observed)" is dropped from section titles where it isn't true.
- The strict rules become the default: `node tools/manifest.js`, `--check`, the pre-commit hook and the deploy stop on any header problem. The old section-title aliases are removed from the parser.
- `node tools/catalog.js --check` warns (doesn't fail) when CATALOG.md is over its budget of about 3k tokens.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `custom-elements-manifest`: header problems stop the build; STATIC and TRIGGERS sections; plain attribute defaults; shadow DOM detected through the class a component extends.
- `component-conventions`: a shadow component without its own first frame says why in its header, and the export tool reports one that doesn't; a subclass's first frame uses its own styles.
- `catalog`: `--check` warns when the file exceeds its token budget.

## Impact

- `tools/manifest.js`, `tools/export-first-frames.js`, `tools/catalog.js`, `tools/style-check/helpers.js` (VALUES), tests in `tools/tests/`.
- `components/stack/stack.js` (first frame from the subclass's styles), `components/toast/toast.js` (header), new `components/toast/toast.frame.html`.
- Headers: combobox, plain-list, rating, toast, tooltip, table, grid-view, menu, command-palette, pagination, theme-switch, toc and any other component with static API or triggers; titles claiming "(all observed)".
- Regenerated: custom-elements.json, CATALOG.md, the loader map, frames. No public API change: `**Upgrade:** none.`
