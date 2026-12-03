# Design

## Context

`tools/manifest.js` reads each header in three steps: `sectionsOf()` splits it at dash–title–dash, `kindOf()` maps a title to an API kind through `KIND` (which accepts aliases such as `PUBLIC API`, `PUBLIC METHODS`, `API`), and `entriesOf()` turns indented lines into entries. Today every step fails open. An unknown title is skipped (`build()`, the `continue` after `kindOf`). A line that is neither `names  description` nor a bare identifier list becomes `cur = null; // prose`. A name failing the per-kind regex is `continue`d. The doc comment (line 42) promises the opposite. See proposal.md for why this matters now.

## Goals / Non-Goals

**Goals:**
- Every header problem the parser skips is reported with file and line by `--strict`.
- All 73 headers pass `--strict` and the header-vs-code test at the end of this change.
- The regenerated manifest only gains entries; nothing documented today disappears.

**Non-Goals:**
- Making strict the default, enum parsing, the toast `lightDom` fix, STATIC / TRIGGERS sections and `(default X)` parsing: change `manifest-enums-and-errors`.
- Renaming any API, even the prefixed events: change `api-naming-alignment`.

## Decisions

1. **Collect, don't throw.** The parser gets a `problems` list that each skip point pushes onto (`{ file, line, kind, text }`) instead of continuing silently. `--strict` prints them and sets the exit code. The default run ignores the list for now, so the pre-commit hook and the deploy keep working while headers are fixed in batches. *Alternative:* a separate lint script re-parsing the headers. Rejected: two parsers would drift, which is the bug being fixed.
2. **Canonical titles only in `KIND`, aliases recognised as problems.** `KIND` keeps matching the old aliases during this change (so the manifest output doesn't shrink mid-way), but each alias match records a problem. Change 2 removes the aliases.
3. **Inline headings are detected anywhere in the header.** A line matching `^\s*(ATTRIBUTES|PROPERTIES|METHODS|EVENTS|SLOTS)\b[^\n]*:` outside a dashed title is a problem (catches pagination, stepper, toc, tree-view, breadcrumb, tooltip). A dashed title whose next line is not a dash line is a two-line title (catches popover).
4. **Fix the headers, not the tool.** As AGENTS.md says: name-only lines get a description (`checkValidity() · reportValidity() · validity · validationMessage · form  Constraint validation, as on native fields.`) rather than the parser accepting bare lines. The only parser additions are the problem reports.
5. **Header-vs-code test reads source text.** It matches `static get observedAttributes()` / `static observedAttributes` arrays and string literals passed to `new CustomEvent('…'`, `_dispatch('…'`, `_emit('…'` and `_fire('…'`. That's enough for this codebase, which never builds event names dynamically except where the allowlist says so. The allowlist (with reasons) covers `slotchange`, native `input` / `change` re-dispatch where a header already lists them under the plain name, and inner-element events that don't cross the shadow boundary. *Alternative:* load components in a DOM shim and spy on dispatchEvent. Rejected: needs a package, and the project stays package-free.
6. **Prefixed events go on the legacy list now.** Once popover's and animated-number's events parse, the vocabulary test's "no kakao- prefix" check would fail. They're added to `LEGACY_EVENTS` with the reason `renamed in api-naming-alignment`, so this change stays non-breaking and `node --test` stays green.

## Risks / Trade-offs

- [Rewriting about 35 headers can change descriptions that agents read] → Keep the wording. Only shape changes (spacing, separators, line splits, section titles). Review the `custom-elements.json` diff: it must only add entries or fill in `type`.
- [The allowlist hides a real undocumented event] → Each allowlist entry carries a reason and names one component. No wildcards.
- [Popover's and animated-number's prefixed names now show in the catalog and api.js] → Intended. They're real API today. Change 3 renames them.

## Migration Plan

Land in one PR (or several, as long as each regenerates the manifest). No consumer action: `**Upgrade:** none.`
