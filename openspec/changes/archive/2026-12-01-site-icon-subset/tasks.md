# Tasks

## 1. Tool

- [x] 1.1 `tools/icons.js`: scan the site's sources for icon classes, write `shared/vendor/fontawesome/subset.json` and `css/subset.css` from `all.min.css`, rebuild `webfonts/fa-solid-subset.woff2` with pyftsubset when available, `--check` (list, CSS, font cmap read in Node). Verify by `--check` passing and failing after a new icon is added.
- [x] 1.2 Test in `tools/tests/icons.test.js` (up to date, unknown and non-solid icons rejected, cmap reader). Verify by `node --test`.

## 2. Pages and pipeline

- [x] 2.1 Site pages and `shared/construction.js` load `subset.css`. Verify with Playwright: every page's icons draw, match the full font in screenshots, no console errors.
- [x] 2.2 Pre-commit hook regenerates; pages.yml runs `--check`. CHANGELOG under Unreleased. Verify by running the hook and every `--check`.
- [x] 2.3 Re-measure index, card demo and styleguide (cold, throttled, brotli) and compare with before.
