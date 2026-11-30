/**
 * Auto-fit for fixed-size Instagram slides (380x650).
 *
 * AI-generated text has unpredictable length, so long content used to spill
 * past slide edges or hide inside scroll areas (which then got cut off in the
 * exported PNG/PDF). For every slide whose text doesn't fit, this scales down
 * font-size, line-height and vertical spacing of its descendants (binary
 * search on a single factor) until all text sits inside its clipping box.
 */

const MIN_SCALE = 0.6; // below this text is unreadable on a phone
const TOLERANCE = 2; // px

type Orig = {
  fontSize: number;
  lineHeight: number | null; // null = 'normal' / unitless handled by font-size
  marginTop: number;
  marginBottom: number;
  paddingTop: number;
  paddingBottom: number;
  rowGap: number | null;
  inline: string; // original inline style attribute (restored on reset)
};

const originals = new WeakMap<HTMLElement, Orig>();
const touched = new Set<HTMLElement>();
const wrapped = new Set<HTMLElement>();

const px = (v: string) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : 0;
};

const hasOwnText = (el: Element) =>
  Array.from(el.childNodes).some(n => n.nodeType === Node.TEXT_NODE && n.textContent?.trim());

/** Decorative absolutely-positioned elements are allowed to bleed. */
const isDecorative = (el: HTMLElement, slide: HTMLElement) => {
  let a: HTMLElement | null = el;
  while (a && a !== slide) {
    const pos = getComputedStyle(a).position;
    if (pos === 'absolute' || pos === 'fixed') return true;
    a = a.parentElement;
  }
  return false;
};

const clipAncestor = (el: HTMLElement, slide: HTMLElement): HTMLElement => {
  let c = el.parentElement;
  while (c && c !== slide) {
    const cs = getComputedStyle(c);
    if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') return c;
    c = c.parentElement;
  }
  return slide;
};

/**
 * Keep content clear of the slide's border: anything whose nearest clipping box
 * is the slide itself must end at least BOTTOM_GAP px inside the border.
 */
const BOTTOM_GAP = 14;

const slideBounds = (slide: HTMLElement) => {
  const r = slide.getBoundingClientRect();
  const cs = getComputedStyle(slide);
  const bottomInset = px(cs.borderBottomWidth) + Math.min(px(cs.paddingBottom), BOTTOM_GAP);
  return {
    left: r.left + px(cs.borderLeftWidth),
    right: r.right - px(cs.borderRightWidth),
    top: r.top,
    bottom: r.bottom - bottomInset,
  };
};

const outside = (r: DOMRect, b: { left: number; right: number; top: number; bottom: number }) =>
  r.bottom - b.bottom > TOLERANCE ||
  b.top - r.top > TOLERANCE ||
  r.right - b.right > TOLERANCE ||
  b.left - r.left > TOLERANCE;

const slideOverflows = (slide: HTMLElement, textEls: HTMLElement[], boxEls: HTMLElement[]) => {
  const sb = slideBounds(slide);
  const check = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return false;
    const clip = clipAncestor(el, slide);
    if (clip === slide) return outside(r, sb);
    // Inside a scroll/clip container: must fit that container and the slide.
    return outside(r, clip.getBoundingClientRect()) || outside(r, sb);
  };
  for (const el of textEls) {
    if (check(el)) return true;
    // Text clamped by its own box (line-clamp / ellipsis) is hidden text too.
    const cs = getComputedStyle(el);
    if (cs.overflowY !== 'visible' && el.scrollHeight - el.clientHeight > TOLERANCE) return true;
    if (cs.overflowX !== 'visible' && el.scrollWidth - el.clientWidth > TOLERANCE) return true;
  }
  // Cards / bars / buttons: their edges must not be cut either.
  for (const el of boxEls) if (check(el)) return true;
  return false;
};

const snapshot = (el: HTMLElement) => {
  if (originals.has(el)) return;
  const cs = getComputedStyle(el);
  const lh = cs.lineHeight;
  originals.set(el, {
    fontSize: px(cs.fontSize),
    lineHeight: lh.endsWith('px') ? px(lh) : null,
    marginTop: px(cs.marginTop),
    marginBottom: px(cs.marginBottom),
    paddingTop: px(cs.paddingTop),
    paddingBottom: px(cs.paddingBottom),
    rowGap: cs.rowGap.endsWith('px') ? px(cs.rowGap) : null,
    inline: el.getAttribute('style') ?? '',
  });
};

const applyScale = (els: HTMLElement[], k: number) => {
  for (const el of els) {
    const o = originals.get(el)!;
    const s = el.style;
    s.fontSize = `${o.fontSize * k}px`;
    if (o.lineHeight !== null) s.lineHeight = `${o.lineHeight * k}px`;
    // Only shrink vertical spacing; never grow, and never touch negative margins.
    if (o.marginTop > 0) s.marginTop = `${o.marginTop * k}px`;
    if (o.marginBottom > 0) s.marginBottom = `${o.marginBottom * k}px`;
    if (o.paddingTop > 0) s.paddingTop = `${o.paddingTop * k}px`;
    if (o.paddingBottom > 0) s.paddingBottom = `${o.paddingBottom * k}px`;
    if (o.rowGap) s.rowGap = `${o.rowGap * k}px`;
  }
};

/** Restore every element we modified to its original inline style. */
export const resetSlides = () => {
  touched.forEach(el => {
    const o = originals.get(el);
    if (o) {
      if (o.inline) el.setAttribute('style', o.inline);
      else el.removeAttribute('style');
    }
    originals.delete(el);
  });
  touched.clear();
  wrapped.forEach(el => el.classList.remove('fit-wrap'));
  wrapped.clear();
};

export const fitSlides = (root: HTMLElement) => {
  resetSlides();
  const slides = Array.from(root.querySelectorAll<HTMLElement>('.slide'));

  for (const slide of slides) {
    // Make sure inner scroll areas start at the top before measuring.
    slide.querySelectorAll<HTMLElement>('*').forEach(e => { if (e.scrollTop) e.scrollTop = 0; });

    const inFlow = Array.from(slide.querySelectorAll<HTMLElement>('*'))
      .filter(el => !(el instanceof SVGElement) && !isDecorative(el, slide) && getComputedStyle(el).visibility !== 'hidden');
    const textEls = inFlow.filter(hasOwnText);
    // Visible boxes (background/border) like cards, bars and buttons.
    const boxEls = inFlow.filter(el => {
      const cs = getComputedStyle(el);
      return px(cs.borderBottomWidth) > 0 || (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent') || cs.backgroundImage !== 'none';
    });
    const overflows = () => slideOverflows(slide, textEls, boxEls);

    if (!overflows()) continue;

    // Scale every in-flow descendant (Tailwind sizes are rem-based, so
    // scaling a parent's font-size alone wouldn't cascade).
    const scalable = Array.from(slide.querySelectorAll<HTMLElement>('*'))
      .filter(el => !(el instanceof SVGElement) && !isDecorative(el, slide));
    scalable.forEach(el => { snapshot(el); touched.add(el); });

    const search = () => {
      let lo = MIN_SCALE, hi = 1, best = MIN_SCALE;
      applyScale(scalable, lo);
      if (overflows()) return false;
      for (let i = 0; i < 7; i++) {
        const mid = (lo + hi) / 2;
        applyScale(scalable, mid);
        if (overflows()) hi = mid;
        else { best = mid; lo = mid; }
      }
      applyScale(scalable, best);
      return true;
    };

    if (!search()) {
      // Shrinking alone wasn't enough (usually one very long word): allow
      // breaking inside words, then search again. CSS clips anything left.
      slide.classList.add('fit-wrap');
      wrapped.add(slide);
      search();
    }
  }
};
