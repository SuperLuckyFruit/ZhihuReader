// A live DOM position survives reflow without storing text, URLs or history.
const readingPosition = (() => {
  const blocks = 'h1, h2, h3, h4, h5, h6, p, li, pre, blockquote, figure, table';
  const articles = '.Question-mainColumn .AnswerItem .RichText, .Post-Main .Post-RichText';
  let enabled = false;
  let last, held;
  let sampleFrame = 0, restoreFrame = 0, passes = 0, deadline = 0;

  function topInset() {
    return Math.max(84, parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0);
  }

  function mark() {
    if (scrollY < 60 || !document.body) return null;
    const y = topInset() + 9;
    const x = Math.round(innerWidth * 0.41);
    for (const offset of [0, 32, 72]) {
      const hit = document.elementFromPoint(x, y + offset);
      const block = hit?.closest(blocks);
      if (!block?.closest(articles)) continue;
      const box = block.getBoundingClientRect();
      // An anchor inside a long paragraph can move even if its top stays put.
      let target = block;
      if (block.matches('p, li, blockquote, pre') && box.top < y - 20) {
        const point = document.caretPositionFromPoint?.(box.left + 9, y + offset);
        if (point?.offsetNode.nodeType === Node.TEXT_NODE && block.contains(point.offsetNode)) {
          const range = document.createRange();
          range.setStart(point.offsetNode, point.offset);
          range.collapse(true);
          if (range.getBoundingClientRect().height) target = range;
        }
      }
      return { block, target, top: target.getBoundingClientRect().top };
    }
    return null;
  }

  // Keep the exact character across a series of resizes. Re-sampling the
  // first character on the newly wrapped line would drift one line at a time.
  function atMarker() {
    if (!last?.block.isConnected) return false;
    const box = last.target.getBoundingClientRect();
    return box.height && Math.abs(box.top - last.top) < 0.6;
  }

  function sample() {
    if (!enabled || sampleFrame || held) return;
    sampleFrame = requestAnimationFrame(() => {
      sampleFrame = 0;
      if (!held && !atMarker()) last = mark();
    });
  }

  function release() {
    cancelAnimationFrame(restoreFrame);
    reflow.disconnect();
    restoreFrame = 0;
    held = last = null;
    sample();
  }

  function restore() {
    restoreFrame = 0;
    if (!held?.block.isConnected || !held.block.getClientRects().length) return release();
    const box = held.target.getBoundingClientRect();
    const delta = box.top - held.top;
    if (box.height && Math.abs(delta) >= 0.5) {
      window.scrollBy({ top: delta, behavior: 'instant' });
    }
    // The site measures its sticky toolbar and the outline moves on a later frame.
    if (--passes > 0) restoreFrame = requestAnimationFrame(restore);
    else {
      reflow.disconnect();
      last = held;
      held = null;
      if (!atMarker()) sample();
    }
  }

  // The column can keep animating after the resize event. Follow just the
  // current text container until it settles, with a cap for live content.
  const reflow = new ResizeObserver(() => {
    if (held && performance.now() < deadline) passes = 3;
  });

  function preserve() {
    if (!enabled) return;
    if (!held) {
      if (!last) return sample();
      held = last;
      reflow.observe(held.block.closest(articles) ?? held.block);
    }
    deadline = performance.now() + 500;
    passes = 3;
    if (!restoreFrame) restoreFrame = requestAnimationFrame(restore);
  }

  function beforeChange() {
    if (enabled && !held && !atMarker()) last = mark();
    preserve();
  }

  // Reader input always wins over pending resize corrections.
  function interrupt() {
    if (held) release();
  }

  function enable(value) {
    if (value === enabled) return;
    enabled = value;
    const listen = value ? 'addEventListener' : 'removeEventListener';
    window[listen]('scroll', sample, { passive: true });
    window[listen]('resize', preserve);
    for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
      window[listen](type, interrupt, { capture: true, passive: true });
    }
    if (!value) {
      cancelAnimationFrame(sampleFrame);
      sampleFrame = 0;
    }
    release();
  }

  return { enable, beforeChange, topInset, release };
})();
