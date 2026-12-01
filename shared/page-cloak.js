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
 *   kakao-button holding its server-written button.kakao-button-inner. Then
 *   the page is shown at once, without waiting for scripts or fonts. The fonts
 *   swap in when they arrive, as their font-display: swap says (preload them
 *   to make that rare); waiting for them would bring back the delay the frames
 *   remove. A page with no kakao-* element at all is not early: it waits for
 *   the fonts as below.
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
 * location.hash is set so fragment jumps land at final height. It also waits
 * for the web fonts (Inter Tight and the Font Awesome icons, both served from
 * shared/): otherwise the text redraws in the new font and the icons appear a
 * moment after the reveal, which reads as popping too. That wait is capped at
 * 1.5 s, and never runs past the 2.5 s safety reveal.
 *
 * Safety net: the page is revealed after 2.5 s whatever happens, so a slow or
 * failing script or font can never leave it blank. Hidden with opacity, so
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
    return el.localName === 'kakao-button' && !!el.querySelector(':scope > button.kakao-button-inner');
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

  if (typeof document === 'undefined') {
    // Node (tools' tests): only the checks above.
    module.exports = { drawn, allDrawn, viewportTags };
    return;
  }

  const root = document.documentElement;
  if (root.hasAttribute('data-kakao-cloak')) return;
  root.setAttribute('data-kakao-cloak', '');
  const viewportOnly = !!(document.currentScript && document.currentScript.hasAttribute('data-viewport'));

  const style = document.createElement('style');
  style.textContent = 'html[data-kakao-cloak] body { opacity: 0; pointer-events: none; }';
  document.head.appendChild(style);

  let revealed = false;
  function reveal() {
    if (revealed) return;
    revealed = true;
    root.removeAttribute('data-kakao-cloak');
    style.remove();
  }

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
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

  // Deferred component scripts have run by DOMContentLoaded. Then wait for the
  // fonts (capped), and reveal on the next frame so anything set up in a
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
    const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
    Promise.all([Promise.race([fonts, wait(1500)]), ...pending]).then(() => {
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
