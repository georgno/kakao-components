/*
 * site-nav.js - the "Examples" menu in this project's page bar (the top-level
 * pages and the example pages, which share the bar). Not part of any
 * component.
 *
 * The example pages are listed here once. The menu shows the first MENU_MAX of
 * them; once there are more, it ends with "All examples" (examples.html, which
 * lists every one from the same list). A new example: add the page, put it in
 * EXAMPLES and in the copy list of .github/workflows/pages.yml.
 *
 * Load it in the head without defer, so examples.html's own script finds
 * window.kakaoSiteExamples when it runs.
 */
/* Skin preview (?skin=glass): loads shared/skin-preview.js only when the
   address or this tab asks for a skin. Kept the same in demo.js, site-nav.js
   and construction.js. */
(function () {
  let want = /[?&]skin=/.test(location.search);
  try { want = want || !!sessionStorage.getItem('kakao-skin-preview'); } catch (e) { /* storage off */ }
  if (!want || !document.currentScript || document.querySelector('script[data-skin-preview]')) return;
  const s = document.createElement('script');
  s.src = new URL('skin-preview.js', document.currentScript.src).href;
  s.dataset.skinPreview = '';
  document.head.append(s);
})();

(function () {
  const EXAMPLES = [
    {
      href: 'kitchen-sink.html',
      label: 'Kitchen sink',
      text: 'Every component on one settings page, in each theme.',
    },
    {
      href: 'bmi-calculator.html',
      label: 'BMI calculator',
      text: 'Height and weight in metric or imperial units, and the result on a meter with named bands.',
    },
    {
      href: 'issue-triage.html',
      label: 'Issue triage',
      text: 'Selectable table, bulk action bar, filter chips, detail sheet with speech-bubble comments, dialogs and a command palette.',
    },
    {
      href: 'onboarding.html',
      label: 'Onboarding wizard',
      text: 'Five steps with a stepper, one validated form per step, invitations as tags, a review of every answer and a finished screen.',
    },
  ];
  const MENU_MAX = 5;
  const ALL = { href: 'examples.html', label: 'All examples' };
  const DEBUG_KEY = 'kakao-site-debug-bar';
  const SCRIPT_URL = document.currentScript ? new URL('debug-bar.js', document.currentScript.src).href : 'shared/debug-bar.js';

  window.kakaoSiteExamples = EXAMPLES.slice();

  // The bar's inspector is a 38rem floating window over a toolbar of metrics:
  // narrower than this it covers the page and can't be used, so it doesn't open.
  const DEBUG_MIN_WIDTH = '(min-width: 40rem)';
  const debugBarFits = () => !window.matchMedia || window.matchMedia(DEBUG_MIN_WIDTH).matches;

  // On a narrow screen the bar is off, whatever was stored: nothing mounts on
  // load and the menu entry and switches show off. The stored choice is kept,
  // so the bar is back on a wider screen.
  function isDebugBarEnabled() {
    if (!debugBarFits()) return false;
    try { return localStorage.getItem(DEBUG_KEY) === '1'; } catch (_) { return false; }
  }

  function loadDebugBar() {
    if (window.kakaoDebugBar) {
      window.kakaoDebugBar.mount();
      return;
    }
    if (document.querySelector('script[data-kakao-debug-loader]')) return;
    const s = document.createElement('script');
    s.src = SCRIPT_URL;
    s.defer = true;
    s.setAttribute('data-kakao-debug-loader', '');
    document.head.append(s);
  }

  function menuItems() {
    const items = EXAMPLES.slice(0, MENU_MAX).map(({ href, label }) => ({ label, value: href, href }));
    if (EXAMPLES.length > MENU_MAX) items.push('-', { label: ALL.label, value: ALL.href, href: ALL.href });
    items.push('-', { type: 'checkbox', label: 'Debug bar', value: 'debug-bar', checked: isDebugBarEnabled() });
    return items;
  }

  function syncMenu() {
    const menu = document.querySelector('kakao-menu[data-site-examples]');
    if (!menu) return;
    menu.setAttribute('list-data', JSON.stringify(menuItems()));
  }

  function tooSmallNotice() {
    const options = {
      tone: 'warning',
      heading: 'Debug bar needs a wider screen',
      message: 'It opens on screens at least 640 pixels wide: try a tablet in landscape or a desktop browser.',
      duration: 6000,
    };
    const show = () => window.KakaoToast && window.KakaoToast.show(options);
    if (window.KakaoToast) show();
    else if (window.kakaoLoader) window.kakaoLoader.load('kakao-toast').then(show, () => {});
  }

  function setDebugBarEnabled(on) {
    const enabled = Boolean(on);
    if (enabled && !debugBarFits()) {
      // refused: the switch and menu entry that asked go back to off
      tooSmallNotice();
      queueMicrotask(syncMenu);
      window.dispatchEvent(new CustomEvent('kakao-debug-bar-change', { detail: { enabled: false } }));
      return;
    }
    try { localStorage.setItem(DEBUG_KEY, enabled ? '1' : '0'); } catch (_) {}
    if (enabled) loadDebugBar();
    else if (window.kakaoDebugBar) window.kakaoDebugBar.unmount();
    queueMicrotask(syncMenu);
    window.dispatchEvent(new CustomEvent('kakao-debug-bar-change', { detail: { enabled } }));
  }

  window.kakaoSiteDebugBar = {
    isEnabled: isDebugBarEnabled,
    setEnabled: setDebugBarEnabled,
  };

  const fileOf = (url) => new URL(url, location.href).pathname.split('/').pop() || 'index.html';

  // The trigger is not a link, so it carries no aria-current="page" of its
  // own: it shows in weight while an example (or the list of them) is open.
  function markCurrent() {
    const trigger = document.getElementById('site-examples');
    if (!trigger) return;
    const here = fileOf(location.href);
    const on = here === ALL.href || EXAMPLES.some((e) => e.href === here);
    if (on) trigger.setAttribute('aria-current', 'true');
    else trigger.removeAttribute('aria-current');
  }

  function setup() {
    const menu = document.querySelector('kakao-menu[data-site-examples]');
    if (menu) {
      menu.setAttribute('list-data', JSON.stringify(menuItems()));
      menu.addEventListener('menu-select', (e) => {
        if (e.detail && e.detail.value === 'debug-bar') {
          setDebugBarEnabled(e.detail.checked);
        }
      });
      markCurrent();
    }
    if (isDebugBarEnabled()) loadDebugBar();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup);
  else setup();
})();
