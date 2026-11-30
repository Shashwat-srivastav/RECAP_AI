import React, { useCallback, useRef, useState } from 'react';
import { Copy, Check, ArrowRight, ChevronDown, ExternalLink, Lock, Lightbulb } from 'lucide-react';
import { MASTER_PROMPT } from '../constants';

interface Props {
  onNext: () => void;
  onUseSample: () => void;
}

type CopyState = 'idle' | 'copied' | 'failed';

const AI_CHATS = [
  { name: 'ChatGPT', href: 'https://chatgpt.com/' },
  { name: 'Claude', href: 'https://claude.ai/new' },
  { name: 'Gemini', href: 'https://gemini.google.com/app' },
];

const PROMPT_BOX_ID = 'master-prompt-box';

/** Tiny CSS-only preview of a 3-panel carousel. Decorative. */
const PanelHint: React.FC = () => (
  <div aria-hidden="true" className="flex gap-1.5 shrink-0">
    <div className="cx-panel w-12 h-16 sm:w-14 sm:h-20 flex flex-col justify-end p-1" style={{ boxShadow: '3px 3px 0 var(--blue)' }}>
      <div className="h-1.5 w-3/4 bg-black/80 rounded-sm mb-1" />
      <div className="h-1 w-1/2 bg-black/30 rounded-sm" />
    </div>
    <div className="cx-panel w-12 h-16 sm:w-14 sm:h-20 flex items-center justify-center -translate-y-1" style={{ boxShadow: '3px 3px 0 var(--red)', background: 'var(--yellow)' }}>
      <span className="cx-title text-lg" style={{ textShadow: '1px 1px 0 var(--blue)' }}>2026</span>
    </div>
    <div className="dd-stage w-12 h-16 sm:w-14 sm:h-20 flex flex-col items-center justify-center gap-1" style={{ boxShadow: '3px 3px 0 var(--blue)' }}>
      <span className="dd-dot" />
      <div className="h-1 w-6 rounded-sm" style={{ background: 'var(--glow)' }} />
    </div>
  </div>
);

const PromptStep: React.FC<Props> = ({ onNext, onUseSample }) => {
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const [showPrompt, setShowPrompt] = useState(false);
  const hiddenRef = useRef<HTMLTextAreaElement>(null);

  const fallbackCopy = useCallback((): boolean => {
    const ta = hiddenRef.current;
    if (!ta) return false;
    try {
      ta.focus({ preventScroll: true });
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      const ok = document.execCommand('copy');
      ta.blur();
      return ok;
    } catch {
      return false;
    }
  }, []);

  const copyPrompt = useCallback(async () => {
    let ok = false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(MASTER_PROMPT);
        ok = true;
      } catch {
        ok = fallbackCopy();
      }
    } else {
      ok = fallbackCopy();
    }
    setCopyState(ok ? 'copied' : 'failed');
    if (!ok) setShowPrompt(true);
  }, [fallbackCopy]);

  // Don't preventDefault: the link still opens in a new tab while the copy runs.
  const handleOpenAi = () => {
    if (copyState !== 'copied') void copyPrompt();
  };

  const copied = copyState === 'copied';

  return (
    <div className="max-w-2xl mx-auto w-full pt-5 pb-12 sm:pt-8 animate-fade-in-up">
      {/* Hidden source for the execCommand fallback */}
      <textarea
        ref={hiddenRef}
        value={MASTER_PROMPT}
        readOnly
        aria-hidden="true"
        tabIndex={-1}
        className="fixed top-0 left-0 w-px h-px opacity-0 pointer-events-none"
        style={{ fontSize: 16 }}
      />

      {/* Hero */}
      <header className="flex items-start justify-between gap-4 mb-5">
        <div className="min-w-0">
          <h1 className="cx-title text-[2.1rem] sm:text-5xl mb-2">Your year, as a comic-book carousel</h1>
          <p className="text-[0.95rem] sm:text-base text-gray-700 leading-snug mb-3">
            Your own AI writes up your year, and we turn it into ready-to-post Instagram slides.
          </p>
          <span className="cx-chip">
            <Lock size={12} aria-hidden="true" />
            100% in your browser, nothing uploaded
          </span>
        </div>
        <div className="hidden sm:block pt-2">
          <PanelHint />
        </div>
      </header>

      <div className="space-y-5">
        {/* Step 1 */}
        <section className="cx-panel p-4 sm:p-5" aria-labelledby="step-copy">
          <h2 id="step-copy" className="cx-kicker text-2xl mb-3">1. Copy the prompt</h2>
          <button
            type="button"
            onClick={() => void copyPrompt()}
            className={`cx-btn w-full text-xl ${copied ? 'cx-btn-dark' : 'cx-btn-primary'}`}
            style={{ minHeight: 56 }}
          >
            {copied ? <Check size={20} aria-hidden="true" /> : <Copy size={20} aria-hidden="true" />}
            {copied ? 'Copied! ✓' : 'Copy prompt'}
          </button>

          <div aria-live="polite" role="status">
            {copied && (
              <p className="cx-bubble mt-4 mb-3 text-sm font-semibold">
                Now paste it into your AI chat, then come back with the reply.
              </p>
            )}
            {copyState === 'failed' && (
              <p className="mt-3 text-sm font-semibold text-gray-800">
                Couldn't copy automatically. Select the prompt below and copy it by hand.
              </p>
            )}
          </div>
        </section>

        {/* Step 2 */}
        <section className="cx-panel cx-panel-red p-4 sm:p-5" aria-labelledby="step-open">
          <h2 id="step-open" className="cx-kicker text-2xl mb-3">2. Open your AI</h2>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {AI_CHATS.map((ai) => (
              <a
                key={ai.name}
                href={ai.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleOpenAi}
                className="cx-btn cx-btn-ghost px-2 text-base sm:text-lg"
                aria-label={`Open ${ai.name} in a new tab${copied ? '' : ' (copies the prompt)'}`}
              >
                {ai.name}
                <ExternalLink size={14} aria-hidden="true" className="shrink-0" />
              </a>
            ))}
          </div>
          <p className="mt-3 flex gap-2 text-[0.8rem] leading-snug text-gray-700">
            <Lightbulb size={16} aria-hidden="true" className="shrink-0 mt-0.5 text-yellow-600" />
            <span>
              <strong>Tip:</strong> Works best in a chat that remembers you (e.g. ChatGPT with Memory on). No memory?
              After the prompt, add a few lines about your year.
            </span>
          </p>
        </section>

        {/* Next action, high on the page */}
        <button type="button" onClick={onNext} className="cx-btn cx-btn-primary w-full text-xl" style={{ minHeight: 56 }}>
          I have the AI's reply
          <ArrowRight size={20} aria-hidden="true" />
        </button>

        {/* Prompt disclosure */}
        <div>
          <button
            type="button"
            aria-expanded={showPrompt}
            aria-controls={PROMPT_BOX_ID}
            onClick={() => setShowPrompt((v) => !v)}
            className="cx-link gap-1"
          >
            <ChevronDown
              size={18}
              aria-hidden="true"
              className={`transition-transform ${showPrompt ? 'rotate-180' : ''}`}
            />
            {showPrompt ? 'Hide the prompt' : 'Show the prompt'}
          </button>
          {showPrompt && (
            <div id={PROMPT_BOX_ID} className="dd-stage mt-2 p-3">
              <div className="flex items-center gap-2 mb-2">
                <span className="dd-dot" aria-hidden="true" />
                <span className="dd-label">The prompt</span>
              </div>
              <pre
                tabIndex={0}
                aria-label="Full prompt text"
                className="max-h-[50vh] overflow-auto whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-gray-200 select-text"
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
              >
                {MASTER_PROMPT}
              </pre>
            </div>
          )}
        </div>

        {/* Bottom actions */}
        <div className="pt-2 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button type="button" onClick={onUseSample} className="cx-btn cx-btn-yellow text-lg">
            Just looking? Try with sample data
          </button>
          <button type="button" onClick={onNext} className="cx-btn cx-btn-primary text-lg">
            I have the AI's reply
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default PromptStep;
