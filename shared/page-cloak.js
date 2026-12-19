/**
 * page-cloak.js - show a page only once its components have drawn themselves.
 *
 * Load it synchronously in <head> (not defer), before the component scripts,
 * or right after the loader (shared/kakao.js):
 *
 *   <script src="shared/page-cloak.js"></script>
 *
 * A fallback for components the server did not render. A component the server
 * sent drawn (a shadow component with its first frame pasted, see
 * components/<name>/<name>.frame.html; a button with its inner <button>
 * written out) paints at its final size before any script runs, so there is
 * nothing to hide. The cloak cannot know that from <head>, where it runs before
 * the body exists, so it hides the body as before and looks once the parser
 * has finished (readyState "interactive", which comes before the deferred
 * component scripts run):
 *
 * - Every kakao-* element in the page came drawn: it has a shadow root (the
 *   parser attached the declarative one), is already defined, or is a
 *   kakao-button holding its server-written .kakao-button-inner (a <button>, or
 *   an <a> for a plain link). Then
 *   the page is shown at once, without waiting for scripts. A page with no
 *   kakao-* element at all is not early: it waits as below.
 * - Any other kakao-* element (no frame pasted, a light DOM component other
 *   than the button, description-list and avatar-group, which have no frame,
 *   a name no script defines): everything below, exactly as without frames.
 *
 * Why at the end of parsing and not earlier or by a server flag: a
 * MutationObserver during parsing races the first paint, and CSS cannot tell
 * an element with a declarative shadow root from one without (both are
 * :not(:defined) until the script runs). A server flag (an attribute on
 * <html>) would be one more thing to keep true by hand. A server that pastes
 * frames for every component can simply leave this script out; that also
 * keeps a long page painting while it streams in, which the cloak prevents.
 *
 * Fallback: the component scripts load with `defer`, and deferred scripts
 * always run before DOMContentLoaded. So at DOMContentLoaded every component
 * is defined and has rendered: the page is revealed in one piece instead of
 * components popping in one by one (no flicker, no layout jumps on reload).
 * With the loader, the cloak waits for kakaoLoader.ready (every component the
 * parsed page uses has loaded). Heavy pages that load dozens of components
 * (components.html, kitchen-sink.html) can pass `data-viewport` on this script
 * tag so the cloak waits only for the visible, undrawn kakao-* tags from the
 * top of the page down through the viewport (raced with kakaoLoader.ready so a
 * failed script never stalls it), falling back to full kakaoLoader.ready when
 * location.hash is set so fragment jumps land at final height.
 *
 * Holding the previous page: hiding the body still paints a frame (the empty
 * page background), and the browser drops the previous page for it about
 * 0.1 s after a click. So the cloak also holds rendering until the page is
 * parsed (<link rel="expect" blocking="render"> for an id no element has),
 * and the browser keeps the previous page on screen meanwhile. With the
 * loader's data-first-screen (shared/kakao.js) the first screen's components
 * are held for too, so on a repeat visit the previous page goes straight to
 * the finished new one. Both holds are released after HOLD_MAX (2 s) whatever
 * happens. Browsers without render-blocking ignore it and show the cloak.
 *
 * Fonts: not waited for. document.fonts.ready waits for every font the layout
 * touches and routinely ran to its cap on long pages, cached or not. Inter
 * Tight swaps in (font-display: swap) and the icon subset draws its glyphs
 * when it has them (block); the cloak preloads both files (FONTS) so they are
 * usually there for the first paint.
 *
 * Safety net: the page is revealed after 2.5 s whatever happens, so a slow or
 * failing script can never leave it blank. Hidden with opacity, so
 * assistive technology can still read the page. Without JavaScript nothing is hidden.
 *
 * A page that loads its own content (e.g. changelog.html fetching
 * CHANGELOG.md) hands that work to the cloak, which then waits for it too
 * (and never reveals early). Call it from an inline script in the body, so it
 * is registered before the parser finishes:
 *
 *   kakaoCloak.wait(fetch('CHANGELOG.md').then(render));
 *
 * For this project's pages only. It is not part of any component, so pages
 * that embed kakao components elsewhere are not affected.
 */
(function () {
  'use strict';

  /** True when this kakao-* element shows its final markup without its script. */
  function drawn(el) {
    if (el.shadowRoot || el.matches(':defined')) return true;
    return el.localName === 'kakao-button' && !!el.querySelector(':scope > :is(button, a).kakao-button-inner');
  }

  /** True when there is a kakao-* element among these and every one came drawn. */
  function allDrawn(elements) {
    let any = false;
    for (const el of elements) {
      if (!el.localName.startsWith('kakao-')) continue;
      if (!drawn(el)) return false;
      any = true;
    }
    return any;
  }

  /** Undrawn, visible kakao-* tag names from the top of the page down through limit. */
  function viewportTags(elements, limit) {
    const tags = new Set();
    for (const el of elements) {
      const tag = el.localName;
      if (!tag.startsWith('kakao-') || tags.has(tag)) continue;
      if (drawn(el) || (el.closest && el.closest('[hidden]'))) continue;
      if (el.getBoundingClientRect().top < limit) tags.add(tag);
    }
    return [...tags];
  }

  /** Fonts preloaded for the first paint, relative to shared/. */
  const FONTS = [
    'fonts/inter-tight/inter-tight-latin-normal.woff2',
    'fonts/schibsted-grotesk/schibsted-grotesk-latin-normal.woff2',
    'vendor/fontawesome/webfonts/fa-solid-subset.woff2',
  ];
  /** No element has this id: the render hold lasts until parsing ends. */
  const HOLD_ID = 'kakao-cloak-parsed';
  /** ms: the latest a render hold is released. */
  const HOLD_MAX = 2000;

  if (typeof document === 'undefined') {
    // Node (tools' tests): only the checks and constants above.
    module.exports = { drawn, allDrawn, viewportTags, FONTS, HOLD_ID, HOLD_MAX };
    return;
  }

  const root = document.documentElement;
  if (root.hasAttribute('data-kakao-cloak')) return;
  root.setAttribute('data-kakao-cloak', '');
  const me = document.currentScript;
  const viewportOnly = !!(me && me.hasAttribute('data-viewport'));

  const style = document.createElement('style');
  style.textContent = 'html[data-kakao-cloak] body { opacity: 0; pointer-events: none; }';
  document.head.appendChild(style);

  // Keep the previous page on screen until this one is parsed (see above).
  const hold = document.createElement('link');
  hold.rel = 'expect';
  hold.href = `#${HOLD_ID}`;
  hold.setAttribute('blocking', 'render');
  document.head.appendChild(hold);
  setTimeout(() => hold.remove(), HOLD_MAX);

  const shared = new URL('.', me ? me.src : document.baseURI);
  for (const file of FONTS) {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'font';
    link.type = 'font/woff2';
    link.crossOrigin = '';
    link.href = new URL(file, shared).href;
    document.head.appendChild(link);
  }

  let revealed = false;
  function reveal() {
    if (revealed) return;
    revealed = true;
    root.removeAttribute('data-kakao-cloak');
    style.remove();
  }

  const pending = [];
  window.kakaoCloak = {
    /** Keep the page hidden until this promise settles (still capped by the safety reveal). */
    wait(promise) {
      pending.push(Promise.resolve(promise).catch(() => {}));
    },
  };

  // Parsing done, deferred scripts not run yet: if every component came drawn
  // (and nothing asked to wait), show the page now.
  document.addEventListener('readystatechange', function early() {
    if (document.readyState !== 'interactive') return;
    document.removeEventListener('readystatechange', early);
    if (!pending.length && allDrawn(document.body.getElementsByTagName('*'))) reveal();
  });

  // Deferred component scripts have run by DOMContentLoaded. Then wait for
  // what was asked for, and reveal on the next frame so anything set up in a
  // microtask is in place too. A background tab paints nothing: reveal at once.
  document.addEventListener('DOMContentLoaded', () => {
    if (revealed) return;
    if (document.hidden) return reveal();
    const hadCustomWait = pending.length > 0;
    const limit = (window.innerHeight || 800) * 1.25;
    if (window.kakaoLoader) {
      const tags = viewportOnly && !location.hash
        ? viewportTags(document.body.getElementsByTagName('*'), limit)
        : null;
      const ready = tags
        ? (tags.length ? Promise.race([Promise.all(tags.map((t) => customElements.whenDefined(t))), window.kakaoLoader.ready]) : Promise.resolve())
        : window.kakaoLoader.ready;
      window.kakaoCloak.wait(ready);
    }
    Promise.all(pending).then(() => {
      if (revealed) return;
      if (hadCustomWait && window.kakaoLoader) {
        const added = viewportTags(document.body.getElementsByTagName('*'), limit);
        if (added.length) {
          Promise.all(added.map((t) => customElements.whenDefined(t))).then(() => requestAnimationFrame(reveal));
          return;
        }
      }
      requestAnimationFrame(reveal);
    });
  }, { once: true });
  setTimeout(reveal, 2500);
})();
