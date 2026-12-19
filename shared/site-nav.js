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
      text: 'Selectable table, bulk action bar, segmented status and priority filters, detail sheet with draft saving and nudged toasts, dialogs and a command palette.',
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
  const SELF_URL = document.currentScript ? document.currentScript.src : location.href;
  const ROOT_URL = new URL('../', SELF_URL);
  const rootHref = (rel) => new URL(rel, ROOT_URL).href;
  const SCRIPT_URL = new URL('debug-bar.js', SELF_URL).href;

  const THEME_LIST = JSON.stringify([
    { value: 'light', label: 'Light' }, { value: 'beige', label: 'Beige' }, { value: 'umber', label: 'Umber' },
    { value: 'dark', label: 'Dark' }, { value: 'amoled', label: 'AMOLED' }, { value: 'catppuccin', label: 'Catppuccin' },
    { value: 'forest', label: 'Forest' },
  ]);

  const SITE_LINKS = [
    ['index.html', 'Home'],
    ['components.html', 'Components'],
    null, // Examples menu slot
    ['styleguide.html', 'Style guide'],
    ['tokens.html', 'Main variables'],
    ['changelog.html', 'Changelog'],
  ];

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
    const items = EXAMPLES.slice(0, MENU_MAX).map(({ href, label }) => ({ label, value: href, href: rootHref(href) }));
    if (EXAMPLES.length > MENU_MAX) items.push('-', { label: ALL.label, value: ALL.href, href: rootHref(ALL.href) });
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

  function ensureCss(rel, match) {
    if (document.querySelector(`link[rel="stylesheet"][href*="${match}"]`)) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = rootHref(rel);
    document.head.append(link);
  }

  function ensureScript(rel, match, tagName) {
    if (tagName && customElements.get(tagName)) return;
    if (document.querySelector(`script[src*="${match}"]`)) return;
    const s = document.createElement('script');
    s.src = rootHref(rel);
    s.defer = true;
    document.head.append(s);
  }

  /**
   * Upgrades a minimal page bar (demo.html / construction.html) into the same
   * site-wide header bar used on every top-level page, keeping any start-slot
   * content the page put there.
   */
  function upgradePageBar() {
    const bar = document.querySelector('body > kakao-header-bar');
    if (!bar || bar.hasAttribute('data-site-bar')) return;

    ensureCss('shared/site-shell.css', 'site-shell.css');
    ensureCss('shared/vendor/fontawesome/css/subset.css', 'fontawesome');
    ensureCss('components/button/button.css', 'button.css');
    if (window.kakaoLoader) {
      window.kakaoLoader.load('kakao-header-bar', 'kakao-menu', 'kakao-button', 'kakao-theme-switch').catch(() => {});
    } else {
      ensureScript('components/header-bar/header-bar.js', 'header-bar.js', 'kakao-header-bar');
      ensureScript('components/button/button.js', 'button.js', 'kakao-button');
      ensureScript('components/menu/menu.js', 'menu.js', 'kakao-menu');
      ensureScript('components/theme-switch/theme-switch.js', 'theme-switch.js', 'kakao-theme-switch');
    }
    ensureScript('shared/settings-dialog.js', 'settings-dialog.js');

    const startKeep = Array.from(bar.children).filter((el) => el.getAttribute('slot') === 'start');
    const inComponents = location.pathname.includes('/components/');
    const here = fileOf(location.href);

    bar.setAttribute('nav-label', 'Pages');
    bar.setAttribute('nav-position', 'start');
    bar.setAttribute('data-site-bar', '');

    const frag = document.createDocumentFragment();
    startKeep.forEach((el) => frag.append(el));

    for (const entry of SITE_LINKS) {
      if (!entry) {
        const btn = document.createElement('button');
        btn.setAttribute('slot', 'nav');
        btn.type = 'button';
        btn.id = 'site-examples';
        btn.className = 'site-nav-menu';
        btn.innerHTML = '<span data-text="Examples">Examples</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        const menu = document.createElement('kakao-menu');
        menu.setAttribute('slot', 'nav');
        menu.setAttribute('for', 'site-examples');
        menu.setAttribute('label', 'Examples');
        menu.setAttribute('data-site-examples', '');
        frag.append(btn, menu);
        continue;
      }
      const [rel, text] = entry;
      const a = document.createElement('a');
      a.setAttribute('slot', 'nav');
      a.href = rootHref(rel);
      a.dataset.text = text;
      a.textContent = text;
      if ((rel === 'components.html' && inComponents) || (!inComponents && here === rel)) {
        a.setAttribute('aria-current', 'page');
      }
      frag.append(a);
    }

    const themeBtn = document.createElement('kakao-button');
    themeBtn.setAttribute('slot', 'end');
    themeBtn.className = 'page-theme-menu';
    themeBtn.setAttribute('theme-picker', '');
    themeBtn.setAttribute('label', 'Theme');
    themeBtn.setAttribute('variant', 'secondary');
    themeBtn.setAttribute('size', 'sm');
    themeBtn.setAttribute('show-selected', '');
    themeBtn.setAttribute('list-data', THEME_LIST);

    const gear = document.createElement('button');
    gear.setAttribute('slot', 'end');
    gear.type = 'button';
    gear.className = 'page-icon-link';
    gear.setAttribute('data-settings-open', '');
    gear.setAttribute('aria-haspopup', 'dialog');
    gear.title = 'Settings';
    gear.setAttribute('aria-label', 'Settings');
    gear.innerHTML = '<i class="fas fa-gear" aria-hidden="true"></i>';

    frag.append(themeBtn, gear);
    bar.replaceChildren(frag);
  }

  function setup() {
    upgradePageBar();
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
