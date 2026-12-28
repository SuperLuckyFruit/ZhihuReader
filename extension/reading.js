(() => {
  // On a warm reload the page can render before storage resolves. Hold only
  // the affected UI, never wait for the site's load event or store settings
  // in the site's origin. Fail open if storage stalls.
  const earlyRoot = document.documentElement;
  const readingRoute = /^\/(?:(?:follow|hot|column-square|ring-feeds|search|p\/\d+|question\/\d+(?:\/answer\/\d+)?)\/?)?$/;
  let safetyTimer;
  function reveal() {
    clearTimeout(safetyTimer);
    earlyRoot?.removeAttribute('data-sudu-starting');
  }
  if (earlyRoot && readingRoute.test(location.pathname) && document.readyState === 'loading') {
    earlyRoot.setAttribute('data-sudu-starting', '');
    safetyTimer = setTimeout(reveal, 120);
  }

  const noteSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="5" y="3" width="22" height="26" rx="4" fill="#515a60"/><path d="M10 10h12m-12 5h12m-12 5h8" stroke="white" stroke-width="2" stroke-linecap="round"/></svg>';
  const note = document.createElement('link');
  note.rel = 'icon';
  note.type = 'image/svg+xml';
  note.sizes = 'any';
  note.href = 'data:image/svg+xml,' + encodeURIComponent(noteSvg);

  const options = { ...readingDefaults };
  const mutedIcons = new Map();
  const headerSearch = ':is(.AppHeader, .LeanAppHeaderBar, .ColumnPageHeader, .ColumnHeader) .SearchBar';
  let observedHead = null;
  let initialized = false;
  let previousLayout;
  let labelScope = '';

  // Zhihu otherwise lets ArrowDown select an invisible trending query and
  // submits that query even when the visible input is blank.
  function guardEmptySearch(event) {
    if (event.isComposing || event.defaultPrevented || !(event.target instanceof Element)) return;
    const click = event.type === 'click';
    if (click && !event.target.closest('.SearchBar-searchButton')) return;
    if (!click && (!['ArrowDown', 'ArrowUp', 'Enter'].includes(event.key) || !event.target.matches('input'))) return;
    const input = event.target.closest(headerSearch)?.querySelector('input');
    if (!input || input.value.trim()) return;
    event.preventDefault();
    event.stopPropagation();
    if (click) input.focus({ preventScroll: true });
  }

  // Keyboard selection and submission can run on keyup as well as keydown.
  function updateOfficeSearch(root, active) {
    root.toggleAttribute('data-sudu-office-search', active);
    const listen = active ? 'addEventListener' : 'removeEventListener';
    for (const type of ['keydown', 'keyup', 'click']) {
      window[listen](type, guardEmptySearch, true);
    }
  }

  // Only exact labels inside site-owned widgets. The visible copy can change
  // without rewriting React's text, article titles, authors or link targets.
  const projectLabel = '[role="tablist"][aria-label="项目分类"] > button[role="tab"], ' +
    'button[data-square-project-id] > div > div:nth-child(2) > span';
  const profileLabel = '.Profile-sideColumnItemIncludedText > span:first-child, ' +
    '.Profile-sideColumn div:has(> .Profile-sideColumnItemIncludedText) + div > div:only-child';
  const columnLabel = 'main.App-main section:has(> h4:first-child) > div:nth-child(3):last-child > div:first-child';
  const courseLabel = '[class*="index-contactCard-"] > [class*="index-follow-"]';
  const searchLabel = '.SearchResult-AnniversaryActivityWrap .AnniversaryActivity-wrap > div:first-child > div:last-child';

  function markLabel(element) {
    const text = element.textContent.trim();
    let label = '';
    if (labelScope === projectLabel && text === '知乎探索') label = '探索';
    else if (!element.childElementCount) {
      if (labelScope === profileLabel && text === '知乎收录') label = '收录';
      if (labelScope === profileLabel && text === '编辑推荐和知乎圆桌收录') label = '编辑推荐和圆桌收录';
      if (labelScope === columnLabel && text === '知乎影响力') label = '影响力';
      if (labelScope === courseLabel && text === '关于知乎知学堂') label = '关于知学堂';
      if (labelScope === searchLabel && /^在知乎[，,]/.test(text)) label = text.slice(4).trim();
    }
    if (label) element.setAttribute('data-sudu-ui-label', label);
    else element.removeAttribute('data-sudu-ui-label');
  }

  function markWidgets(node) {
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    if (node.matches(labelScope)) markLabel(node);
    if (node.firstElementChild) node.querySelectorAll(labelScope).forEach(markLabel);
  }

  const labelObserver = new MutationObserver(records => {
    for (const record of records) {
      const parent = record.target.nodeType === Node.TEXT_NODE ? record.target.parentElement : record.target;
      if (parent?.matches(labelScope)) markLabel(parent);
      for (const node of record.addedNodes) markWidgets(node);
    }
  });

  function updateLabels(root) {
    const path = location.pathname.replace(/\/$/, '');
    let scope = '';
    if (options.enabled && options.hideLogo && location.hostname !== 'zhuanlan.zhihu.com') {
      if (path === '/project-square') scope = projectLabel;
      else if (path === '/search') scope = searchLabel;
      else if (path === '/education/learning') scope = courseLabel;
      else if (path.startsWith('/people/')) scope = profileLabel;
      else if (path.startsWith('/column/')) scope = columnLabel;
    }
    if (scope === labelScope) return;
    labelObserver.disconnect();
    root.querySelectorAll('[data-sudu-ui-label]').forEach(node => node.removeAttribute('data-sudu-ui-label'));
    labelScope = scope;
    if (scope) {
      markWidgets(root);
      labelObserver.observe(root, { childList: true, subtree: true, characterData: true });
    }
  }

  function updateIcons(head) {
    const active = options.enabled && options.maskIcon;
    // Remove the replacement before re-enabling site candidates in Chromium.
    if (!active) note.remove();
    // Keep the site's nodes in place so changes to href, sizes and type survive toggles.
    for (const [link, originalRel] of mutedIcons) {
      if (link.rel !== 'sudu-muted-icon') {
        mutedIcons.delete(link);
      } else if (!active || !head.contains(link)) {
        link.rel = originalRel;
        mutedIcons.delete(link);
      }
    }
    if (!active) return;
    for (const link of head.querySelectorAll('link[rel~="icon" i]')) {
      if (link === note) continue;
      mutedIcons.set(link, link.rel);
      link.rel = 'sudu-muted-icon';
    }
    if (note.parentNode !== head) head.append(note);
  }

  function updateHead() {
    const head = document.head;
    if (head !== observedHead) {
      headObserver.disconnect();
      observedHead = head;
      if (head) headObserver.observe(head, {
        subtree: true, childList: true,
        attributes: true, attributeFilter: ['rel']
      });
    }
    if (head) updateIcons(head);
  }

  function updatePageAppearance() {
    const root = document.documentElement;
    if (!root) return;
    updateLabels(root);
    const mainSite = location.hostname !== 'zhuanlan.zhihu.com';
    const isHome = mainSite && /^\/(?:(?:follow|hot|column-square|ring-feeds)\/?)?$/.test(location.pathname);
    const isSearch = mainSite && /^\/search\/?$/.test(location.pathname);
    const isQuestion = mainSite &&
      /^\/question\/\d+(?:\/answer\/\d+)?\/?$/.test(location.pathname);
    const isArticle = /^\/p\/\d+\/?$/.test(location.pathname);
    const isLearning = mainSite && /^\/education\/learning\/?$/.test(location.pathname);
    const isAccountPage = /^\/(?:signin|signup|account|inbox|notifications|messages|creator|settings)(?:\/|$)/.test(location.pathname);
    const sidebar = options.enabled && isQuestion ? getQuestionSidebar(options) : 'full';
    const centered = options.centerQuestion && sidebar !== 'full';
    const theme = options.enabled && options.githubStyle && !isAccountPage;
    const readingPage = options.enabled && (isQuestion || isArticle);
    const catalog = options.enabled && isQuestion && options.inlineCatalog;
    const office = options.enabled && options.officeMode && !isAccountPage;
    const hideNav = options.enabled && ((isHome && options.hideHomeNav) || (isSearch && options.hideSearchNav) ||
      (isQuestion && options.hideQuestionNav) || (isArticle && options.hideArticleNav));
    const homeSidebar = options.enabled && isHome && options.hideHomeSidebar;
    const searchSidebar = options.enabled && isSearch && options.hideSearchSidebar;
    const articleSidebar = options.enabled && isArticle && options.hideArticleSidebar;

    const keepPosition = readingPage && options.keepReadingPosition;
    readingPosition.enable(keepPosition);
    root.toggleAttribute('data-sudu-keep-position', keepPosition);
    // Apply the office preset on top of individual choices, without changing
    // their saved values. Account pages keep the site's own controls.
    root.toggleAttribute('data-sudu-office-badges', office && options.officeBadges);
    updateOfficeSearch(root, office && options.officeSearch);
    root.toggleAttribute('data-sudu-office-creator', office && options.officeCreator);
    root.toggleAttribute('data-sudu-office-hot', office && options.officeHot);
    root.toggleAttribute('data-sudu-hide-nav', hideNav);
    root.toggleAttribute('data-sudu-quiet-covers', isLearning && options.enabled && options.hideLogo && options.quietCourseCovers);
    root.toggleAttribute('data-sudu-hide-kanshan', options.enabled && !isAccountPage && options.hideKanshan);
    root.toggleAttribute('data-sudu-hide-sidebar-extras', (isHome || isSearch || isQuestion || isArticle) &&
      options.enabled && options.hideSidebarExtras);
    root.toggleAttribute('data-sudu-hide-home-sidebar', homeSidebar);
    root.toggleAttribute('data-sudu-hide-search-sidebar', searchSidebar);
    const composer = options.enabled && isHome && (options.hideHomeComposer || (office && options.officeComposer));
    root.toggleAttribute('data-sudu-hide-composer', composer);
    root.toggleAttribute('data-sudu-hide-article-sidebar', articleSidebar);
    root.toggleAttribute('data-sudu-hide-question-sidebar', sidebar === 'hidden');
    root.toggleAttribute('data-sudu-compact-question-sidebar', sidebar === 'compact');
    root.toggleAttribute('data-sudu-center-question', centered);
    const width = centered ? getReadingWidth(options) : null;
    if (width) root.style.setProperty('--sudu-reading-width', width + 'px');
    else root.style.removeProperty('--sudu-reading-width');
    root.toggleAttribute('data-sudu-github-style', theme);
    root.toggleAttribute('data-sudu-initial', theme && readingPage && document.readyState !== 'complete');
    root.toggleAttribute('data-sudu-theme-extras', theme && options.extendTheme);
    const size = readingPage ? getReadingSize(options) : 'native';
    if (size === 'native') root.removeAttribute('data-sudu-text-size');
    else root.setAttribute('data-sudu-text-size', size);
    const fold = readingPage && options.foldImages;
    const limit = readingPage && options.limitImageWidth;
    root.toggleAttribute('data-sudu-catalog-return', catalog && options.catalogReturn);
    setImageOptions(fold, readingPage && options.keepImagePosition, limit, fold && options.quickCollapse);
    setAnswerCatalogs(catalog);

    // Zhihu caches the position of sticky controls when a column changes.
    const layout = [theme, hideNav, homeSidebar, searchSidebar, articleSidebar, sidebar, width, size,
      composer, catalog, catalog && options.catalogReturn, keepPosition, fold, limit, office && options.officeCreator].join('/');
    if (previousLayout && previousLayout !== layout) {
      requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
    }
    previousLayout = layout;
  }

  function apply() {
    document.documentElement?.toggleAttribute('data-sudu-hide-logo', options.enabled && options.hideLogo);
    updatePageAppearance();
    updateHead();
  }

  const headObserver = new MutationObserver(updateHead);
  const rootObserver = new MutationObserver(apply);
  window.navigation?.addEventListener('currententrychange', () => {
    if (!initialized) return;
    readingPosition.release();
    updatePageAppearance();
  });
  window.addEventListener('pageshow', () => {
    if (initialized) updatePageAppearance();
  });
  function start() {
    const root = document.documentElement;
    if (!root) return;
    initialized = true;
    rootObserver.observe(root, { childList: true });
    apply();
  }

  // Merge any changes received while the initial storage read is in flight.
  const changed = new Set();
  chrome.storage.onChanged.addListener((entries, area) => {
    if (area !== 'local' || !Object.keys(entries).some(key => Object.hasOwn(readingDefaults, key))) return;
    if (initialized) readingPosition.beforeChange();
    for (const key of Object.keys(readingDefaults)) {
      if (key in entries) {
        if (!initialized) changed.add(key);
        options[key] = entries[key].newValue ?? readingDefaults[key];
      }
    }
    if (initialized) apply();
  });
  async function loadPreferences() {
    let saved;
    try {
      saved = await chrome.storage.local.get(readingDefaults);
    } catch {
      // Leave the original page usable if the extension was just reloaded.
      return;
    }
    for (const key of Object.keys(readingDefaults)) {
      if (!changed.has(key)) options[key] = saved[key];
    }
    changed.clear();
    if (document.documentElement) start();
    else {
      const waitForRoot = new MutationObserver(() => {
        if (!document.documentElement) return;
        waitForRoot.disconnect();
        start();
      });
      waitForRoot.observe(document, { childList: true });
    }
  }
  loadPreferences().finally(reveal);
})();
