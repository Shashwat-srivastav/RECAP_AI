
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { RecapData, ThemeId } from '../types';
import { THEMES } from '../constants';
import { MinimalTemplate, CyberpunkTemplate, JournalTemplate, CorporateTemplate } from './RecapTemplates';
import InstagramThemeRenderer from './InstagramThemes';
import ShareLinkPanel from './ShareLinkPanel';
import {
  ArrowLeft, ChevronLeft, ChevronRight, RotateCcw, Share2, Download, FileText, Link as LinkIcon,
  Loader2, Check, AlertTriangle, Image as ImageIcon, ShieldAlert, X, ExternalLink,
} from 'lucide-react';
import {
  renderSlides, renderPage, saveBlob, dataUrlToBlob, buildZip, buildPdf, canShareFiles,
  frameImages, ExportFormat, SLIDE_W, SLIDE_H, Progress,
  detectPlatform, downloadImages, saveViaShareSheet, openInstagram, openInstagramWeb,
} from '../utils/exporter';

interface Props {
  data: RecapData;
  theme: ThemeId;
  onReset: () => void;
  onBack: () => void;
}

type Action = 'instagram' | 'zip' | 'pdf' | 'png';
type Status =
  | { kind: 'idle' }
  | { kind: 'busy'; msg: string; pct: number }
  | { kind: 'success'; msg: string }
  | { kind: 'info'; msg: string }
  | { kind: 'error'; msg: string };

const FORMATS: { id: ExportFormat; label: string; sub: string; ratio: string; note: string }[] = [
  { id: 'post', label: 'Post', sub: 'Instagram 4:5', ratio: '4 / 5', note: 'Post: fits the Instagram feed without cropping (1080×1350).' },
  { id: 'story', label: 'Story', sub: '9:16', ratio: '9 / 16', note: 'Story: full screen for Stories and Reels (1080×1920).' },
  { id: 'original', label: 'Original', sub: 'As designed', ratio: `${SLIDE_W} / ${SLIDE_H}`, note: 'Original: the slide as designed. The Instagram feed will crop its top and bottom.' },
];

const ZIP_NAME = 'year-recap-slides.zip';
const PDF_NAME = 'year-recap.pdf';
const PNG_NAME = 'year-recap.png';

/* Scoped rules for the carousel stage: snap each slide, centre the first and last. */
const STAGE_CSS = `
.rv-scroller { scrollbar-width: thin; scrollbar-color: #7cffa0 transparent; overscroll-behavior-x: contain; }
.rv-scroller .carousel-container { padding: 28px calc(50% - ${SLIDE_W / 2}px) 36px !important; gap: 32px !important; }
.rv-scroller .slide { scroll-snap-align: center; }
.rv-scroller:focus-visible { outline: 3px solid #7cffa0; outline-offset: -3px; }
`;

const RecapView: React.FC<Props> = ({ data, theme, onReset, onBack }) => {
  const printRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);

  const currentThemeConfig = THEMES.find(t => t.id === theme);
  const isInstagram = !!currentThemeConfig?.isInstagramStyle;

  const getTemplate = () => {
    if (isInstagram) {
      return <InstagramThemeRenderer data={data} themeId={theme} />;
    }

    switch (theme) {
      case 'minimal': return <MinimalTemplate data={data} />;
      case 'cyberpunk': return <CyberpunkTemplate data={data} />;
      case 'journal': return <JournalTemplate data={data} />;
      case 'corporate': return <CorporateTemplate data={data} />;
      default: return <MinimalTemplate data={data} />;
    }
  };

  /* ---------------- carousel stage ---------------- */
  const [zoom, setZoom] = useState(1);
  const [count, setCount] = useState(0);
  const [active, setActive] = useState(0);
  const [swiped, setSwiped] = useState(false);

  // Fit one whole slide (plus its offset shadow) into the stage width and the viewport height.
  useLayoutEffect(() => {
    if (!isInstagram) return;
    const el = scrollerRef.current;
    if (!el) return;
    const fit = () => {
      const byWidth = (el.clientWidth - 40) / (SLIDE_W + 10);
      const byHeight = (window.innerHeight - (window.innerWidth >= 768 ? 330 : 300)) / (SLIDE_H + 64);
      setZoom(Math.max(0.5, Math.min(1, byWidth, Math.max(byHeight, 0.72))));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    window.addEventListener('resize', fit);
    return () => { ro.disconnect(); window.removeEventListener('resize', fit); };
  }, [isInstagram]);

  const slidesEls = (): HTMLElement[] => (printRef.current ? Array.from(printRef.current.querySelectorAll<HTMLElement>('.slide')) : []);

  useEffect(() => {
    if (!isInstagram) return;
    const n = slidesEls().length;
    setCount(n);
    setActive(0);
    scrollerRef.current?.scrollTo({ left: 0 });
  }, [data, theme, isInstagram]);

  // While a button-driven smooth scroll runs, keep the target slide as "active".
  const lockUntil = useRef(0);
  const measureActive = useCallback(() => {
    const sc = scrollerRef.current;
    if (!sc) return;
    if (sc.scrollLeft > 24) setSwiped(true);
    if (Date.now() < lockUntil.current) return;
    const mid = sc.getBoundingClientRect().left + sc.clientWidth / 2;
    let best = 0, bestD = Infinity;
    slidesEls().forEach((s, i) => {
      const r = s.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - mid);
      if (d < bestD) { bestD = d; best = i; }
    });
    setActive(best);
  }, []);

  const rafRef = useRef(0);
  const onScroll = () => {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(measureActive);
  };

  const goTo = (i: number) => {
    const sc = scrollerRef.current;
    const target = Math.max(0, Math.min(count - 1, i));
    const s = slidesEls()[target];
    if (!sc || !s) return;
    setActive(target);
    lockUntil.current = Date.now() + 650;
    window.setTimeout(measureActive, 700);
    const sr = s.getBoundingClientRect();
    const cr = sc.getBoundingClientRect();
    sc.scrollBy({ left: sr.left + sr.width / 2 - (cr.left + cr.width / 2), behavior: 'smooth' });
  };

  const onStageKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(active + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(active - 1); }
  };

  /* ---------------- export ---------------- */
  const [format, setFormat] = useState<ExportFormat>('post');
  const [busy, setBusy] = useState<Action | null>(null);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const platform = useMemo(() => detectPlatform(), []);
  // iPhone/iPad save to Photos through the share sheet; elsewhere we download files.
  const iosShare = useMemo(() => isInstagram && platform === 'ios' && canShareFiles(), [isInstagram, platform]);
  const lastAction = useRef<Action | null>(null);
  // Instagram hand-off: 1) save the slides to the device, 2) open Instagram (needs its own tap).
  const [igStep, setIgStep] = useState<'save' | 'open'>('save');
  // Set when "Open Instagram" didn't actually open the app.
  const [igError, setIgError] = useState<string | null>(null);
  const [opening, setOpening] = useState(false);
  useEffect(() => {
    // If Instagram opens late (e.g. after the "Open in Instagram?" prompt), drop the error.
    const onVis = () => { if (document.visibilityState === 'hidden') setIgError(null); };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const handleOpenInstagram = async () => {
    setIgError(null);
    setOpening(true);
    const result = await openInstagram(platform);
    setOpening(false);
    if (result === 'failed') {
      setIgError(platform === 'desktop'
        ? "Your browser blocked the new tab. Allow pop-ups for this site, or open instagram.com yourself."
        : "Instagram didn't open. Make sure the Instagram app is installed and up to date, then try again. You can also post from instagram.com in your browser.");
    }
  };
  const [prepared, setPrepared] = useState(false);

  // Rendered slides are reused across exports until the recap changes. In-flight
  // work is shared too, so a tap during background preparation just waits for it.
  const rawCache = useRef<Promise<string[]> | null>(null);
  const framedCache = useRef<{ format: ExportFormat; images: Promise<string[]> } | null>(null);
  useEffect(() => { rawCache.current = null; framedCache.current = null; setPrepared(false); setIgStep('save'); }, [data, theme]);
  useEffect(() => { setIgStep('save'); }, [format]);

  const progressRef = useRef<Progress | null>(null);
  const report: Progress = (done, total) => progressRef.current?.(done, total);

  const getRaw = () => {
    if (rawCache.current) return rawCache.current;
    const p = (async () => {
      if (!printRef.current) throw new Error('Preview is not ready yet');
      const images = isInstagram ? await renderSlides(printRef.current, report) : [await renderPage(printRef.current)];
      if (!images.length) throw new Error('Nothing to export');
      return images;
    })();
    rawCache.current = p;
    p.catch(() => { if (rawCache.current === p) rawCache.current = null; });
    return p;
  };

  const getFramed = (f: ExportFormat) => {
    if (framedCache.current?.format === f) return framedCache.current.images;
    const p = getRaw().then(raw => frameImages(raw, f));
    framedCache.current = { format: f, images: p };
    p.catch(() => { if (framedCache.current?.images === p) framedCache.current = null; });
    return p;
  };

  // Prepare the slides quietly once the preview has rendered, so the Instagram
  // button can open the share sheet instantly (browsers only allow it right after a tap).
  useEffect(() => {
    if (!isInstagram) return;
    let cancelled = false;
    const t = window.setTimeout(() => {
      getFramed(format).then(() => { if (!cancelled) setPrepared(true); }).catch(() => {});
    }, 1500);
    return () => { cancelled = true; window.clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, theme, format, isInstagram]);

  const withProgress = async (label: string, work: () => Promise<string[]>): Promise<string[]> => {
    progressRef.current = (done, total) =>
      setStatus({ kind: 'busy', msg: `${label} ${Math.min(done + 1, total)} of ${total}…`, pct: 5 + (done / Math.max(total, 1)) * 85 });
    try { return await work(); } finally { progressRef.current = null; }
  };

  const run = async (action: Action) => {
    if (busy) return;
    lastAction.current = action;
    setBusy(action);
    setStatus({ kind: 'busy', msg: 'Getting ready…', pct: 2 });
    // Let the status paint before the heavy work starts.
    await new Promise(r => setTimeout(r, 30));
    try {
      if (action === 'png') {
        const [img] = await withProgress('Rendering page', getRaw);
        saveBlob(await dataUrlToBlob(img), PNG_NAME);
        setStatus({ kind: 'success', msg: `Saved ${PNG_NAME} ✓` });
      } else if (action === 'zip') {
        const images = await withProgress('Preparing slide', () => getFramed(format));
        setStatus({ kind: 'busy', msg: 'Zipping…', pct: 94 });
        saveBlob(await buildZip(images, { format }), ZIP_NAME);
        setStatus({ kind: 'success', msg: `Saved ${ZIP_NAME} ✓ Unzip it, then post the slides in order.` });
      } else if (action === 'pdf') {
        const images = await withProgress('Preparing slide', () => (isInstagram ? getFramed(format) : getRaw()));
        setStatus({ kind: 'busy', msg: 'Building PDF…', pct: 94 });
        saveBlob(await buildPdf(images, isInstagram, isInstagram ? format : 'original'), PDF_NAME);
        setStatus({ kind: 'success', msg: `Saved ${PDF_NAME} ✓` });
      } else if (action === 'instagram') {
        const images = await withProgress('Preparing slide', () => getFramed(format));
        const n = images.length;
        const tooMany = n > 20 ? ' Instagram allows 20 per post, so post slides 1–20 first and the rest as a second post.' : '';
        if (iosShare) {
          try {
            await saveViaShareSheet(images);
            setIgStep('open');
            setStatus({ kind: 'success', msg: `Saved ${n} slides ✓ Now tap "Open Instagram".${tooMany}` });
          } catch (err) {
            const name = (err as DOMException)?.name;
            if (name === 'AbortError') setStatus({ kind: 'info', msg: 'Cancelled. In the share sheet, choose "Save Images" to put the slides in Photos.' });
            // Preparing took long enough for the browser to drop the tap; the slides are ready now.
            else if (name === 'NotAllowedError') setStatus({ kind: 'info', msg: 'Your slides are ready. Tap "Share to Instagram" once more.' });
            else throw err;
          }
        } else {
          await downloadImages(images, (done, total) =>
            setStatus({ kind: 'busy', msg: `Saving image ${Math.min(done + 1, total)} of ${total}…`, pct: 90 + (done / Math.max(total, 1)) * 10 }));
          setIgStep('open');
          setStatus({
            kind: 'success',
            msg: `Downloaded ${n} images (recap-01 … recap-${String(n).padStart(2, '0')}) ✓ Now tap "Open Instagram".` +
              (platform === 'desktop' ? ' If your browser asks to allow multiple downloads, choose Allow.' : '') + tooMany,
          });
        }
      }
    } catch (err) {
      console.error('Export failed', err);
      rawCache.current = null; framedCache.current = null;
      setStatus({ kind: 'error', msg: 'Export failed. Try again; if it keeps failing, use "Original" size or another browser.' });
    } finally {
      setBusy(null);
    }
  };

  /* ---------------- pieces ---------------- */
  const isBusy = busy !== null;
  const fmt = FORMATS.find(f => f.id === format)!;
  const spinner = <Loader2 size={20} className="animate-spin" aria-hidden />;
  const slideWord = count ? `${count} ` : '';
  const saveLabel = iosShare ? `Save ${slideWord}slides to Photos` : `Download ${slideWord}images`;

  const primaryButton = !isInstagram ? (
    <button type="button" onClick={() => run('png')} disabled={isBusy} className="cx-btn cx-btn-primary w-full whitespace-nowrap">
      {busy === 'png' ? spinner : <ImageIcon size={20} aria-hidden />}
      {busy === 'png' ? 'Working…' : 'Download image (.png)'}
    </button>
  ) : igStep === 'save' ? (
    <button type="button" onClick={() => run('instagram')} disabled={isBusy} className="cx-btn cx-btn-primary w-full whitespace-nowrap">
      {busy === 'instagram' ? spinner : iosShare ? <Share2 size={20} aria-hidden /> : <Download size={20} aria-hidden />}
      {busy === 'instagram' ? 'Working…' : 'Share to Instagram'}
    </button>
  ) : (
    <button type="button" onClick={handleOpenInstagram} disabled={opening} className="cx-btn cx-btn-yellow w-full whitespace-nowrap">
      {opening ? spinner : <ExternalLink size={20} aria-hidden />} {opening ? 'Opening Instagram…' : 'Open Instagram'}
    </button>
  );

  // Shown when the Instagram app didn't open.
  const igErrorBox = igError && (
    <div role="alert" className="border-[3px] border-[#d62828] bg-red-50 rounded-md p-3 text-sm text-[#8a1414]">
      <p className="font-bold flex gap-2"><AlertTriangle size={18} className="shrink-0 mt-0.5" aria-hidden /><span>{igError}</span></p>
      <div className="mt-3 flex flex-wrap gap-2">
        {platform !== 'desktop' && (
          <button type="button" onClick={handleOpenInstagram} className="cx-btn cx-btn-ghost !min-h-[44px] !py-1 !px-3 !text-base">Try again</button>
        )}
        <button
          type="button"
          onClick={() => { if (openInstagramWeb()) setIgError(null); }}
          className="cx-btn cx-btn-ghost !min-h-[44px] !py-1 !px-3 !text-base"
        >
          Open instagram.com
        </button>
        <button type="button" onClick={() => setIgError(null)} className="cx-link text-sm">Dismiss</button>
      </div>
    </div>
  );

  // Two small steps, so people know why there are two taps.
  const igSteps = isInstagram && (
    <ol className="grid grid-cols-2 gap-2 text-xs font-bold" aria-label="Share to Instagram in two steps">
      <li className={`border-2 border-[#111] rounded px-2 py-1.5 ${igStep === 'save' ? 'bg-[#ffd60a]' : 'bg-[#eafff0] text-[#14532d]'}`}>
        {igStep === 'open' ? '✓ ' : '1. '}{saveLabel}
      </li>
      <li className={`border-2 border-[#111] rounded px-2 py-1.5 ${igStep === 'open' ? 'bg-[#ffd60a]' : 'bg-white opacity-70'}`}>
        2. Open Instagram, tap +, pick them in order
      </li>
    </ol>
  );

  const statusTone =
    status.kind === 'error' ? 'bg-red-50 border-[#d62828] text-[#8a1414]'
    : status.kind === 'success' ? 'bg-[#eafff0] border-[#15803d] text-[#14532d]'
    : 'bg-[#fffdf5] border-[#111] text-[#111]';

  const statusBox = (
    <div role="status" aria-live="polite" aria-atomic="true" className="min-h-[1px]">
      {status.kind !== 'idle' && (
        <div className={`border-2 rounded-md px-3 py-2.5 text-sm font-semibold ${statusTone}`}>
          <div className="flex items-start gap-2">
            <span className="mt-0.5 shrink-0">
              {status.kind === 'busy' && <Loader2 size={16} className="animate-spin" aria-hidden />}
              {status.kind === 'success' && <Check size={16} aria-hidden />}
              {status.kind === 'error' && <AlertTriangle size={16} aria-hidden />}
              {status.kind === 'info' && <span className="dd-dot" aria-hidden />}
            </span>
            <span className="flex-1 min-w-0">{status.msg}</span>
            {status.kind !== 'busy' && (
              <button type="button" onClick={() => setStatus({ kind: 'idle' })} aria-label="Dismiss message" className="-m-2 p-2 min-h-[40px] min-w-[40px] flex items-center justify-center opacity-60 hover:opacity-100">
                <X size={16} aria-hidden />
              </button>
            )}
          </div>
          {status.kind === 'busy' && (
            <div className="mt-2 h-2 border-2 border-[#111] bg-white rounded-sm overflow-hidden" aria-hidden>
              <div className="h-full bg-[#d62828] transition-[width] duration-200" style={{ width: `${Math.round(status.pct)}%` }} />
            </div>
          )}
          {status.kind === 'error' && lastAction.current && (
            <button type="button" onClick={() => run(lastAction.current!)} className="cx-link text-sm">Try again</button>
          )}
        </div>
      )}
    </div>
  );

  const linkPanel = <ShareLinkPanel data={data} theme={theme} disabled={isBusy} />;

  const formatPicker = (
    <fieldset>
      <legend className="cx-kicker text-lg mb-2">Pick a size</legend>
      <div role="radiogroup" aria-label="Export size" className="grid grid-cols-3 border-[3px] border-[#111] rounded-md overflow-hidden bg-white">
        {FORMATS.map((f, i) => {
          const on = f.id === format;
          return (
            <button
              key={f.id}
              type="button"
              role="radio"
              aria-checked={on}
              disabled={isBusy}
              onClick={() => setFormat(f.id)}
              className={`min-h-[56px] px-1 py-2 flex flex-col items-center justify-center leading-tight transition-colors disabled:cursor-not-allowed ${i > 0 ? 'border-l-[3px] border-[#111]' : ''} ${on ? 'bg-[#111] text-[#ffd60a]' : 'bg-white text-[#111] hover:bg-[#fff6cc]'}`}
            >
              <span className="font-['Bangers'] text-lg tracking-wide">{f.label}</span>
              <span className={`text-[11px] font-bold uppercase tracking-wide ${on ? 'text-[#7cffa0]' : 'text-gray-500'}`}>{f.sub}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex items-center gap-3">
        {/* Miniature of the output frame with the slide inside it */}
        <div aria-hidden className="shrink-0 h-12 flex items-center justify-center bg-[#f6ecd2] border-2 border-[#111] rounded-sm" style={{ aspectRatio: fmt.ratio }}>
          <div className="h-full bg-[#d62828]" style={{ aspectRatio: `${SLIDE_W} / ${SLIDE_H}`, height: format === 'post' ? '100%' : format === 'story' ? '78%' : '100%' }} />
        </div>
        <p className="text-sm text-gray-700">{fmt.note}</p>
      </div>
    </fieldset>
  );

  const exportPanel = (
    <section aria-labelledby="rv-export-h" className="cx-panel p-5 space-y-5">
      <div>
        <span className="dd-label !text-[#1c3f94]">Final step</span>
        <h2 id="rv-export-h" className="cx-title text-3xl mt-1">Download &amp; share</h2>
      </div>

      {isInstagram && formatPicker}

      <div className="space-y-3">
        {igSteps}
        <div className="hidden lg:block">{primaryButton}</div>
        <div className="hidden lg:block">{igErrorBox}</div>
        {isInstagram && (
          <div className="flex flex-wrap gap-x-4">
            {igStep === 'open' && (
              <button type="button" onClick={() => run('instagram')} disabled={isBusy} className="cx-link text-sm disabled:opacity-50">
                Save the slides again
              </button>
            )}
            <button type="button" onClick={() => run('zip')} disabled={isBusy} className="cx-link text-sm disabled:opacity-50">
              {busy === 'zip' ? 'Zipping…' : 'Or download as one .zip'}
            </button>
          </div>
        )}
        {isInstagram && !prepared && !isBusy && (
          <p className="text-xs text-gray-500 flex items-center gap-1.5"><Loader2 size={12} className="animate-spin" aria-hidden /> Getting your slides ready in the background…</p>
        )}
        <button type="button" onClick={() => run('pdf')} disabled={isBusy} className="cx-btn cx-btn-ghost w-full whitespace-nowrap">
          {busy === 'pdf' ? spinner : <FileText size={20} aria-hidden />}
          {busy === 'pdf' ? 'Building PDF…' : 'Download PDF'}
        </button>
        {linkPanel}
      </div>

      {statusBox}

      {isInstagram && (
        <p className="text-sm text-gray-700 flex items-start gap-2 border-t-2 border-dashed border-[#111]/30 pt-4">
          <span className="dd-dot mt-1.5 shrink-0" aria-hidden />
          <span><strong>Tip:</strong> Upload slides in order: 01, 02, 03… Instagram allows up to 20 per post.</span>
        </p>
      )}
      <p className="text-xs text-gray-500">Images and PDFs are made on your device. Your recap leaves this device only if you create a share link.</p>
    </section>
  );

  const stage = isInstagram ? (
    <section aria-label="Carousel preview" className="dd-stage min-w-0 overflow-hidden">
      <style>{STAGE_CSS}</style>
      <div className="flex items-center justify-between gap-3 px-4 pt-3">
        <span className="dd-label flex items-center gap-2"><span className="dd-dot" aria-hidden />Preview</span>
        <span className="font-['Orbitron'] text-sm font-bold text-white tabular-nums" aria-live="polite">
          Slide {count ? active + 1 : 0} / {count}
        </span>
        <div className="hidden md:flex gap-2">
          <button type="button" onClick={() => goTo(active - 1)} disabled={active <= 0} aria-label="Previous slide" className="cx-btn cx-btn-dark !min-h-[44px] !w-11 !p-0">
            <ChevronLeft size={22} aria-hidden />
          </button>
          <button type="button" onClick={() => goTo(active + 1)} disabled={active >= count - 1} aria-label="Next slide" className="cx-btn cx-btn-dark !min-h-[44px] !w-11 !p-0">
            <ChevronRight size={22} aria-hidden />
          </button>
        </div>
        <span className={`md:hidden dd-label transition-opacity ${swiped ? 'opacity-0' : 'opacity-100 animate-pulse'}`} aria-hidden>Swipe →</span>
      </div>

      <div
        ref={scrollerRef}
        onScroll={onScroll}
        onKeyDown={onStageKey}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Slides. Use the arrow keys to move between slides."
        className="rv-scroller overflow-x-auto overflow-y-hidden snap-x snap-mandatory"
      >
        <div style={{ zoom }}>
          <div ref={printRef} className="print-container">
            {getTemplate()}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap justify-center px-3 pb-3" role="group" aria-label="Jump to slide">
        {Array.from({ length: count }, (_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => goTo(i)}
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === active ? 'true' : undefined}
            className="h-7 w-6 flex items-center justify-center"
          >
            <span className={`block rounded-full transition-all ${i === active ? 'w-3 h-3 bg-[#7cffa0] shadow-[0_0_8px_#7cffa0]' : 'w-2 h-2 bg-white/35'}`} />
          </button>
        ))}
      </div>
    </section>
  ) : (
    <section aria-label="Page preview" className="cx-panel overflow-hidden max-w-[800px] w-full mx-auto">
      <div ref={printRef} className="print-container w-full">
        {getTemplate()}
      </div>
    </section>
  );

  return (
    <div className="animate-fade-in overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-5 md:pt-8 pb-32 lg:pb-16">
        {/* Navigation + heading: stacked on phones, one row on desktop */}
        <div className="flex flex-col md:flex-row-reverse md:items-end md:justify-between gap-5 md:gap-8 mb-6">
          <nav className="flex items-center justify-between md:justify-end gap-3 no-print shrink-0" aria-label="Recap steps">
            <button type="button" onClick={onBack} className="cx-btn cx-btn-ghost !px-4 whitespace-nowrap">
              <ArrowLeft size={20} aria-hidden /> Change look
            </button>
            <button type="button" onClick={onReset} className="cx-btn cx-btn-ghost !px-4 whitespace-nowrap">
              <RotateCcw size={18} aria-hidden /> Start over
            </button>
          </nav>
          <header className="min-w-0">
            <span className="cx-caption">Issue complete</span>
            <h1 className="cx-title text-4xl md:text-5xl mt-3">
              {isInstagram ? 'Your carousel is ready!' : 'Your recap is ready!'}
            </h1>
            <p className="mt-2 text-gray-700 font-medium">
              {isInstagram
                ? `${currentThemeConfig?.name ?? 'Your'} theme · ${count || '…'} slides. Pick a size, then save or share.`
                : `${currentThemeConfig?.name ?? 'Classic'} page. Save it as an image or a PDF.`}
            </p>
          </header>
        </div>

        <div className={`grid gap-8 items-start ${isInstagram ? 'lg:grid-cols-[minmax(0,1fr)_360px]' : 'lg:grid-cols-[minmax(0,800px)_360px] lg:justify-center'}`}>
          <div className="min-w-0">{stage}</div>
          <div className="lg:sticky lg:top-[88px] no-print">{exportPanel}</div>
        </div>
      </div>

      {/* Mobile: primary action always in reach */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 no-print bg-[#f6ecd2]/95 backdrop-blur border-t-[3px] border-[#111] px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]">
        {status.kind === 'busy' && <p className="text-xs font-bold mb-2 truncate" aria-hidden>{status.msg}</p>}
        {status.kind === 'success' && <p className="text-xs font-bold mb-2 truncate text-[#15803d]" aria-hidden>{status.msg}</p>}
        {status.kind === 'error' && <p className="text-xs font-bold mb-2 truncate text-[#d62828]" aria-hidden>Export failed. See details above.</p>}
        {igErrorBox && <div className="mb-2 max-h-[45vh] overflow-y-auto">{igErrorBox}</div>}
        {!igError && igStep === 'open' && status.kind !== 'busy' && <p className="text-xs font-bold mb-2">Saved ✓ In Instagram: tap +, then Post, then pick the slides in order (01 first).</p>}
        {primaryButton}
      </div>
    </div>
  );
};

export default RecapView;
