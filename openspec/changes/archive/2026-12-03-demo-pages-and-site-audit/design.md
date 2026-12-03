# Design

## Context

- `shared/demo.js` builds each card's Code tile from the card's markup, minus `<h3>`, `<p>` notes, `.toolbar`, `.log`, `data-demo-only` and the contents of `data-demo-wrap` (see-through). A card that starts with a toolbar or an unmarked wrapper gets a Code tile containing demo scaffolding.
- `tools/style-check.js` already parses every page and runs rule modules from `tools/style-rules/`. That's the natural home for a demo-page rule, since the deploy already stops on its errors.
- The styleguide audit table is hand-written HTML, one `<tr>` per component, with the component's display name in the first cell.
- CATALOG.md is about 20k characters. `manifest-enums-and-errors` adds a size warning at 3,500 tokens.

## Goals / Non-Goals

**Goals:**
- Every demo page passes the new rule, and the rule keeps them that way.
- No example's behaviour changes. Only titles move and wrappers get marked.

**Non-Goals:**
- Redesigning demo content or adding examples.
- Kitchen-sink components that don't fit a settings form.

## Decisions

1. **A style-check rule, not a separate script.** `tools/style-rules/demo-cards.js` runs only on `body.demo-page`. Errors: a `kakao-card` (not `data-example`, not `data-no-code`) whose first element child isn't `h3[slot=header]`, and a first non-title element that is a plain `div` with layout classes (`row`, `stack`, `bars`, `grid`) but no `data-demo-wrap` / `data-demo-only`. `.toolbar` stays allowed, because demo.js strips it. *Alternative:* a node test over the HTML. Rejected: the checker's force-and-reason mechanism is the project's way to allow a deliberate exception.
2. **Pages migrated by hand, in batches.** The fix is a title move plus judgement about wrappers. A codemod would get the "card as example" cases wrong. Batch by layout: first the six old-layout pages, then grid's h4, then the partial pages.
3. **Audit coverage test matches display names.** The test derives the expected name from the tag (`kakao-aside-menu` → "Aside menu") and allows an explicit map for the few that differ (for example "Setting" rows under settings-group). It reads styleguide.html as text: no DOM needed.
4. **Kitchen sink, decided per component:** add rating (feedback row), copy-button (API key row), tooltip (on an icon button), kbd (shortcut hints), description-list (account summary), avatar (profile row) and pagination (a list of sessions). Not added, because they don't fit a settings form: breakdown-bar, command-palette (site-wide), empty-state, error-page, floating-window, grid-view, skeleton, speech-bubble, spinner, stack, stepper, table, theme-switch (already in the site bar), tree-view. The list goes into AGENTS.md's kitchen-sink line, so the decision isn't re-audited.
5. **CATALOG trimming targets the shared contract prose**, the longest hand-written part, before any component line. The component lines are generated from the headers' CATALOG sections, so shortening those happens in the headers.

## Risks / Trade-offs

- [Moving a section's `<p>` note into the card changes the page rhythm] → Notes stay as `<p>` inside the card (demo.js strips them from the code), matching the already-migrated pages. Visual check and designer review per batch.
- [The rule flags legitimate first children in future demos] → `force` with a reason in kakao-style.forced.md, as for every other rule.
- [Trimming CATALOG.md loses guidance agents rely on] → Keep every rule and drop only repetition. Run the consumer-skill check (`node tools/skills.js --check`), since the skill quotes it.

## Migration Plan

Several commits (one per batch), each passing style-check. "Site only" CHANGELOG entry. No consumer impact.
