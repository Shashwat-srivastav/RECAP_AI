/**
 * Splits AI-generated lists across extra slides when they won't fit one
 * 380x650 slide. The budget is in characters of body text (plus a fixed cost
 * per item for bullets/padding); fitSlides() then fine-tunes font size
 * for whatever lands on each slide.
 */

export const SLIDE_BUDGET = 760;   // chars of body text per slide
export const ITEM_OVERHEAD = 60;   // bullet, padding, gap per item
export const MAX_ITEMS = 6;        // never more than this many items per slide

const cost = (s: string) => (s?.length ?? 0) + ITEM_OVERHEAD;

/**
 * Chunk a list by text budget. First finds how many slides a greedy fill needs,
 * then re-splits into that many balanced chunks so no slide is left with one
 * lonely item. Never returns an empty chunk.
 */
export const chunkByBudget = (
  items: string[],
  budget = SLIDE_BUDGET,
  maxItems = MAX_ITEMS
): string[][] => {
  if (items.length === 0) return [];
  let n = 0, used = 0, count = 0;
  for (const item of items) {
    const c = cost(item);
    if (count > 0 && (used + c > budget || count >= maxItems)) { n++; used = 0; count = 0; }
    used += c; count++;
  }
  n++;
  if (n === 1) return [items.slice()];

  const total = items.reduce((s, x) => s + cost(x), 0);
  const target = total / n;
  const pages: string[][] = [];
  let cur: string[] = [];
  let acc = 0;
  items.forEach((item, i) => {
    const remainingItems = items.length - i;
    const remainingPages = n - pages.length;
    // Close the current page once it reaches its share, as long as each later
    // page still gets at least one item.
    if (cur.length > 0 && remainingPages > 1 &&
        (acc + cost(item) / 2 > target || cur.length >= maxItems || remainingItems < remainingPages)) {
      pages.push(cur); cur = []; acc = 0;
    }
    cur.push(item); acc += cost(item);
  });
  if (cur.length) pages.push(cur);
  return pages;
};

export interface TimelinePeriod {
  period: string;
  title: string;
  points: string[];
}

const PERIOD_OVERHEAD = 90; // period label + title
// Two periods may share a slide up to this budget (fitSlides absorbs the rest).
const PAIR_BUDGET = 900;
const MAX_PARTS = 2;        // slides per timeline period
const MAX_LIST_PAGES = 2;   // slides for struggles / SWOT

/**
 * Turns the timeline into slide pages of one or two periods each.
 * A period too long for one slide is split into "(cont.)" parts; two short
 * neighbouring parts share a slide, as the original layout intended.
 */
export const paginateTimeline = (timeline: TimelinePeriod[]): [TimelinePeriod, TimelinePeriod?][] => {
  const parts: { p: TimelinePeriod; cost: number }[] = [];
  for (const t of timeline) {
    // At most MAX_PARTS slides per period; extra points beyond that are dropped
    // (the prompt asks for short output, this only guards against runaway input).
    const chunks = chunkByBudget(t.points, SLIDE_BUDGET - PERIOD_OVERHEAD, 4).slice(0, MAX_PARTS);
    (chunks.length ? chunks : [[]]).forEach((pts, i) => {
      parts.push({
        p: { period: i === 0 ? t.period : `${t.period} (cont.)`, title: t.title, points: pts },
        cost: PERIOD_OVERHEAD + pts.reduce((s, x) => s + cost(x), 0),
      });
    });
  }

  const pages: [TimelinePeriod, TimelinePeriod?][] = [];
  for (let i = 0; i < parts.length; i++) {
    const a = parts[i];
    const b = parts[i + 1];
    // Never put a period and its own "(cont.)" on one slide: that's just one long page.
    const sameperiod = b && b.p.period === `${a.p.period} (cont.)`;
    if (b && !sameperiod && a.cost + b.cost <= PAIR_BUDGET && a.p.points.length + b.p.points.length <= MAX_ITEMS) {
      pages.push([a.p, b.p]);
      i++;
    } else {
      pages.push([a.p]);
    }
  }
  return pages;
};

/** Pairs strengths/weaknesses chunks so each SWOT slide shows a slice of both. */
export const paginateSwot = (strengths: string[], weaknesses: string[]) => {
  const perList = Math.floor(SLIDE_BUDGET * 0.6);
  const s = chunkByBudget(strengths, perList, 4).slice(0, MAX_LIST_PAGES);
  const w = chunkByBudget(weaknesses, perList, 4).slice(0, MAX_LIST_PAGES);
  const n = Math.max(s.length, w.length, 1);
  return Array.from({ length: n }, (_, i) => ({ strengths: s[i] ?? [], weaknesses: w[i] ?? [] }));
};

/** Struggles etc.: paginate but never more than MAX_LIST_PAGES slides. */
export const chunkList = (items: string[]) => chunkByBudget(items).slice(0, MAX_LIST_PAGES);

export const slideNumber = (n: number) => String(n).padStart(2, '0');

/**
 * Shorten one long string for a fixed slide: keep whole sentences while they
 * fit, otherwise cut at a word boundary and add an ellipsis.
 */
export const shortenForSlide = (text: string | undefined, max: number): string => {
  const t = (text ?? '').trim();
  if (t.length <= max) return t;
  const sentences = t.match(/[^.!?]+[.!?]+(\s|$)/g) ?? [];
  let out = '';
  for (const s of sentences) {
    if ((out + s).trim().length > max) break;
    out += s;
  }
  if (out.trim().length >= max * 0.5) return out.trim();
  const cut = t.slice(0, max - 1);
  const atWord = cut.slice(0, Math.max(cut.lastIndexOf(' '), max * 0.6));
  return atWord.replace(/[\s,;:(\-–—]+$/, '') + '…';
};
