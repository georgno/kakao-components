# Proposal

## Why

The site's pages load the whole of Font Awesome (`all.min.css`, 104 KB, and `fa-solid-900.woff2`, 153 KB): 50 to 70 % of most pages' bytes. The page cloak waits for that font (up to 1.5 s), so the pages show late on slow connections. The site draws about 30 solid icons; regular and brand icons are never used. A subset (about 3 KB woff2, 2 KB compressed CSS) showed the pages 0.4 to 0.85 s sooner on throttled mobile.

## What Changes

- `tools/icons.js` (Node, no packages) finds every Font Awesome icon the site's sources name and writes, from the vendored `all.min.css`, a committed icon list and a subset stylesheet with only those icons and the base and utility rules the site uses. It regenerates the subset font with `pyftsubset` (fonttools, Python) when that is installed; `--check` (Node only) exits 1 when the list, the stylesheet or the font's character map are out of date.
- Every site page (top-level, demo, construction) and the construction engine load the subset stylesheet instead of `all.min.css`.
- The pre-commit hook regenerates the list and stylesheet; the deploy runs `--check`; a test fails on an icon outside the solid font.

## Capabilities

### New Capabilities
- `site-icons`: how the project's own site gets its icon font.

### Modified Capabilities

## Impact

Site pages, `shared/construction.js`, `shared/vendor/fontawesome/` (new generated files), `tools/icons.js` and its test, `.githooks/pre-commit`, `.github/workflows/pages.yml`. Consumers are not affected: `tools/vendor.js` never copied Font Awesome, and components only take icon classes from the page.
