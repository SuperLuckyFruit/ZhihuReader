// Keep the page's own catalog intact so turning off the option restores it.
const setAnswerCatalogs = (() => {
  const answers = '.Question-mainColumn .AnswerItem ';
  const scope = answers + '.RichContent-inner';
  const headings = 'h1, h2, h3, h4, h5, h6';
  const entries = new Map();
  const opened = new Set();
  let active = false;
  let focusedHeading = null;
  let scanFrame, layoutFrame, scrollFrame;

  function updateCurrent() {
    scrollFrame = 0;
    if (!opened.size) return;
    const top = readingPosition.topInset();
    for (const { details, list, items } of opened) {
      if (!details.open) continue;
      const previous = list.querySelector('[aria-current]');
      const current = items.findLast(item => item.heading.getBoundingClientRect().top <= top + 2)?.button;
      if (previous === current) continue;
      previous?.removeAttribute('aria-current');
      if (!current) continue;
      current.setAttribute('aria-current', 'location');
      // Scroll only the outline when a long list follows the reading position.
      if (list.scrollHeight > list.clientHeight && !list.matches(':hover')) {
        const bounds = list.getBoundingClientRect();
        const button = current.getBoundingClientRect();
        if (button.top < bounds.top) list.scrollTop += button.top - bounds.top;
        else if (button.bottom > bounds.bottom) list.scrollTop += button.bottom - bounds.bottom;
      }
    }
  }

  function onScroll() {
    if (opened.size && !scrollFrame) scrollFrame = requestAnimationFrame(updateCurrent);
  }

  function watchPosition() {
    if (opened.size) {
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    } else {
      window.removeEventListener('scroll', onScroll);
    }
  }

  // Measure the actual gap, including the site's optional navigation rail.
  // The absolutely positioned track never resizes the answer or its toolbar.
  function layout() {
    layoutFrame = 0;
    if (!entries.size) return;
    const rail = document.querySelector('aside:has(nav a[href$="/column-square"]), .GlobalLeftSideBar, [data-za-detail-view-path-module="LeftSideBar"]');
    const left = Math.max(0, rail?.getBoundingClientRect().right ?? 0);
    const placements = [];
    for (const [inner, entry] of entries) {
      const card = inner.closest('.List-item, .QuestionAnswer-content') ?? inner.closest('.AnswerItem');
      if (!card || !inner.isConnected) continue;
      const body = inner.getBoundingClientRect();
      const edge = card.getBoundingClientRect().left;
      const width = Math.min(244, Math.floor(edge - left - 24));
      placements.push({ entry, width, offset: body.left - edge + 12 });
    }
    const canReturn = document.documentElement.hasAttribute('data-sudu-catalog-return');
    for (const { entry, width, offset } of placements) {
      const { nav } = entry;
      nav.toggleAttribute('data-side', width >= 112);
      nav.style.setProperty('--sudu-toc-width', Math.max(0, width) + 'px');
      nav.style.setProperty('--sudu-toc-offset', offset + 'px');
      showReturnButtons(entry, canReturn && width < 112);
    }
    onScroll();
  }

  function queueLayout() {
    if (entries.size && !layoutFrame) layoutFrame = requestAnimationFrame(layout);
  }

  const resize = new ResizeObserver(queueLayout);

  function create(inner) {
    const nav = document.createElement('nav');
    nav.className = 'sudu-toc';
    nav.setAttribute('aria-label', '回答目录');
    const details = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = '目录';
    const list = document.createElement('ol');
    details.append(summary, list);
    nav.append(details);
    resize.observe(inner);
    return { nav, summary, details, list, items: [] };
  }

  function goTo(target) {
    readingPosition.release();
    target.focus({ preventScroll: true });
    window.scrollBy({
      top: target.getBoundingClientRect().top - readingPosition.topInset(),
      behavior: 'instant'
    });
    onScroll();
  }

  function removeItems(entry) {
    showReturnButtons(entry, false);
    for (const { heading } of entry.items) clearFocus(heading);
  }

  // A side outline stays in view. Only inline outlines need return controls.
  function showReturnButtons(entry, visible) {
    if (entry.returns === visible) return;
    entry.returns = visible;
    for (const item of entry.items) {
      if (!visible) {
        item.back?.remove();
        item.back = null;
        continue;
      }
      const back = document.createElement('button');
      back.className = 'sudu-toc-back';
      back.type = 'button';
      back.setAttribute('aria-label', '返回目录');
      item.heading.append(back);
      item.back = back;
    }
  }

  function onHeadingBlur(event) {
    clearFocus(event.currentTarget);
  }

  function clearFocus(heading) {
    if (heading !== focusedHeading) return;
    focusedHeading = null;
    heading.removeEventListener('blur', onHeadingBlur);
    if (!heading.hasAttribute('data-sudu-heading-focus')) return;
    heading.removeAttribute('data-sudu-heading-focus');
    if (heading.getAttribute('tabindex') === '-1') heading.removeAttribute('tabindex');
  }

  // Most outlines are never opened. Build their list on the first disclosure
  // or a "return to contents" click, then reuse it until the headings change.
  function renderList(entry) {
    if (entry.list.childElementCount) return;
    const list = document.createDocumentFragment();
    for (const item of entry.items) {
      const row = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = item.heading.textContent.trim();
      item.button = button;
      row.append(button);
      list.append(row);
    }
    entry.list.replaceChildren(list);
  }

  function onToggle(event) {
    const details = event.target;
    if (!(details instanceof HTMLDetailsElement) || !details.parentElement?.classList.contains('sudu-toc')) return;
    const entry = entries.get(details.closest('.RichContent-inner'));
    if (entry?.details !== details) return;
    if (details.open) {
      renderList(entry);
      opened.add(entry);
    } else {
      opened.delete(entry);
    }
    watchPosition();
  }

  // Match only controls we created, never a link or button from the answer.
  function onClick(event) {
    const target = event.target;
    if (!(target instanceof HTMLButtonElement)) return;
    const entry = entries.get(target.closest('.RichContent-inner'));
    const item = entry?.items.find(row => row.button === target || row.back === target);
    if (!item) return;
    event.stopPropagation();
    const { heading, back } = item;
    // Background tabs need not receive blur on a programmatic focus change.
    if (focusedHeading) clearFocus(focusedHeading);
    if (target === back) {
      renderList(entry);
      entry.details.open = true;
      goTo(entry.summary);
      item.button.focus({ preventScroll: true });
      item.button.scrollIntoView({ block: 'nearest', container: 'nearest', behavior: 'instant' });
      return;
    }
    if (!heading.hasAttribute('tabindex')) {
      focusedHeading = heading;
      heading.setAttribute('data-sudu-heading-focus', '');
      heading.tabIndex = -1;
      heading.addEventListener('blur', onHeadingBlur);
    }
    goTo(heading);
  }

  function refresh(inner, targets) {
    const entry = entries.get(inner) ?? create(inner);
    entries.set(inner, entry);
    // A streamed answer may announce its outline before the first heading.
    // Reserve exactly the usual space without exposing an empty control.
    entry.nav.inert = !targets.length;
    if (entry.nav.parentNode !== inner) inner.prepend(entry.nav);
    if (entry.items.length === targets.length && entry.items.every(({ heading, button, back }, i) =>
      heading === targets[i] && (!back || back.parentElement === heading) &&
      (!button || button.textContent === heading.textContent.trim()))) return;

    removeItems(entry);
    entry.list.replaceChildren();
    entry.items = targets.map(heading => ({ heading, button: null, back: null }));
    if (entry.details.open) renderList(entry);
  }

  function scan() {
    scanFrame = 0;
    const found = new Set();
    if (active) {
      const streaming = document.readyState !== 'complete';
      const source = streaming
        ? answers + '.RichContent-hasCatalog .RichContent-inner, ' +
          scope + ':has(.Catalog, .RichText [data-into-catalog-status])'
        : scope + ':has(.Catalog)';
      for (const inner of document.querySelectorAll(source)) {
        const all = Array.from(inner.querySelectorAll('.RichText :is(' + headings + ')'))
          .filter(heading => heading.textContent.trim());
        const marked = all.filter(heading => heading.hasAttribute('data-into-catalog-status'));
        if (!all.length && !streaming) continue;
        found.add(inner);
        refresh(inner, marked.length ? marked : all);
      }
    }
    for (const [inner, entry] of entries) {
      if (!found.has(inner)) {
        resize.unobserve(inner);
        opened.delete(entry);
        removeItems(entry);
        entry.nav.remove();
        entries.delete(inner);
      }
    }
    watchPosition();
    layout();
  }

  // React can replace just the text, lazily mount a catalog, or recycle an answer.
  function queueScan() {
    if (!scanFrame) scanFrame = requestAnimationFrame(scan);
  }

  const relevant = '.Catalog, .sudu-toc, aside, ' + headings;
  const earlyRelevant = '.RichContent-hasCatalog, .RichContent-inner, ' + relevant;
  const observer = new MutationObserver(records => {
    if (scanFrame) return;
    const selector = document.readyState === 'complete' ? relevant : earlyRelevant;
    for (const record of records) {
      const target = record.target.nodeType === Node.TEXT_NODE ? record.target.parentElement : record.target;
      if (target?.closest?.('.sudu-toc')) continue;
      if (target?.closest?.(headings) ||
          [...record.addedNodes, ...record.removedNodes].some(node =>
            node.nodeType === Node.ELEMENT_NODE && (node.matches(selector) || node.querySelector(selector)))) {
        queueScan();
        return;
      }
    }
  });

  return enabled => {
    if (enabled === active) {
      if (enabled) queueLayout();
      return;
    }
    active = enabled;
    if (active) {
      observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
      document.addEventListener('toggle', onToggle, true);
      document.addEventListener('click', onClick, true);
      window.addEventListener('resize', queueLayout);
      if (document.readyState !== 'complete') window.addEventListener('load', queueScan, { once: true });
      queueScan();
    } else {
      observer.disconnect();
      document.removeEventListener('toggle', onToggle, true);
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('resize', queueLayout);
      window.removeEventListener('load', queueScan);
      cancelAnimationFrame(scanFrame);
      cancelAnimationFrame(layoutFrame);
      cancelAnimationFrame(scrollFrame);
      layoutFrame = scrollFrame = 0;
      scan();
    }
  };
})();
