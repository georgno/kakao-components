# Tasks

## 1. Implementation

- [x] 1.1 Update `shared/kakao.js` so visible tags load ahead of tags inside `[hidden]` subtrees while keeping `kakaoLoader.ready` covering the whole parsed page.
- [x] 1.2 Update `shared/page-cloak.js` with `data-viewport` (enabled on `components.html` and `kitchen-sink.html`) so those heavy pages without a `#fragment` wait for visible, undrawn `kakao-*` tags down through the viewport (raced with `kakaoLoader.ready`), while lighter pages and `#fragment` loads keep waiting for `kakaoLoader.ready`; export `viewportTags` and add unit tests in `tools/page-cloak/tests/page-cloak.test.js`.

## 2. Measure and verify

- [x] 2.1 Measure before vs after (minified build, brotli, throttled mobile 1.6 Mbps / 150 ms / 4x CPU, cold and warm, median of 5) on `components.html`, `kitchen-sink.html`, `styleguide.html`, `index.html`, and `changelog.html`; verify 0 CLS and 0 undefined visible components at reveal on desktop (1280px) and phone (390px).
- [x] 2.2 Verify behaviour in Chromium and Firefox: `#fragment` jumps, kitchen-sink tab switching, price/profile/reset/save, components.html toc scroll and clicks, dynamically added elements, failed-script fallback, and at-reveal desktop/phone screenshots of `components.html` and `kitchen-sink.html`.

## 3. Finish

- [x] 3.1 Run all tests and checks (`node --test`, `style-check.js`, `check-themes.js`, all `--check` tools), run the UX/UI designer brief review, update `CHANGELOG.md` under Unreleased, commit and archive the OpenSpec change.
