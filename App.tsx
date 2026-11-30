import React, { useEffect, useRef, useState } from 'react';
import PromptStep from './components/PromptStep';
import InputStep from './components/InputStep';
import ThemeSelector from './components/ThemeSelector';
import RecapView from './components/RecapView';
import { RecapData, ThemeId, AppStep } from './types';
import { decodeState } from './utils/urlState';
import { recommendThemes } from './utils/recommend';
import { parseRecap } from './utils/parser';
import { SAMPLE_RECAP_JSON } from './utils/sampleData';
import { fetchLink, shortLinksEnabled } from './utils/shortlinks';

const STEPS: { id: AppStep; label: string }[] = [
  { id: AppStep.PROMPT, label: 'Copy prompt' },
  { id: AppStep.INPUT, label: 'Paste reply' },
  { id: AppStep.THEME, label: 'Pick a look' },
  { id: AppStep.RESULT, label: 'Download & share' },
];

// Progress survives refreshes and trips to the AI chat in another tab.
const STORAGE_KEY = 'recap_ai.session.v1';
interface Saved { step: AppStep; text: string; data: RecapData | null; theme: ThemeId; }

const load = (): Saved | null => {
  try { const raw = localStorage.getItem(STORAGE_KEY); return raw ? JSON.parse(raw) : null; } catch { return null; }
};
const save = (s: Saved) => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch { /* private mode: ignore */ } };
const clear = () => { try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ } };

const App: React.FC = () => {
  const saved = useRef(load()).current;
  const [step, setStepState] = useState<AppStep>(saved?.data || saved?.step === AppStep.INPUT ? saved.step : AppStep.PROMPT);
  const [text, setText] = useState(saved?.text ?? '');
  const [recapData, setRecapData] = useState<RecapData | null>(saved?.data ?? null);
  const [theme, setTheme] = useState<ThemeId>(saved?.theme ?? 'spotify');
  const [shared, setShared] = useState(false);
  // Short links (#/r/<name>) load their recap from the link service.
  const [linkLoading, setLinkLoading] = useState<string | null>(null);
  const [linkError, setLinkError] = useState<string | null>(null);

  // Steps are browser history entries, so the phone's Back button works.
  const setStep = (next: AppStep, replace = false) => {
    setStepState(next);
    window.scrollTo({ top: 0 });
    const url = window.location.pathname + window.location.search;
    if (replace) window.history.replaceState({ step: next }, '', url);
    else window.history.pushState({ step: next }, '', url);
  };

  useEffect(() => {
    // Shared link: open straight on the result, don't overwrite the visitor's own session.
    const hash = window.location.hash;
    const short = hash.match(/^#\/r\/([a-z0-9-]{3,32})$/i);
    if (short) {
      const slug = short[1].toLowerCase();
      if (!shortLinksEnabled()) { setLinkError('Short links are not set up on this site yet.'); }
      else {
        setLinkLoading(slug);
        fetchLink(slug)
          .then(({ data, theme: t }) => {
            setRecapData(data);
            setTheme(t);
            setShared(true);
            setStep(AppStep.RESULT, true);
          })
          .catch(err => setLinkError(err?.status === 404 ? 'This recap link does not exist, or its owner deleted it.' : 'Could not load this recap right now. Check your connection and try again.'))
          .finally(() => setLinkLoading(null));
        return;
      }
    }
    if (hash.includes('share=')) {
      const decoded = decodeState(hash.split('share=')[1]);
      if (decoded) {
        setRecapData(decoded.data);
        setTheme(decoded.themeId);
        setShared(true);
        setStep(AppStep.RESULT, true);
        return;
      }
    }
    window.history.replaceState({ step }, '', window.location.pathname + window.location.search);
    const onPop = (e: PopStateEvent) => {
      const s = (e.state?.step as AppStep) || AppStep.PROMPT;
      setStepState(s);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!shared) save({ step, text, data: recapData, theme });
  }, [step, text, recapData, theme, shared]);

  // Guard: never show a step whose data is missing (e.g. old saved state).
  const safeStep = (step === AppStep.THEME || step === AppStep.RESULT) && !recapData ? AppStep.INPUT : step;

  const handleRecapParsed = (data: RecapData) => {
    setRecapData(data);
    const best = recommendThemes(data)[0];
    if (best) setTheme(best.id);
    setStep(AppStep.THEME);
  };

  const handleUseSample = () => {
    setText(SAMPLE_RECAP_JSON);
    handleRecapParsed(parseRecap(SAMPLE_RECAP_JSON));
  };

  const handleReset = () => {
    if (window.confirm('Start over? Your current recap will be cleared from this browser.')) {
      clear();
      setText('');
      setRecapData(null);
      setShared(false);
      setStep(AppStep.PROMPT);
    }
  };

  const currentIndex = STEPS.findIndex(s => s.id === safeStep);
  const canJumpTo = (i: number) => i < currentIndex || (i <= 1) || (i === 2 && !!recapData) || (i === 3 && !!recapData);

  return (
    <div className="min-h-screen relative">
      {/* Top bar: dark steel + green glow (the Doomsday pinch) */}
      <header className="dd-bar sticky top-0 z-40 no-print">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center gap-4">
          <button onClick={() => setStep(AppStep.PROMPT)} className="flex items-center gap-2 shrink-0" aria-label="RECAP_AI home">
            <span className="cx-burst !p-0 w-9 h-9 flex items-center justify-center text-base !text-[#d62828]">R</span>
            <span className="font-['Bangers'] text-2xl tracking-wider text-[#ffd60a] hidden sm:inline">RECAP_AI</span>
          </button>

          <nav aria-label="Progress" className="flex-1 flex justify-end sm:justify-center">
            <ol className="hidden md:flex items-center gap-2">
              {STEPS.map((s, i) => {
                const active = i === currentIndex;
                const done = i < currentIndex;
                return (
                  <li key={s.id} className="flex items-center gap-2">
                    <button
                      disabled={!canJumpTo(i) || shared}
                      onClick={() => setStep(s.id)}
                      aria-current={active ? 'step' : undefined}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-full border-2 text-xs font-bold transition-colors disabled:cursor-default ${
                        active ? 'bg-[#ffd60a] text-black border-black shadow-[0_0_12px_rgba(124,255,160,0.8)]'
                        : done ? 'border-[#7cffa0] text-[#7cffa0] hover:bg-white/10'
                        : 'border-white/25 text-white/60'
                      }`}
                    >
                      <span className="font-['Orbitron']">{done ? '✓' : i + 1}</span> {s.label}
                    </button>
                    {i < STEPS.length - 1 && <span className="w-4 h-0.5 bg-white/25" aria-hidden />}
                  </li>
                );
              })}
            </ol>
            <div className="md:hidden text-right">
              <div className="dd-label">Step {currentIndex + 1} of 4</div>
              <div className="font-['Bangers'] text-lg tracking-wide text-white leading-none">{STEPS[currentIndex].label}</div>
            </div>
          </nav>

          {(recapData || text) && !shared && (
            <button onClick={handleReset} className="hidden sm:inline-flex text-xs font-bold text-white/70 hover:text-white underline underline-offset-4 min-h-[44px] items-center shrink-0">
              Start over
            </button>
          )}
        </div>
        {/* thin progress line for mobile */}
        <div className="md:hidden h-1 bg-white/10">
          <div className="h-full bg-[#7cffa0] shadow-[0_0_8px_#7cffa0] transition-all" style={{ width: `${((currentIndex + 1) / 4) * 100}%` }} />
        </div>
      </header>

      {(linkLoading || linkError) && (
        <div className="max-w-md mx-auto px-4 pt-16 text-center" role="status" aria-live="polite">
          <div className="cx-panel p-6">
            {linkLoading ? (
              <>
                <div className="cx-burst inline-block mb-4 text-2xl animate-pulse">LOADING!</div>
                <p className="font-semibold">Opening <b>{linkLoading}</b>'s recap…</p>
              </>
            ) : (
              <>
                <h1 className="cx-title text-4xl mb-3">Hmm…</h1>
                <p className="font-semibold mb-5">{linkError}</p>
                <button
                  onClick={() => { setLinkError(null); window.history.replaceState({ step: AppStep.PROMPT }, '', window.location.pathname); setStep(AppStep.PROMPT, true); }}
                  className="cx-btn cx-btn-primary"
                >
                  Make your own recap
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {!linkLoading && !linkError && <main className={safeStep === AppStep.RESULT ? '' : 'px-4 pt-8 pb-28 md:pt-12'}>
        {safeStep === AppStep.PROMPT && (
          <PromptStep onNext={() => setStep(AppStep.INPUT)} onUseSample={handleUseSample} />
        )}

        {safeStep === AppStep.INPUT && (
          <InputStep
            text={text}
            onTextChange={setText}
            onNext={handleRecapParsed}
            onBack={() => setStep(AppStep.PROMPT)}
          />
        )}

        {safeStep === AppStep.THEME && recapData && (
          <ThemeSelector
            data={recapData}
            currentTheme={theme}
            onSelect={setTheme}
            onNext={() => setStep(AppStep.RESULT)}
            onBack={() => setStep(AppStep.INPUT)}
          />
        )}

        {safeStep === AppStep.RESULT && recapData && (
          <RecapView
            data={recapData}
            theme={theme}
            onReset={shared ? () => { setShared(false); clear(); setRecapData(null); setStep(AppStep.PROMPT); } : handleReset}
            onBack={() => setStep(AppStep.THEME)}
          />
        )}
      </main>}

      {safeStep === AppStep.PROMPT && (
        <div className="fixed bottom-6 right-6 z-30 hidden lg:block no-print">
          <a
            href="https://www.producthunt.com/products/recap-ai-2?embed=true&utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-recap-ai-2"
            target="_blank"
            rel="noopener noreferrer"
          >
            <img
              src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1054948&theme=light&t=1766989664063"
              alt="Recap AI on Product Hunt"
              width="220"
              height="48"
            />
          </a>
        </div>
      )}
    </div>
  );
};

export default App;
