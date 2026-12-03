# Design

## Context

The aliases from `api-naming-alignment` live in a few marked places: `OLD_*` constants and `OLD` maps next to each component's tag name, the deprecated method wrappers in aside-sheet, the `:not([tone])[variant="danger"]` and `:not([layout])[stacked]` selectors, and the DEPRECATED header sections.

## Goals / Non-Goals

**Goals:** remove every alias in one release, with an upgrade note.

**Non-Goals:** removing `KakaoComponents.deprecated()` or the `deprecated-names` rule module; they serve the next rename.

## Decisions

1. Find the aliases by `grep -n "OLD\b\|OLD_\|deprecated(\|DEPRECATED" components/*/*.js` rather than by memory.
2. The `deprecated-names` rule keeps its module and tests with an empty table plus a fixture entry, so the next rename only adds rows.

## Risks / Trade-offs

- [A consumer skipped the warning release] → The CHANGELOG upgrade note of the alias release already listed each rename; this one repeats them.
