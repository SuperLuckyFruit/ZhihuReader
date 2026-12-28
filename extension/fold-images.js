const setImageOptions = (() => {
  const figures = '.RichContent-inner figure, .QuestionHeader .RichText figure, .QuestionRichText figure, .Post-RichText figure';
  // Keep ownership weak. Detached answers can be collected even when a
  // background tab has suspended its next animation frame.
  const enhanced = new WeakMap();
  const expanded = new Map();
  const dirty = new Set();
  let fold = false;
  let limit = false;
  let pending = 0;
  let startupQueued = false;
  let keepPosition = false;
  let quick = false;
  let stopWatchingViewer;

  // Only track expanded pictures. Short pictures keep their ordinary control
  // below the image, even when only part of it is currently in view.
  function markTall(height, figure) {
    figure.toggleAttribute('data-sudu-image-tall', height > window.innerHeight - 156);
  }

  function measureViewport() {
    expanded.forEach(markTall);
  }

  const measureImages = new ResizeObserver(entries => {
    for (const { target, contentRect } of entries) {
      if (!expanded.has(target)) continue;
      expanded.set(target, contentRect.height);
      markTall(contentRect.height, target);
    }
  });

  function watchHeight(figure, open) {
    if (open && quick) {
      if (!expanded.size) window.addEventListener('resize', measureViewport);
      expanded.set(figure, figure.getBoundingClientRect().height);
      markTall(expanded.get(figure), figure);
      measureImages.observe(figure);
    } else if (expanded.delete(figure)) {
      measureImages.unobserve(figure);
      figure.removeAttribute('data-sudu-image-tall');
      if (!expanded.size) window.removeEventListener('resize', measureViewport);
    }
  }

  function scrollContainer(element) {
    for (let parent = element.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
      if (parent.scrollHeight > parent.clientHeight && /^(auto|scroll|overlay)$/.test(getComputedStyle(parent).overflowY)) return parent;
    }
    return document.scrollingElement;
  }

  function restoreTop(element, previousTop, scroller) {
    const offset = element.getBoundingClientRect().top - previousTop;
    if (Math.abs(offset) >= 0.5) scroller.scrollBy({ top: offset, behavior: 'instant' });
  }

  // Zhihu mounts the full-size image directly under body and may scroll the
  // document while it is open. Let the viewer handle zoom, scroll and dismissal.
  function watchNativeViewer(event) {
    const image = event.target;
    if (!(image instanceof HTMLImageElement) || !image.matches('.zh-lightbox-thumb') ||
        !image.closest(figures) || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    stopWatchingViewer?.();
    const top = image.getBoundingClientRect().top;
    const url = location.href;
    let viewer;
    const observer = new MutationObserver(records => {
      if (viewer?.isConnected) return;
      for (const record of records) {
        const added = Array.from(record.addedNodes).find(node => node instanceof HTMLImageElement &&
          node.parentElement === document.body && node.style.left && node.style.top &&
          getComputedStyle(node).position === 'absolute');
        if (added) {
          viewer = added;
          clearTimeout(timer);
          return;
        }
      }
      if (!viewer) return;
      stop();
      if (location.href === url && image.isConnected && image.getClientRects().length) {
        restoreTop(image, top, document.scrollingElement);
      }
    });
    function stop() {
      clearTimeout(timer);
      observer.disconnect();
      stopWatchingViewer = undefined;
    }
    const timer = setTimeout(stop, 2000);
    stopWatchingViewer = stop;
    observer.observe(document.body, { childList: true });
  }

  function removeFold(figure, button) {
    watchHeight(figure, false);
    button.remove();
    figure.removeAttribute('data-sudu-image-fold');
    figure.removeAttribute('data-sudu-image-open');
    enhanced.delete(figure);
  }

  function toggleFold(event) {
    // A single delegated listener handles newly inserted pictures as well.
    const button = event.target;
    if (!(button instanceof HTMLButtonElement) || !button.classList.contains('sudu-image-toggle')) return;
    const figure = button.parentElement;
    if (enhanced.get(figure) !== button) return;
    event.stopPropagation();
    readingPosition.release();
    const scroller = keepPosition ? scrollContainer(figure) : null;
    let anchor, top;
    if (scroller) {
      const viewportTop = scroller === document.scrollingElement ? 0 :
        Math.max(0, scroller.getBoundingClientRect().top + scroller.clientTop);
      // After scrolling past the top of a picture, keep the control and
      // following paragraph in place. Otherwise keep the start of the image.
      anchor = figure.hasAttribute('data-sudu-image-open') && figure.getBoundingClientRect().top < viewportTop
        ? button : figure;
      top = anchor.getBoundingClientRect().top;
    }
    const open = figure.toggleAttribute('data-sudu-image-open');
    button.setAttribute('aria-expanded', String(open));
    // Keep the text node stable so repeated toggles don't leave discarded
    // children in observers tracking mutations on a long page.
    const label = open ? '收起图片' : '展开图片';
    if (button.firstChild?.nodeType === Node.TEXT_NODE) button.firstChild.data = label;
    else button.textContent = label;
    watchHeight(figure, open);
    if (scroller) restoreTop(anchor, top, scroller);
  }

  function addFold(figure) {
    const button = figure.querySelector(':scope > .sudu-image-toggle') ?? document.createElement('button');
    const open = figure.hasAttribute('data-sudu-image-open');
    button.type = 'button';
    button.className = 'sudu-image-toggle';
    button.textContent = open ? '收起图片' : '展开图片';
    button.setAttribute('aria-expanded', String(open));
    figure.setAttribute('data-sudu-image-fold', '');
    if (button.parentElement !== figure) figure.append(button);
    enhanced.set(figure, button);
    if (open) watchHeight(figure, true);
  }

  function update(figure) {
    const images = figure.isConnected && figure.matches(figures) ? figure.querySelectorAll('img') : [];
    const image = images.length === 1 ? images[0] : null;
    const large = image && ((image.naturalWidth || Number(image.getAttribute('width'))) >= 400 ||
      (image.naturalHeight || Number(image.getAttribute('height'))) >= 300);
    // Zhihu often serves a 720px resource with a much larger width attribute.
    if (limit && large && image.naturalWidth) {
      figure.style.setProperty('--sudu-natural-width', image.naturalWidth + 'px');
      figure.setAttribute('data-sudu-image-size', '');
    } else if (figure.hasAttribute('data-sudu-image-size')) {
      figure.style.removeProperty('--sudu-natural-width');
      figure.removeAttribute('data-sudu-image-size');
    }
    if (fold && large) {
      const button = enhanced.get(figure);
      if (button?.parentElement !== figure) {
        button?.remove();
        addFold(figure);
      }
    } else if (enhanced.has(figure)) {
      removeFold(figure, enhanced.get(figure));
    }
  }

  function flush() {
    pending = 0;
    startupQueued = false;
    for (const figure of dirty) update(figure);
    dirty.clear();
  }

  function queue(figure) {
    if (!figure) return;
    if (!figure.isConnected) {
      dirty.delete(figure);
      if (enhanced.has(figure) || figure.hasAttribute('data-sudu-image-size')) update(figure);
      return;
    }
    dirty.add(figure);
    // During page construction the site can replace an entire answer just
    // before paint. Fold that batch before the first frame, then go back to
    // one pass per animation frame for infinite scrolling.
    if (fold && document.readyState !== 'complete') {
      if (!startupQueued) {
        startupQueued = true;
        queueMicrotask(flush);
      }
      return;
    }
    if (!pending) pending = requestAnimationFrame(flush);
  }

  function handleImageLoad(event) {
    if (event.target instanceof HTMLImageElement) queue(event.target.closest(figures));
  }

  // Only revisit the figures affected by lazy loading and React replacements.
  const observer = new MutationObserver(records => {
    for (const record of records) {
      const inFigure = record.target instanceof Element && record.target.closest(figures);
      if (inFigure && [...record.removedNodes].includes(enhanced.get(inFigure))) queue(inFigure);
      for (const node of [...record.addedNodes, ...record.removedNodes]) {
        if (!(node instanceof Element)) continue;
        if (inFigure && (node.matches('img') || node.querySelector('img'))) queue(inFigure);
        if (node.matches('figure')) queue(node);
        else node.querySelectorAll('figure').forEach(queue);
      }
    }
  });

  return (enabled, preserve, natural, follow) => {
    if (preserve !== keepPosition) {
      keepPosition = preserve;
      if (preserve) document.addEventListener('click', watchNativeViewer, true);
      else {
        document.removeEventListener('click', watchNativeViewer, true);
        stopWatchingViewer?.();
      }
    }
    if (quick !== follow) {
      quick = follow;
      for (const figure of document.querySelectorAll('figure[data-sudu-image-open]')) {
        if (enhanced.has(figure)) watchHeight(figure, true);
      }
    }
    if (fold === enabled && limit === natural) return;
    if (fold !== enabled) {
      const listen = enabled ? 'addEventListener' : 'removeEventListener';
      document[listen]('click', toggleFold, true);
    }
    fold = enabled;
    limit = natural;
    document.querySelectorAll('figure[data-sudu-image-fold], figure[data-sudu-image-size]')
      .forEach(figure => dirty.add(figure));
    if (fold || limit) {
      observer.observe(document, { childList: true, subtree: true });
      document.addEventListener('load', handleImageLoad, true);
      document.querySelectorAll(figures).forEach(figure => dirty.add(figure));
    } else {
      observer.disconnect();
      document.removeEventListener('load', handleImageLoad, true);
    }
    cancelAnimationFrame(pending);
    flush();
  };
})();
