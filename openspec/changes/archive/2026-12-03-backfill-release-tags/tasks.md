# Tasks

## 1. Push the missing tags (from a machine that can push tags)

- [x] 1.1 Check each commit is the release commit: `git show -s --format='%h %s' 69ecd85 2161f29 74b4b26` prints "Release v0.13.0", "Release v0.13.1" and "Release v0.14.0".
- [x] 1.2 Create the annotated tags: `git fetch origin && git tag -a v0.13.0 69ecd85 -m "Release v0.13.0" && git tag -a v0.13.1 2161f29 -m "Release v0.13.1" && git tag -a v0.14.0 74b4b26 -m "Release v0.14.0"`. Verify `git cat-file -t v0.13.0` prints `tag`.
- [x] 1.3 Push them: `git push origin v0.13.0 v0.13.1 v0.14.0`. Verify `git ls-remote --tags origin | grep -E "v0\.1[34]"` lists all three.

## Workflow follow-up

- Archive the change once the tags are on origin.
