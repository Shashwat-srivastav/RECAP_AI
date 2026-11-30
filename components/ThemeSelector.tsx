import React, { useMemo, useRef, useState } from 'react';
import { THEMES } from '../constants';
import { RecapData, ThemeId } from '../types';
import { Check, Sparkles, ArrowRight, ChevronLeft } from 'lucide-react';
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
      <div className={`${theme.colors.bg} flex flex-col items-center justify-center gap-2 rounded-lg`} style={box}>
        <Icon size={36} className={theme.colors.accent} />
        <span className={`text-[10px] font-bold uppercase tracking-widest ${theme.colors.secondary}`}>Single page</span>
      </div>
    );
  }
  return (
    <div className="overflow-hidden rounded-lg pointer-events-none select-none shadow-md" style={box} aria-hidden>
      <div style={{ zoom: scale }}>
        <InstagramThemeRenderer data={data} themeId={id} maxSlides={1} compact withStyles={false} />
      </div>
    </div>
  );
};

const ThemeSelector: React.FC<Props> = ({ data, currentTheme, onSelect, onNext, onBack }) => {
  const [filter, setFilter] = useState<Filter>('all');
  const previewRef = useRef<HTMLDivElement>(null);
  const recs = useMemo(() => recommendThemes(data), [data]);
  const current = THEMES.find(t => t.id === currentTheme)!;
  const currentMeta = THEME_META[currentTheme];

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: THEMES.length };
    THEMES.forEach(t => { const cat = THEME_META[t.id].category; c[cat] = (c[cat] || 0) + 1; });
    return c;
  }, []);
  // Carousel themes first; single-page templates last (they're a different format).
  const visible = THEMES
    .filter(t => filter === 'all' || THEME_META[t.id].category === filter)
    .sort((x, y) => Number(!x.isInstagramStyle) - Number(!y.isInstagramStyle));

  const choose = (id: ThemeId) => {
    onSelect(id);
    // On small screens the preview sits above the grid; bring it into view.
    if (window.innerWidth < 1024) previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="max-w-7xl mx-auto animate-fade-in-up pb-32">
      <InstagramThemeStyles />

      <div className="text-center mb-10 px-4">
        <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight mb-2">Step 3: Pick a look</h2>
        <p className="text-gray-500 font-medium">
          We matched 3 styles to your year. Tap any card to preview it with your own recap. You can switch themes later.
        </p>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_440px] gap-8 px-4">
        {/* LEFT: recommendations + browse */}
        <div className="min-w-0 order-2 lg:order-1">
          {/* Made for you */}
          <section className="mb-10">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles size={18} className="text-amber-500" />
              <h3 className="font-bold text-lg text-gray-900">Made for you</h3>
              <span className="text-xs text-gray-400">based on what's in your recap</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {recs.map((r, i) => {
                const t = THEMES.find(x => x.id === r.id)!;
                const selected = currentTheme === r.id;
                return (
                  <button
                    key={r.id}
                    onClick={() => choose(r.id)}
                    className={`text-left rounded-2xl bg-white border p-3 transition-all flex sm:flex-col gap-3 ${
                      selected ? 'border-black ring-2 ring-black shadow-xl' : 'border-gray-200 hover:shadow-lg hover:-translate-y-0.5'
                    }`}
                  >
                    <div className="relative shrink-0 self-center">
                      <LiveThumb data={data} id={r.id} scale={0.36} />
                      {i === 0 && <span className="absolute -top-2 -left-2 bg-amber-400 text-black text-[10px] font-black uppercase px-2 py-0.5 rounded-full shadow">Best match</span>}
                      {selected && <span className="absolute top-2 right-2 bg-black text-white p-1 rounded-full"><Check size={12} strokeWidth={4} /></span>}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-gray-900">{t.name}</div>
                      <div className="text-xs text-gray-500 mb-2">{THEME_META[r.id].vibe}</div>
                      <div className="flex flex-wrap gap-1">
                        {r.reasons.slice(0, 2).map(reason => (
                          <span key={reason} className="text-[11px] bg-amber-50 text-amber-800 border border-amber-200 rounded-full px-2 py-0.5">{reason}</span>
                        ))}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Browse all */}
          <section>
            <div className="flex items-baseline justify-between mb-3">
              <h3 className="font-bold text-lg text-gray-900">Browse all styles</h3>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 mb-4 -mx-1 px-1">
              {(['all', 'anime', 'pop', 'design', 'classic'] as Filter[]).map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`shrink-0 px-3 py-1.5 rounded-full text-sm font-semibold border transition-colors ${
                    filter === f ? 'bg-black text-white border-black' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
                  }`}
                >
                  {f === 'all' ? 'All' : CATEGORY_LABELS[f]} <span className="opacity-60">{counts[f]}</span>
                </button>
              ))}
            </div>
            {filter === 'classic' && (
              <p className="text-xs text-gray-500 mb-3">These make one long page (good for LinkedIn or a portfolio) instead of an Instagram carousel.</p>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
              {visible.map(t => {
                const selected = currentTheme === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => choose(t.id)}
                    title={THEME_META[t.id].bestFor}
                    className={`text-left rounded-xl bg-white border p-2 transition-all ${
                      selected ? 'border-black ring-2 ring-black shadow-lg' : 'border-gray-200 hover:shadow-md hover:-translate-y-0.5'
                    }`}
                  >
                    <div className="relative flex justify-center">
                      <LiveThumb data={data} id={t.id} scale={0.3} />
                      {selected && <span className="absolute top-2 right-2 bg-black text-white p-1 rounded-full"><Check size={12} strokeWidth={4} /></span>}
                    </div>
                    <div className="mt-2 px-1">
                      <div className="font-bold text-sm text-gray-900 leading-tight">{t.name}</div>
                      <div className="text-[11px] text-gray-500">{THEME_META[t.id].vibe}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* RIGHT: live preview of the selected theme (sticky on desktop) */}
        <aside ref={previewRef} className="order-1 lg:order-2 scroll-mt-24">
          <div className="lg:sticky lg:top-24 bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Preview with your recap</div>
                <div className="font-extrabold text-xl text-gray-900 leading-tight">{current.name}</div>
                <div className="text-xs text-gray-500">{currentMeta.bestFor}</div>
              </div>
              <span className={`shrink-0 text-[10px] font-bold uppercase rounded-full px-2 py-1 ${current.isInstagramStyle ? 'bg-pink-100 text-pink-700' : 'bg-gray-100 text-gray-600'}`}>
                {current.isInstagramStyle ? 'Carousel' : 'Single page'}
              </span>
            </div>
            {current.isInstagramStyle ? (
              <>
                <div className="overflow-x-auto rounded-xl bg-gray-900 p-3">
                  <div style={{ zoom: 0.55 }}>
                    <InstagramThemeRenderer key={currentTheme} data={data} themeId={currentTheme} maxSlides={4} compact withStyles={false} />
                  </div>
                </div>
                <div className="text-[11px] text-gray-400 mt-2">Swipe to see more → First 4 slides shown; the full carousel appears on the next step.</div>
              </>
            ) : (
              <div className="rounded-xl bg-gray-50 p-6 text-sm text-gray-600 text-center">
                <current.icon size={40} className="mx-auto mb-3 text-gray-700" />
                {current.description} It renders as one scrolling page, not slides.
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Sticky footer */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-lg border-t border-gray-200 px-4 py-3 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <button onClick={onBack} className="flex items-center gap-1 text-gray-500 hover:text-black font-semibold text-sm">
            <ChevronLeft size={16} /> Back
          </button>
          <div className="hidden sm:block text-sm text-gray-500 truncate">
            Selected: <span className="font-bold text-black">{current.name}</span> · you can change it later
          </div>
          <button
            onClick={onNext}
            className="flex items-center gap-2 bg-black hover:bg-gray-800 text-white px-5 py-3 rounded-lg font-bold text-sm shadow-lg"
          >
            Create my {current.isInstagramStyle ? 'carousel' : 'recap'} <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ThemeSelector;
