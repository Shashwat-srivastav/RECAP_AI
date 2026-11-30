import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ClipboardPaste, Circle, AlertTriangle } from 'lucide-react';
import { analyzeRecap, RecapCheck } from '../utils/parser';
import { RecapData } from '../types';

interface Props {
  text: string;
  onTextChange: (t: string) => void;
  onNext: (data: RecapData) => void;
  onBack: () => void;
}

const EMPTY: RecapCheck = { ok: false, data: null, found: [], missing: [] };
const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

const InputStep: React.FC<Props> = ({ text, onTextChange, onNext, onBack }) => {
  const [check, setCheck] = useState<RecapCheck>(() => (text.trim() ? analyzeRecap(text) : EMPTY));
  const [pending, setPending] = useState(false);
  const [pasteHint, setPasteHint] = useState<string | null>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);

  // Debounced live check
  useEffect(() => {
    if (!text.trim()) {
      setCheck(EMPTY);
      setPending(false);
      return;
    }
    setPending(true);
    const id = window.setTimeout(() => {
      setCheck(analyzeRecap(text));
      setPending(false);
    }, 300);
    return () => window.clearTimeout(id);
  }, [text]);

  const handlePaste = async () => {
    setPasteHint(null);
    try {
      if (!navigator.clipboard?.readText) throw new Error('unsupported');
      const clip = await navigator.clipboard.readText();
      if (!clip.trim()) {
        setPasteHint('Your clipboard looks empty. Go back to your AI chat and copy its whole reply first.');
        return;
      }
      onTextChange(clip);
    } catch {
      setPasteHint(
        `Your browser blocked the paste button. Tap the box below, then long-press and choose Paste, or press ${isMac ? '⌘' : 'Ctrl'}+V.`,
      );
      areaRef.current?.focus();
    }
  };

  const handleClear = () => {
    onTextChange('');
    setPasteHint(null);
    areaRef.current?.focus();
  };

  const isEmpty = !text.trim();
  const canGo = check.ok && !!check.data && !pending;

  return (
    <div className="max-w-3xl mx-auto w-full animate-fade-in-up py-6 sm:py-10">
      <header className="mb-5">
        <span className="cx-caption">Step 2: paste</span>
        <h2 className="cx-title text-4xl sm:text-5xl mt-3">Paste the AI's reply</h2>
        <p className="mt-3 text-base text-gray-700 font-medium max-w-xl">
          Copy everything the AI answered and paste it below. We'll check it for you.
        </p>
      </header>

      <button
        type="button"
        onClick={handlePaste}
        className="cx-btn cx-btn-yellow w-full sm:w-auto text-lg"
      >
        <ClipboardPaste size={20} aria-hidden="true" />
        Paste from clipboard
      </button>
      {pasteHint && (
        <p role="status" className="cx-bubble mt-4 mb-2 text-sm font-semibold text-gray-900">
          {pasteHint}
        </p>
      )}

      <div className="mt-5">
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="recap-input" className="cx-kicker text-lg">
            Your AI's reply
          </label>
          {!isEmpty && (
            <button type="button" onClick={handleClear} className="cx-link text-sm px-1">
              Clear
            </button>
          )}
        </div>
        <textarea
          id="recap-input"
          ref={areaRef}
          aria-label="Paste the AI's full reply here"
          aria-describedby="scan-result"
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          placeholder={'Paste here. It should start with { and end with }'}
          className="cx-input mt-2 block h-[40vh] min-h-[220px] md:h-[55vh] resize-y leading-relaxed text-gray-900"
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
        />
      </div>

      <section
        id="scan-result"
        className="dd-stage mt-6 p-4 sm:p-5 text-[#e8efe6]"
        aria-live="polite"
        aria-atomic="true"
      >
        <div className="flex items-center gap-2 mb-3">
          <span className="dd-dot" aria-hidden="true" />
          <h3 className="dd-label">Scan result</h3>
          {pending && <span className="dd-label opacity-60 ml-auto">Checking…</span>}
        </div>

        {isEmpty ? (
          <p className="text-sm opacity-80">Waiting for your paste…</p>
        ) : pending && check === EMPTY ? (
          <p className="text-sm opacity-80">Checking your paste…</p>
        ) : (
          <>
            {check.ok ? (
              <p className="font-bold text-[color:var(--glow)] mb-3">
                Found your recap. Here's what we'll use:
              </p>
            ) : (
              check.error && (
                <p className="flex items-start gap-2 text-sm font-semibold text-[#ffd6d6] mb-3">
                  <AlertTriangle size={18} className="shrink-0 mt-0.5 text-[#ff8a8a]" aria-hidden="true" />
                  <span>{check.error}</span>
                </p>
              )
            )}

            {check.found.length > 0 && (
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-sm" aria-label="Found">
                {check.found.map((f) => (
                  <li key={f} className="flex items-center gap-2 font-semibold text-[color:var(--glow)]">
                    <Check size={16} strokeWidth={3} aria-hidden="true" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            )}

            {check.missing.length > 0 && check.found.length > 0 && (
              <div className="mt-3 pt-3 border-t border-white/10">
                <p className="text-xs opacity-60 mb-1.5">
                  Not in this reply:
                </p>
                <ul className="flex flex-wrap gap-x-3 gap-y-1 text-xs opacity-60" aria-label="Not found">
                  {check.missing.map((m) => (
                    <li key={m} className="flex items-center gap-1">
                      <Circle size={8} aria-hidden="true" />
                      {m}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </section>

      <div className="mt-8 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
        <button type="button" onClick={onBack} className="cx-btn cx-btn-ghost w-full sm:w-auto">
          <ArrowLeft size={18} aria-hidden="true" />
          Back to prompt
        </button>
        <button
          type="button"
          onClick={() => check.ok && check.data && onNext(check.data)}
          disabled={!canGo}
          className="cx-btn cx-btn-primary w-full sm:w-auto text-lg"
        >
          Looks good: pick a look
          <ArrowRight size={20} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

export default InputStep;
