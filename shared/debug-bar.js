/**
 * Debug bar — a site-wide developer toolbar example built from kakao-components.
 * ============================================================================
 * Toggled on or off from the "Debug bar" checkbox in the Examples dropdown
 * (shared/site-nav.js), persisted in localStorage so it follows you across the
 * site's pages. Not part of any component.
 *
 * Composes: kakao-badge, kakao-button, kakao-floating-window, kakao-tabs,
 * kakao-tab, kakao-description-list, kakao-breakdown-bar, kakao-table,
 * kakao-color-code, kakao-code, kakao-code-block, kakao-empty-state,
 * kakao-flow. Loaded lazily by site-nav.js; kakao.js loads each tag on use.
 * ============================================================================
 */
(function () {
  'use strict';

  if (window.kakaoDebugBar) return;

  const COLLAPSE_KEY = 'kakao-site-debug-bar-collapsed';
  const THEMES = ['light', 'beige', 'umber', 'dark', 'amoled', 'catppuccin', 'forest'];
  const THEME_LABELS = {
    light: 'Light',
    beige: 'Beige',
    umber: 'Umber',
    dark: 'Dark',
    amoled: 'AMOLED',
    catppuccin: 'Catppuccin',
    forest: 'Forest',
  };
  const WATCHED_EVENTS = [
    'kakao-button-action',
    'kakao-button-select',
    'select-change',
    'slider-change',
    'radio-change',
    'step-change',
    'switch-change',
    'tab-change',
    'segment-select',
    'selection-change',
    'sort-change',
    'chip-action',
    'chip-remove',
    'tag-add',
    'tag-remove',
    'dialog-open',
    'dialog-close',
    'sheet-show',
    'sheet-hidden',
    'menu-select',
    'command-select',
    'toast-show',
    'kakao-theme-change',
  ];
  const CORE_TOKENS = [
    '--kakao-color-page',
    '--kakao-color-bg',
    '--kakao-color-subtle',
    '--kakao-color-subtle-strong',
    '--kakao-color-line',
    '--kakao-color-text',
    '--kakao-color-text-soft',
    '--kakao-color-muted',
    '--kakao-color-primary',
    '--kakao-color-ink',
    '--kakao-color-success',
    '--kakao-color-warning',
    '--kakao-color-danger',
    '--kakao-color-focus',
  ];

  const CSS = `
    .kdbg-host {
      position: fixed;
      inset-inline: 0;
      bottom: 0;
      z-index: 45;
      pointer-events: none;
      padding: 0 max(0.75rem, env(safe-area-inset-right, 0px)) max(0.75rem, env(safe-area-inset-bottom, 0px)) max(0.75rem, env(safe-area-inset-left, 0px));
      display: flex;
      justify-content: flex-start;
    }
    .kdbg-host[data-collapsed] {
      justify-content: flex-end;
    }
    .kdbg-bar {
      pointer-events: auto;
      display: flex;
      align-items: center;
      gap: 0.25rem;
      max-width: 100%;
      padding: 6px;
      border: 1px solid var(--kakao-color-line);
      border-radius: calc(var(--kakao-button-sm-radius, var(--kakao-radius-md, 10px)) + 6px);
      background: var(--kakao-color-bg);
      color: var(--kakao-color-text);
      box-shadow: var(--kakao-shadow-overlay, 0 12px 32px rgba(0, 0, 0, 0.14));
      font: 0.8125rem/1.3 var(--kakao-font-family, system-ui, sans-serif);
      font-variant-numeric: tabular-nums;
      overflow-x: auto;
      scrollbar-width: none;
    }
    .kdbg-bar::-webkit-scrollbar { display: none; }
    .kdbg-items {
      display: flex;
      align-items: center;
      gap: 0.15rem;
      min-width: 0;
    }
    .kdbg-host[data-collapsed] .kdbg-items,
    .kdbg-host[data-collapsed] .kdbg-sep,
    .kdbg-host[data-collapsed] .kdbg-inspect-btn {
      display: none;
    }
    .kdbg-item {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.32rem 0.55rem;
      border: 0;
      border-radius: var(--kakao-radius-sm, 6px);
      background: transparent;
      color: var(--kakao-color-text);
      font: inherit;
      white-space: nowrap;
      cursor: pointer;
      transition: background-color 140ms ease;
    }
    .kdbg-item:hover { background: var(--kakao-color-subtle); }
    .kdbg-item[data-active] {
      background: color-mix(in srgb, var(--kakao-color-primary) 14%, transparent);
      color: var(--kakao-color-primary);
    }
    .kdbg-item[data-active] .kdbg-item-k { color: var(--kakao-color-primary); opacity: 0.85; }
    .kdbg-item[data-active]:hover {
      background: color-mix(in srgb, var(--kakao-color-primary) 20%, transparent);
    }
    .kdbg-item:focus-visible {
      outline: 2px solid var(--kakao-color-focus);
      outline-offset: 1px;
    }
    .kdbg-item-k { color: var(--kakao-color-muted); }
    .kdbg-item-v { font-weight: 600; }
    .kdbg-sep {
      width: 1px;
      height: 1.1rem;
      flex: none;
      margin-inline: 0.15rem;
      background: var(--kakao-color-line);
    }
    .kdbg-actions {
      display: inline-flex;
      align-items: center;
      gap: 0.2rem;
      flex: none;
    }
    .kdbg-brand {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.25rem 0.45rem;
      border: 0;
      border-radius: var(--kakao-radius-sm, 6px);
      background: transparent;
      color: inherit;
      font: inherit;
      cursor: pointer;
    }
    .kdbg-brand:hover { background: var(--kakao-color-subtle); }
    .kdbg-brand:focus-visible {
      outline: 2px solid var(--kakao-color-focus);
      outline-offset: 1px;
    }

    /* Inspector floating window internals */
    .kdbg-win {
      --kakao-floating-window-width: 38rem;
      --kakao-floating-window-max-height: 72dvh;
    }
    .kdbg-win-head {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin: 0;
      font-size: 0.98rem;
    }
    .kdbg-win-footer {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      width: 100%;
    }
    .kdbg-win-footer-spacer { flex: 1; }
    .kdbg-panel { padding-top: 0.25rem; }
    .kdbg-panel[hidden] { display: none; }
    .kdbg-events-toolbar,
    .kdbg-tokens-toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
    }
    .kdbg-tokens-grid {
      display: grid;
      gap: 0.5rem 1rem;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 15.5rem), 1fr));
    }
    .kdbg-token-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      padding: 0.45rem 0.65rem;
      border: 1px solid var(--kakao-color-line);
      border-radius: var(--kakao-radius-sm, 6px);
      background: var(--kakao-color-page);
      font-size: 0.82rem;
    }
    .kdbg-token-name {
      color: var(--kakao-color-text-soft);
      font-family: var(--kakao-font-mono, ui-monospace, monospace);
      font-size: 0.78rem;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .kdbg-muted {
      margin: 0;
      font-size: 0.85rem;
      color: var(--kakao-color-muted);
    }

    /* Temporary highlight pulse when locating a component on the page */
    [data-kdbg-highlight] {
      outline: 2px solid var(--kakao-color-primary) !important;
      outline-offset: 3px !important;
    }
    @media (prefers-reduced-motion: reduce) {
      .kdbg-item, .kdbg-brand { transition: none; }
    }
  `;

  function el(tag, text, attrs = {}) {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    Object.entries(attrs).forEach(([k, v]) => {
      if (v === true) node.setAttribute(k, '');
      else if (v !== false && v != null) node.setAttribute(k, String(v));
    });
    return node;
  }

  function svg(paths) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    node.setAttribute('viewBox', '0 0 16 16');
    node.setAttribute('fill', 'none');
    node.setAttribute('stroke', 'currentColor');
    node.setAttribute('stroke-width', '1.6');
    node.setAttribute('stroke-linecap', 'round');
    node.setAttribute('stroke-linejoin', 'round');
    node.setAttribute('aria-hidden', 'true');
    node.setAttribute('slot', 'icon');
    paths.forEach((d) => {
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', d);
      node.append(p);
    });
    return node;
  }

  function readCollapsed() {
    try { return localStorage.getItem(COLLAPSE_KEY) === '1'; } catch (_) { return false; }
  }
  function saveCollapsed(on) {
    try { localStorage.setItem(COLLAPSE_KEY, on ? '1' : '0'); } catch (_) {}
  }

  function currentTheme() {
    const explicit = document.documentElement.getAttribute('data-kakao-theme');
    if (explicit && THEME_LABELS[explicit]) return explicit;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function navTiming() {
    const entries = performance.getEntriesByType && performance.getEntriesByType('navigation');
    const nav = entries && entries[0];
    if (!nav) return { dcl: null, load: null, ttfb: null };
    const ms = (v) => (Number.isFinite(v) && v > 0 ? Math.round(v) : null);
    return {
      ttfb: ms(nav.responseStart - nav.requestStart),
      dcl: ms(nav.domContentLoadedEventEnd),
      load: ms(nav.loadEventEnd || nav.domComplete),
    };
  }

  function scanPageComponents() {
    const map = new Map();
    const all = document.querySelectorAll('*');
    let domCount = 0;
    for (let i = 0; i < all.length; i++) {
      const node = all[i];
      if (node.closest('[data-kakao-debug-bar]')) continue;
      domCount += 1;
      const tag = node.localName;
      if (!tag.startsWith('kakao-')) continue;
      let entry = map.get(tag);
      if (!entry) {
        const defined = Boolean(customElements.get(tag));
        const shadow = Boolean(node.shadowRoot);
        entry = { tag, count: 0, defined, mode: shadow ? 'Shadow' : 'Light' };
        map.set(tag, entry);
      }
      entry.count += 1;
      if (node.shadowRoot) entry.mode = 'Shadow';
    }
    return { list: Array.from(map.values()), domCount };
  }

  function safeDetail(detail) {
    if (detail === undefined || detail === null) return '';
    try {
      const seen = new WeakSet();
      return JSON.stringify(detail, (_k, v) => {
        if (v instanceof Element) return `<${v.localName}${v.id ? '#' + v.id : ''}>`;
        if (typeof v === 'object' && v !== null) {
          if (seen.has(v)) return '…';
          seen.add(v);
        }
        return v;
      });
    } catch (_) {
      return String(detail);
    }
  }

  let mounted = false;
  let root = null;
  let styleEl = null;
  let win = null;
  let activeTab = 'kdbg-panel-overview';
  let themeObserver = null;
  let domObserver = null;
  let refreshTimer = 0;
  let eventListeners = [];
  let highlightTimer = 0;
  const events = [];

  // UI refs filled on mount
  let ui = null;

  function formatTime(d) {
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }

  function describeTarget(target) {
    if (!target || !target.localName) return 'window';
    return target.id ? `${target.localName}#${target.id}` : target.localName;
  }

  function highlightTag(tag) {
    document.querySelectorAll('[data-kdbg-highlight]').forEach((n) => n.removeAttribute('data-kdbg-highlight'));
    clearTimeout(highlightTimer);
    const matches = Array.from(document.querySelectorAll(tag)).filter((n) => !n.closest('[data-kakao-debug-bar]'));
    if (!matches.length) return;
    matches.forEach((n) => n.setAttribute('data-kdbg-highlight', ''));
    matches[0].scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    highlightTimer = setTimeout(() => {
      matches.forEach((n) => n.removeAttribute('data-kdbg-highlight'));
    }, 2400);
  }

  function updateBar(forceInspector) {
    if (!mounted || !ui) return;
    const theme = currentTheme();
    const { list, domCount } = scanPageComponents();
    const totalInstances = list.reduce((s, item) => s + item.count, 0);
    const timing = navTiming();
    const loadMs = timing.load != null ? timing.load : timing.dcl;

    ui.themeVal.textContent = THEME_LABELS[theme] || theme;
    ui.compVal.textContent = `${list.length} tags · ${totalInstances}`;
    ui.vpVal.textContent = `${window.innerWidth}×${window.innerHeight}`;

    if (loadMs != null) {
      ui.loadBadge.textContent = `${loadMs} ms`;
      ui.loadBadge.setAttribute('tone', loadMs < 300 ? 'success' : loadMs < 1000 ? 'warning' : 'danger');
    } else {
      ui.loadBadge.textContent = 'n/a';
      ui.loadBadge.setAttribute('tone', 'neutral');
    }

    ui.eventsBadge.textContent = String(events.length);
    ui.eventsBadge.setAttribute('tone', events.length > 0 ? 'primary' : 'neutral');

    if (forceInspector || (win && win.isOpen)) {
      updateInspector(theme, list, totalInstances, domCount, timing);
    }
  }

  function updateInspector(theme, list, totalInstances, domCount, timing) {
    if (!ui) return;
    const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const shadowTags = list.filter((i) => i.defined && i.mode === 'Shadow').length;
    const lightTags = list.filter((i) => i.defined && i.mode === 'Light').length;
    const pendingTags = list.filter((i) => !i.defined).length;

    const timingText = [
      timing.ttfb != null ? `TTFB ${timing.ttfb} ms` : null,
      timing.dcl != null ? `DOM ${timing.dcl} ms` : null,
      timing.load != null ? `Load ${timing.load} ms` : null,
    ].filter(Boolean).join(' · ') || 'Unavailable';

    const pagePath = location.pathname.split('/').pop() || 'index.html';
    ui.overviewList.replaceChildren(
      el('dt', 'Page'), el('dd', pagePath),
      el('dt', 'Theme'), el('dd', `${THEME_LABELS[theme] || theme} (${theme})`),
      el('dt', 'Viewport'), el('dd', `${window.innerWidth} × ${window.innerHeight} px · ${window.devicePixelRatio || 1}× DPR`),
      el('dt', 'Input & motion'), el('dd', `${coarse ? 'Touch (coarse)' : 'Mouse (fine)'} · ${reduced ? 'Reduced motion' : 'Standard motion'}`),
      el('dt', 'DOM elements'), el('dd', `${domCount} nodes (${totalInstances} kakao instances across ${list.length} tags)`),
      el('dt', 'Navigation timing'), el('dd', timingText)
    );

    ui.compositionBar.setAttribute('value-text', `${list.length} tags`);
    ui.compositionBar.items = [
      { id: 'shadow', label: 'Shadow DOM', value: shadowTags, tone: 'primary' },
      { id: 'light', label: 'Light DOM', value: lightTags, tone: 'success' },
      { id: 'pending', label: 'Pending', value: pendingTags, tone: 'warning' },
    ];

    ui.compTable.rows = list.map((item) => ({
      id: item.tag,
      tag: item.tag,
      count: item.count,
      mode: item.mode,
      defined: item.defined ? 'Ready' : 'Pending',
      _item: item,
    }));

    renderEventsPanel();
    renderTokensPanel(theme);
  }

  function renderEventsPanel() {
    if (!ui) return;
    ui.eventsCount.textContent = `${events.length} ${events.length === 1 ? 'event' : 'events'} captured on this page.`;
    const empty = events.length === 0;
    ui.eventsEmpty.hidden = !empty;
    ui.eventsLog.hidden = empty;
    if (!empty) {
      ui.eventsLog.text = events.map((ev) => ev.line).join('\n') + '\n';
    }
  }

  function renderTokensPanel(theme) {
    if (!ui) return;
    ui.tokensThemeLabel.textContent = `Active theme: ${THEME_LABELS[theme] || theme}`;
    const styles = getComputedStyle(document.documentElement);
    ui.tokensGrid.replaceChildren(
      ...CORE_TOKENS.map((name) => {
        const val = styles.getPropertyValue(name).trim() || 'unset';
        const row = el('div', null, { class: 'kdbg-token-row' });
        row.append(
          el('span', name.replace('--kakao-color-', ''), { class: 'kdbg-token-name', title: name }),
          el('kakao-color-code', val)
        );
        return row;
      })
    );
  }

  function scheduleRefresh() {
    if (refreshTimer) return;
    refreshTimer = setTimeout(() => {
      refreshTimer = 0;
      updateBar();
    }, 120);
  }

  function syncBarHighlight() {
    if (!ui) return;
    const isOpen = Boolean(win && win.isOpen);
    ui.tabButtons.forEach((btn) => {
      const on = isOpen && btn.dataset.tab === activeTab;
      btn.toggleAttribute('data-active', on);
      if (on) btn.setAttribute('aria-current', 'true');
      else btn.removeAttribute('aria-current');
    });
    if (ui.inspectBtn) {
      ui.inspectBtn.setAttribute('variant', isOpen ? 'primary' : 'secondary');
      ui.inspectBtn.setAttribute('aria-expanded', String(isOpen));
    }
  }

  function openInspector(tabId) {
    if (!win || !ui) return;
    if (tabId) activeTab = tabId;
    const show = () => {
      if (activeTab && typeof ui.tabs.select === 'function') ui.tabs.select(activeTab);
      if (win.minimized) win.minimized = false;
      // Fill the inspector panels before opening so the window measures its real height.
      updateBar(true);
      win.open();
      syncBarHighlight();
    };
    if (window.kakaoLoader && window.kakaoLoader.ready) window.kakaoLoader.ready.then(show);
    else show();
  }

  function applyCollapsed(collapsed) {
    if (!root || !ui) return;
    root.toggleAttribute('data-collapsed', collapsed);
    saveCollapsed(collapsed);
    ui.collapseBtn.setAttribute('aria-label', collapsed ? 'Expand debug bar' : 'Collapse debug bar');
    ui.collapseBtn.setAttribute('title', collapsed ? 'Expand debug bar' : 'Collapse debug bar');
    const icon = ui.collapseBtn.querySelector('svg[slot="icon"]');
    if (icon) {
      icon.replaceWith(svg(collapsed ? ['M10 4L6 8l4 4'] : ['M6 4l4 4-4 4']));
    }
  }

  function cycleTheme() {
    const cur = currentTheme();
    const next = THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length];
    document.documentElement.setAttribute('data-kakao-theme', next);
    try { localStorage.setItem('kakao-theme', next); } catch (_) {}
    window.dispatchEvent(new CustomEvent('kakao-theme-change', { detail: { theme: next } }));
    updateBar();
  }

  function buildUI() {
    styleEl = document.createElement('style');
    styleEl.setAttribute('data-kakao-debug-bar', '');
    styleEl.textContent = CSS;
    document.head.append(styleEl);

    root = el('div', null, { class: 'kdbg-host', 'data-kakao-debug-bar': '' });
    const bar = el('aside', null, { class: 'kdbg-bar', 'aria-label': 'Debug bar' });

    const brand = el('button', null, { type: 'button', class: 'kdbg-brand', title: 'Open debug inspector' });
    brand.append(el('kakao-badge', 'Debug', { tone: 'ink' }));
    brand.addEventListener('click', () => openInspector('kdbg-panel-overview'));

    const items = el('div', null, { class: 'kdbg-items' });
    const tabButtons = [];

    function metric(key, initialVal, tabId) {
      const btn = el('button', null, { type: 'button', class: 'kdbg-item', 'data-tab': tabId });
      const k = el('span', key, { class: 'kdbg-item-k' });
      const v = el('span', initialVal, { class: 'kdbg-item-v' });
      btn.append(k, v);
      btn.addEventListener('click', () => openInspector(tabId));
      items.append(btn);
      tabButtons.push(btn);
      return v;
    }

    const themeVal = metric('Theme', '…', 'kdbg-panel-tokens');
    const compVal = metric('Components', '…', 'kdbg-panel-components');
    const vpVal = metric('Viewport', '…', 'kdbg-panel-overview');

    const loadBtn = el('button', null, { type: 'button', class: 'kdbg-item', 'data-tab': 'kdbg-panel-overview' });
    loadBtn.append(el('span', 'Load', { class: 'kdbg-item-k' }));
    const loadBadge = el('kakao-badge', '…', { tone: 'neutral' });
    loadBtn.append(loadBadge);
    loadBtn.addEventListener('click', () => openInspector('kdbg-panel-overview'));
    items.append(loadBtn);
    tabButtons.push(loadBtn);

    const eventsBtn = el('button', null, { type: 'button', class: 'kdbg-item', 'data-tab': 'kdbg-panel-events' });
    eventsBtn.append(el('span', 'Events', { class: 'kdbg-item-k' }));
    const eventsBadge = el('kakao-badge', '0', { tone: 'neutral' });
    eventsBtn.append(eventsBadge);
    eventsBtn.addEventListener('click', () => openInspector('kdbg-panel-events'));
    items.append(eventsBtn);
    tabButtons.push(eventsBtn);

    const sep = el('span', null, { class: 'kdbg-sep', 'aria-hidden': 'true' });

    const actions = el('div', null, { class: 'kdbg-actions' });
    const inspectBtn = el('kakao-button', null, {
      class: 'kdbg-inspect-btn',
      label: 'Inspect',
      variant: 'secondary',
      size: 'sm',
    });
    inspectBtn.addEventListener('kakao-button-action', () => {
      if (win && win.isOpen && !win.minimized) win.close('toggle');
      else openInspector(activeTab);
    });

    const collapsed = readCollapsed();
    const collapseBtn = el('kakao-button', null, {
      variant: 'ghost',
      size: 'sm',
      'icon-position': 'only',
      'aria-label': collapsed ? 'Expand debug bar' : 'Collapse debug bar',
      title: collapsed ? 'Expand debug bar' : 'Collapse debug bar',
    });
    collapseBtn.append(svg(collapsed ? ['M10 4L6 8l4 4'] : ['M6 4l4 4-4 4']));
    collapseBtn.addEventListener('kakao-button-action', () => applyCollapsed(!root.hasAttribute('data-collapsed')));

    const closeBtn = el('kakao-button', null, {
      variant: 'ghost',
      size: 'sm',
      'icon-position': 'only',
      'aria-label': 'Turn off debug bar',
      title: 'Turn off debug bar',
    });
    closeBtn.append(svg(['M4 4l8 8', 'M12 4l-8 8']));
    closeBtn.addEventListener('kakao-button-action', () => {
      if (window.kakaoSiteDebugBar) window.kakaoSiteDebugBar.setEnabled(false);
      else unmount();
    });

    actions.append(inspectBtn, collapseBtn, closeBtn);
    bar.append(brand, items, sep, actions);
    root.append(bar);

    // Draggable, persistent floating inspector window
    win = el('kakao-floating-window', null, {
      class: 'kdbg-win',
      resizable: true,
      minimizable: true,
      placement: 'bottom-end',
      persist: 'kakao-site-debug-window',
      label: 'Debug inspector',
      'data-kakao-debug-bar': '',
    });

    const winHead = el('h2', null, { slot: 'header', class: 'kdbg-win-head' });
    winHead.append(el('kakao-badge', 'Debug', { tone: 'ink' }), el('span', 'Page inspector'));

    const winBody = el('kakao-flow', null, { gap: 'md' });
    const tabs = el('kakao-tabs');
    tabs.append(
      el('kakao-tab', 'Overview', { selected: true, controls: 'kdbg-panel-overview' }),
      el('kakao-tab', 'Components', { controls: 'kdbg-panel-components' }),
      el('kakao-tab', 'Events', { controls: 'kdbg-panel-events' }),
      el('kakao-tab', 'Tokens', { controls: 'kdbg-panel-tokens' })
    );
    tabs.addEventListener('tab-change', (e) => {
      if (e.detail && e.detail.controls) {
        activeTab = e.detail.controls;
        syncBarHighlight();
      }
    });

    // Overview panel
    const panelOverview = el('section', null, { id: 'kdbg-panel-overview', class: 'kdbg-panel' });
    const overviewFlow = el('kakao-flow', null, { gap: 'md' });
    const compositionBar = el('kakao-breakdown-bar', null, {
      label: 'Component breakdown',
      size: 'sm',
      'show-value': true,
      format: 'both',
    });
    const overviewList = el('kakao-description-list', null, { dividers: true, size: 'sm' });
    overviewFlow.append(compositionBar, overviewList);
    panelOverview.append(overviewFlow);

    // Components panel
    const panelComponents = el('section', null, { id: 'kdbg-panel-components', class: 'kdbg-panel', hidden: true });
    const compTable = el('kakao-table', null, { dense: true, sort: '-count', label: 'Components on this page' });
    panelComponents.append(compTable);

    // Events panel
    const panelEvents = el('section', null, { id: 'kdbg-panel-events', class: 'kdbg-panel', hidden: true });
    const eventsFlow = el('kakao-flow', null, { gap: 'sm' });
    const eventsToolbar = el('div', null, { class: 'kdbg-events-toolbar' });
    const eventsCount = el('p', '0 events captured on this page.', { class: 'kdbg-muted' });
    const clearEventsBtn = el('kakao-button', null, { label: 'Clear log', variant: 'ghost', size: 'sm' });
    clearEventsBtn.addEventListener('kakao-button-action', () => {
      events.length = 0;
      renderEventsPanel();
      updateBar();
    });
    eventsToolbar.append(eventsCount, clearEventsBtn);
    const eventsEmpty = el('kakao-empty-state', null, {
      size: 'sm',
      heading: 'No events yet',
      message: 'Interact with any component on the page to see its events appear here live.',
    });
    const eventsLog = el('kakao-code-block', null, {
      mode: 'log',
      label: 'Captured events',
      'max-height': '16rem',
      hidden: true,
    });
    eventsFlow.append(eventsToolbar, eventsEmpty, eventsLog);
    panelEvents.append(eventsFlow);

    // Tokens panel
    const panelTokens = el('section', null, { id: 'kdbg-panel-tokens', class: 'kdbg-panel', hidden: true });
    const tokensFlow = el('kakao-flow', null, { gap: 'sm' });
    const tokensToolbar = el('div', null, { class: 'kdbg-tokens-toolbar' });
    const tokensThemeLabel = el('p', 'Active theme', { class: 'kdbg-muted' });
    const cycleBtn = el('kakao-button', null, { label: 'Next theme', variant: 'secondary', size: 'sm' });
    cycleBtn.addEventListener('kakao-button-action', cycleTheme);
    tokensToolbar.append(tokensThemeLabel, cycleBtn);
    const tokensGrid = el('div', null, { class: 'kdbg-tokens-grid' });
    tokensFlow.append(tokensToolbar, tokensGrid);
    panelTokens.append(tokensFlow);

    winBody.append(tabs, panelOverview, panelComponents, panelEvents, panelTokens);

    const winFooter = el('div', null, { slot: 'footer', class: 'kdbg-win-footer' });
    const resetPosBtn = el('kakao-button', null, { label: 'Reset position', variant: 'ghost', size: 'sm' });
    resetPosBtn.addEventListener('kakao-button-action', () => win.resetPosition());
    const doneBtn = el('kakao-button', null, { label: 'Close', variant: 'secondary', size: 'sm', 'data-close': 'close' });
    winFooter.append(resetPosBtn, el('span', null, { class: 'kdbg-win-footer-spacer' }), doneBtn);

    win.append(winHead, winBody, winFooter);
    win.addEventListener('window-open', () => {
      syncBarHighlight();
      updateBar();
    });
    win.addEventListener('window-close', syncBarHighlight);
    document.body.append(root, win);

    ui = {
      themeVal,
      compVal,
      vpVal,
      loadBadge,
      eventsBadge,
      tabButtons,
      inspectBtn,
      collapseBtn,
      tabs,
      compositionBar,
      overviewList,
      compTable,
      eventsCount,
      eventsEmpty,
      eventsLog,
      tokensThemeLabel,
      tokensGrid,
    };

    if (collapsed) root.setAttribute('data-collapsed', '');

    // Configure component table columns once kakao-table is defined.
    const wireTable = () => {
      if (!ui || !ui.compTable) return;
      ui.compTable.columns = [
        {
          key: 'tag',
          label: 'Tag',
          sortable: true,
          render: (_v, row) => el('kakao-code', `<${row._item.tag}>`),
        },
        { key: 'count', label: 'Count', type: 'number', sortable: true },
        {
          key: 'mode',
          label: 'DOM',
          sortable: true,
          render: (_v, row) => el('kakao-badge', row._item.mode, { tone: row._item.mode === 'Shadow' ? 'primary' : 'success' }),
        },
        {
          key: 'defined',
          label: 'State',
          sortable: true,
          render: (_v, row) => el('kakao-badge', row._item.defined ? 'Ready' : 'Pending', { tone: row._item.defined ? 'success' : 'warning' }),
        },
        {
          key: 'locate',
          label: 'Locate',
          hideLabel: true,
          render: (_v, row) => {
            const btn = el('kakao-button', null, { label: 'Highlight', variant: 'ghost', size: 'sm' });
            btn.addEventListener('kakao-button-action', () => highlightTag(row._item.tag));
            return btn;
          },
        },
      ];
      updateBar();
    };

    if (window.kakaoLoader && window.kakaoLoader.load) {
      window.kakaoLoader.load('kakao-table').then(wireTable);
    } else {
      customElements.whenDefined('kakao-table').then(wireTable);
    }
  }

  function startListeners() {
    window.addEventListener('resize', scheduleRefresh, { passive: true });
    themeObserver = new MutationObserver(scheduleRefresh);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-kakao-theme'] });
    domObserver = new MutationObserver((records) => {
      const relevant = records.some((r) => !(r.target instanceof Element && r.target.closest('[data-kakao-debug-bar]')));
      if (relevant) scheduleRefresh();
    });
    domObserver.observe(document.body, { childList: true, subtree: true });

    eventListeners = WATCHED_EVENTS.map((name) => {
      const handler = (e) => {
        if (e.target instanceof Element && e.target.closest('[data-kakao-debug-bar]')) return;
        const stamp = formatTime(new Date());
        const target = describeTarget(e.target);
        const detail = safeDetail(e.detail);
        const line = detail ? `[${stamp}] ${name}  ${target}  ${detail}` : `[${stamp}] ${name}  ${target}`;
        events.push({ name, target, line });
        if (events.length > 200) events.shift();
        if (ui && ui.eventsLog && win && win.isOpen) {
          ui.eventsEmpty.hidden = true;
          ui.eventsLog.hidden = false;
          ui.eventsLog.append(line + '\n');
          ui.eventsCount.textContent = `${events.length} ${events.length === 1 ? 'event' : 'events'} captured on this page.`;
        }
        if (ui && ui.eventsBadge) {
          ui.eventsBadge.textContent = String(events.length);
          ui.eventsBadge.setAttribute('tone', 'primary');
        }
      };
      document.addEventListener(name, handler, true);
      return [name, handler];
    });
  }

  function stopListeners() {
    window.removeEventListener('resize', scheduleRefresh);
    if (themeObserver) { themeObserver.disconnect(); themeObserver = null; }
    if (domObserver) { domObserver.disconnect(); domObserver = null; }
    clearTimeout(refreshTimer);
    refreshTimer = 0;
    clearTimeout(highlightTimer);
    eventListeners.forEach(([name, handler]) => document.removeEventListener(name, handler, true));
    eventListeners = [];
    document.querySelectorAll('[data-kdbg-highlight]').forEach((n) => n.removeAttribute('data-kdbg-highlight'));
  }

  function mount() {
    if (mounted) return;
    mounted = true;
    buildUI();
    startListeners();
    updateBar();
  }

  function unmount() {
    if (!mounted) return;
    mounted = false;
    stopListeners();
    if (win) { win.remove(); win = null; }
    if (root) { root.remove(); root = null; }
    if (styleEl) { styleEl.remove(); styleEl = null; }
    ui = null;
  }

  window.kakaoDebugBar = { mount, unmount, isMounted: () => mounted };

  // Auto-mount if site-nav requested it and it's currently enabled.
  if (!window.kakaoSiteDebugBar || window.kakaoSiteDebugBar.isEnabled()) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
    else mount();
  }
})();
