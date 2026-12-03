# Proposal

## Why

The releases spec says every release gets an annotated tag on its release commit, pushed with it, and consumers pin tags. origin has no `v0.13.0`, `v0.13.1` or `v0.14.0`, although CHANGELOG.md lists those versions and their release commits exist on `main`, so nobody can pin those versions. Found by the 2026-12-03 consistency audit (RULE-07). The tags couldn't be pushed from the cloud session that found them: its Git proxy refuses tag pushes (HTTP 403).

## What Changes

- Annotated tags `v0.13.0` (69ecd85), `v0.13.1` (2161f29) and `v0.14.0` (74b4b26) are created on their "Release vX.Y.Z" commits and pushed to origin.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The releases spec already requires this; only the repository state is out of line (`skip_specs: true`).

## Impact

Git tags only. No file changes, no CHANGELOG entry.
