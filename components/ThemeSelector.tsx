import React, { useMemo, useRef, useState } from 'react';
import { THEMES } from '../constants';
import { RecapData, ThemeId } from '../types';
import { Check, ArrowRight, ChevronLeft, ChevronDown } from 'lucide-react';
import InstagramThemeRenderer, { InstagramThemeStyles } from './InstagramThemes';
import { CATEGORY_LABELS, THEME_META, ThemeCategory, recommendThemes } from '../utils/recommend';

interface Props {
  data: RecapData;
  currentTheme: ThemeId;
  onSelect: (id: ThemeId) => void;
  onNext: () => void;
  onBack: () => void;
}

type Filter = 'all' | ThemeCategory;

const SLIDE_W = 380;
const SLIDE_H = 650;

/** The user's own cover slide, rendered in a theme and scaled down. */
const LiveThumb: React.FC<{ data: RecapData; id: ThemeId; scale: number }> = ({ data, id, scale }) => {
  const theme = THEMES.find(t => t.id === id)!;
  const box = { width: SLIDE_W * scale, height: SLIDE_H * scale };
  if (!theme.isInstagramStyle) {
    const Icon = theme.icon;
    return (
      <div className={`${theme.colors.bg} flex flex-col items-center justify-center gap-2 rounded border-2 border-black`} style={box}>
        <Icon size={32} className={theme.colors.accent} />
        <span className={`text-[10px] font-bold uppercase tracking-widest ${theme.colors.secondary}`}>One long page</span>
      </div>
    );
  }
  return (
    <div className="overflow-hidden rounded border-2 border-black pointer-events-none select-none" style={box} aria-hidden>
      <div style={{ zoom: scale }}>
        <InstagramThemeRenderer data={data} themeId={id} maxSlides={1} compact withStyles={false} />
      </div>
    </div>
  );
};

const ThemeSelector: React.FC<Props> = ({ data, currentTheme, onSelect, onNext, onBack }) => {
  const [filter, setFilter] = useState<Filter>('all');
  const [showAll, setShowAll] = useState(true);
  const browseRef = useRef<HTMLElement>(null);
  const goBrowse = () => { setShowAll(true); setTimeout(() => browseRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50); };
  const previewRef = useRef<HTMLDivElement>(null);
  const recs = useMemo(() => recommendThemes(data), [data]);
  const recIds = useMemo(() => new Set(recs.map(r => r.id)), [recs]);
  const current = THEMES.find(t => t.id === currentTheme) ?? THEMES[0];
  const currentMeta = THEME_META[current.id];

  // The full list skips the 3 picks already shown above; carousels before single-page templates.
  const browse = THEMES.filter(t => !recIds.has(t.id));
  const counts = useMemo(() => {
    const c: Record<string, number> = { all: browse.length };
    browse.forEach(t => { const cat = THEME_META[t.id].category; c[cat] = (c[cat] || 0) + 1; });
    return c;
  }, [browse]);
  const visible = browse
    .filter(t => filter === 'all' || THEME_META[t.id].category === filter)
    .sort((x, y) => Number(!x.isInstagramStyle) - Number(!y.isInstagramStyle));

  const choose = (id: ThemeId) => {
    onSelect(id);
    // On small screens the preview sits above the list; bring it into view.
    if (window.innerWidth < 1024) previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="max-w-6xl mx-auto animate-fade-in-up">
      <InstagramThemeStyles />

      <div className="text-center mb-8">
        <h1 className="cx-title text-5xl md:text-6xl mb-3">Pick a look</h1>
        <p className="text-gray-700 font-medium max-w-xl mx-auto">
          We matched 3 styles to your year. Tap one to preview it with your own recap. You can switch any time.
        </p>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_420px] gap-8">
        {/* LEFT: picks + browse */}
        <div className="min-w-0 order-2 lg:order-1">
          <section className="mb-8" aria-labelledby="picks-title">
            <div className="mb-4 flex items-center gap-3 flex-wrap">
              <h2 id="picks-title" className="cx-kicker text-2xl">Made for you</h2>
              <span className="cx-caption">Based on what's in your recap</span>
              <button onClick={goBrowse} className="cx-btn cx-btn-yellow !text-base !min-h-[40px] !py-1 sm:ml-auto">
                Browse all {THEMES.length} styles <ChevronDown size={16} />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {recs.map((r, i) => {
                const t = THEMES.find(x => x.id === r.id)!;
                const selected = currentTheme === r.id;
                return (
                  <button
                    key={r.id}
                    onClick={() => choose(r.id)}
                    aria-pressed={selected}
                    className={`text-left bg-white border-[3px] border-black rounded-md p-3 transition-transform flex sm:flex-col gap-3 ${
                      selected ? 'shadow-[6px_6px_0_#d62828] ring-4 ring-[#ffd60a]' : 'shadow-[5px_5px_0_#1c3f94] hover:-translate-y-0.5'
                    }`}
                  >
                    <div className="relative shrink-0 self-center">
                      <LiveThumb data={data} id={r.id} scale={0.34} />
                      {i === 0 && <span className="absolute -top-3 -left-3 cx-burst !py-2 !px-3 text-xs">BEST!</span>}
                      {selected && <span className="absolute top-2 right-2 bg-black text-[#ffd60a] p-1 rounded-full"><Check size={12} strokeWidth={4} /></span>}
                    </div>
                    <div className="min-w-0">
                      <div className="font-['Bangers'] text-xl tracking-wide leading-none">{t.name}</div>
                      <div className="text-xs text-gray-600 mb-2">{THEME_META[r.id].vibe}</div>
                      <div className="flex flex-wrap gap-1">
                        {r.reasons.slice(0, 2).map(reason => (
                          <span key={reason} className="text-[11px] bg-[#fff6c2] border border-black rounded-full px-2 py-0.5 leading-snug">{reason}</span>
                        ))}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section ref={browseRef} aria-labelledby="browse-title" className="scroll-mt-24 border-t-[3px] border-black pt-6">
            <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
              <h2 id="browse-title" className="cx-kicker text-2xl">All styles <span className="text-base text-gray-600">({browse.length} more)</span></h2>
              <button
                onClick={() => setShowAll(v => !v)}
                aria-expanded={showAll}
                className="cx-link !min-h-[40px] text-sm"
              >
                {showAll ? 'Hide' : 'Show'} <ChevronDown size={16} className={showAll ? 'rotate-180' : ''} />
              </button>
            </div>

            {showAll && (
              <>
                <div className="flex gap-2 overflow-x-auto pb-3 mb-3 -mx-1 px-1" role="group" aria-label="Filter styles">
                  {(['all', 'anime', 'pop', 'design', 'classic'] as Filter[]).filter(f => counts[f]).map(f => (
                    <button
                      key={f}
                      onClick={() => setFilter(f)}
                      aria-pressed={filter === f}
                      className={`cx-chip shrink-0 min-h-[40px] !px-4 !text-sm ${filter === f ? '!bg-[#ffd60a]' : ''}`}
                    >
                      {f === 'all' ? 'All' : CATEGORY_LABELS[f]} <span className="opacity-60">{counts[f]}</span>
                    </button>
                  ))}
                </div>
                {filter === 'classic' && (
                  <p className="text-xs text-gray-600 mb-3">These make one long page (good for LinkedIn or a portfolio) instead of Instagram slides.</p>
                )}
                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                  {visible.map(t => {
                    const selected = currentTheme === t.id;
                    return (
                      <button
                        key={t.id}
                        onClick={() => choose(t.id)}
                        aria-pressed={selected}
                        title={THEME_META[t.id].bestFor}
                        className={`text-left bg-white border-[3px] border-black rounded-md p-2 transition-transform ${
                          selected ? 'shadow-[5px_5px_0_#d62828] ring-4 ring-[#ffd60a]' : 'shadow-[4px_4px_0_#1c3f94] hover:-translate-y-0.5'
                        }`}
                      >
                        <div className="relative flex justify-center">
                          <LiveThumb data={data} id={t.id} scale={0.28} />
                          {selected && <span className="absolute top-2 right-2 bg-black text-[#ffd60a] p-1 rounded-full"><Check size={12} strokeWidth={4} /></span>}
                        </div>
                        <div className="mt-2 px-1">
                          <div className="font-bold text-sm leading-tight">{t.name}</div>
                          <div className="text-[11px] text-gray-600">{THEME_META[t.id].vibe}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </section>
        </div>

        {/* RIGHT: live preview of the selected look */}
        <aside ref={previewRef} className="order-1 lg:order-2 min-w-0 scroll-mt-24" aria-live="polite">
          <div className="lg:sticky lg:top-24 cx-panel cx-panel-red p-4">
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="min-w-0">
                <div className="dd-label !text-[#15803d]">Preview with your recap</div>
                <div className="font-['Bangers'] text-3xl tracking-wide leading-none">{current.name}</div>
                <div className="text-xs text-gray-600 mt-1">{currentMeta.bestFor}</div>
              </div>
              <span className="cx-chip shrink-0">{current.isInstagramStyle ? 'Carousel' : 'One page'}</span>
            </div>
            {current.isInstagramStyle ? (
              <>
                <div className="dd-stage !shadow-none overflow-x-auto max-w-full p-3">
                  <div style={{ zoom: 0.5 }}>
                    <InstagramThemeRenderer key={current.id} data={data} themeId={current.id} maxSlides={4} compact withStyles={false} />
                  </div>
                </div>
                <p className="text-[11px] text-gray-600 mt-2">Swipe for more → first 4 slides shown. The full set is on the next step.</p>
              </>
            ) : (
              <div className="rounded border-2 border-dashed border-black/30 p-6 text-sm text-gray-700 text-center">
                <current.icon size={40} className="mx-auto mb-3" />
                {current.description} It makes one scrolling page, not slides.
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Sticky action bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-[#f6ecd2]/95 backdrop-blur border-t-[3px] border-black px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <button onClick={onBack} className="cx-btn cx-btn-ghost !text-base !px-3">
            <ChevronLeft size={18} /> Back
          </button>
          <div className="hidden md:block text-sm truncate">
            Selected: <b>{current.name}</b>
          </div>
          <button onClick={onNext} className="cx-btn cx-btn-primary">
            Create my {current.isInstagramStyle ? 'carousel' : 'page'} <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ThemeSelector;
