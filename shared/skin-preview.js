/*
 * skin-preview.js - this site only, not part of any component and not
 * shipped by tools/vendor.js. Turns a skin on from the address bar, to look
 * at it on the live pages:
 *
 *   ?skin=glass   load shared/skins/glass.css and set data-kakao-skin="glass"
 *                 on <html>; it stays on for the rest of the tab's visit
 *                 (sessionStorage)
 *   ?skin=none    turn it off again
 *
 * The site's own scripts (demo.js, site-nav.js, construction.js) load this
 * file only when the address or the tab asks for a skin. The page is hidden
 * until the skin's stylesheet has loaded, so it does not flash unskinned.
 */
(function () {
  const KEY = 'kakao-skin-preview';
  const param = new URLSearchParams(location.search).get('skin');
  let skin = null;
  try {
    if (param === 'none' || param === '') sessionStorage.removeItem(KEY);
    else if (param) sessionStorage.setItem(KEY, param);
    skin = sessionStorage.getItem(KEY);
  } catch (e) {
    skin = param && param !== 'none' ? param : null;
  }
  if (!skin || !/^[a-z][a-z0-9-]*$/.test(skin)) return;

  const root = document.documentElement;
  if (root.dataset.kakaoSkin === skin) return;
  const base = (document.currentScript && document.currentScript.src) || location.href;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = new URL('skins/' + skin + '.css', base).href;
  root.style.visibility = 'hidden';
  const show = () => { root.style.visibility = ''; };
  link.onload = () => {
    // The site's own boxes (.card in demo.css) take the panels' material.
    document.querySelectorAll('.card').forEach((el) => el.classList.add('kakao-' + skin + '-panel'));
    root.dataset.kakaoSkin = skin;
    show();
    // Cards measure their corners on their own changes; the skin arriving
    // after them is not one, so ask them once more.
    requestAnimationFrame(() => document.querySelectorAll('kakao-card').forEach((c) => c._fitCorners && c._fitCorners()));
  };
  link.onerror = show;
  setTimeout(show, 2000);
  document.head.append(link);
})();
