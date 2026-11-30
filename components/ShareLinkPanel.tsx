import React, { useEffect, useMemo, useRef, useState } from 'react';
import { RecapData, ThemeId } from '../types';
import { encodeState } from '../utils/urlState';
import {
  SHORTENER_URL, shortLinksEnabled, normalizeSlug, suggestSlug, checkSlug, createLink, deleteLink,
  ownedLinks, rememberLink, forgetLink, OwnedLink,
} from '../utils/shortlinks';
import { Check, Link as LinkIcon, Loader2, ShieldAlert, Trash2, Copy, Share2, X } from 'lucide-react';

interface Props { data: RecapData; theme: ThemeId; disabled?: boolean; }

type Phase = 'closed' | 'form' | 'done';
type Avail = { state: 'idle' | 'checking' | 'ok' | 'bad'; msg?: string };

const copyText = async (text: string) => {
  try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
};

/** "Get my link": a short, personal link from RECAP_AI's own shortener (or the long link as a fallback). */
const ShareLinkPanel: React.FC<Props> = ({ data, theme, disabled }) => {
  const enabled = shortLinksEnabled();
  const host = useMemo(() => SHORTENER_URL.replace(/^https?:\/\//, ''), []);
  const [phase, setPhase] = useState<Phase>('closed');
  const [name, setName] = useState('');
  const [avail, setAvail] = useState<Avail>({ state: 'idle' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [link, setLink] = useState<OwnedLink | null>(null);
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [mine, setMine] = useState<OwnedLink[]>(() => ownedLinks());
  const [showMine, setShowMine] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const slug = normalizeSlug(name);

  // Live availability check while typing.
  useEffect(() => {
    if (phase !== 'form' || !enabled) return;
    if (!name.trim()) { setAvail({ state: 'idle' }); return; }
    if (slug.length < 3) { setAvail({ state: 'bad', msg: 'At least 3 letters or numbers.' }); return; }
    setAvail({ state: 'checking' });
    const t = window.setTimeout(() => {
      checkSlug(slug)
        .then(r => setAvail(r.available ? { state: 'ok', msg: 'Available ✓' } : { state: 'bad', msg: r.error || 'Taken. Try another.' }))
        .catch(() => setAvail({ state: 'idle' }));
    }, 400);
    return () => window.clearTimeout(t);
  }, [name, slug, phase, enabled]);

  const open = () => {
    setError(''); setPhase('form');
    if (!name) setName(suggestSlug(data));
    setTimeout(() => inputRef.current?.focus(), 30);
  };

  const create = async (useName: boolean) => {
    setBusy(true); setError('');
    try {
      const r = await createLink(data, theme, useName ? slug : undefined);
      const owned: OwnedLink = { ...r, theme, createdAt: new Date().toISOString() };
      rememberLink(owned); setMine(ownedLinks());
      setLink(owned); setPhase('done'); setConfirmDelete(false);
      setCopied(await copyText(r.url));
    } catch (e: any) {
      if (e?.status === 409) setAvail({ state: 'bad', msg: 'Taken. Try another.' });
      setError(e?.message || 'Could not create the link. Try again.');
    } finally { setBusy(false); }
  };

  const remove = async (l: OwnedLink) => {
    setBusy(true); setError('');
    try {
      await deleteLink(l.slug, l.deleteKey);
    } catch (e: any) {
      if (e?.status !== 404) { setError(e?.message || 'Could not delete the link.'); setBusy(false); return; }
    }
    forgetLink(l.slug); setMine(ownedLinks());
    if (link?.slug === l.slug) { setLink(null); setPhase('closed'); }
    setBusy(false);
  };

  /* ---------- fallback: long link (no shortener configured) ---------- */
  const [longStep, setLongStep] = useState<'closed' | 'confirm' | 'copied' | 'manual'>('closed');
  const longUrl = () => `${window.location.origin}${window.location.pathname}#share=${encodeState(data, theme)}`;
  if (!enabled) {
    return longStep === 'confirm' ? (
      <div className="border-[3px] border-[#111] rounded-md bg-[#ffd60a] p-3" role="group">
        <p className="text-sm font-semibold flex gap-2">
          <ShieldAlert size={18} className="shrink-0 mt-0.5" aria-hidden />
          <span>Anyone with this link can see your recap. It's stored in the link itself, not on a server.</span>
        </p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <button type="button" className="cx-btn cx-btn-dark !px-3" onClick={async () => setLongStep((await copyText(longUrl())) ? 'copied' : 'manual')}>Copy link</button>
          <button type="button" className="cx-btn cx-btn-ghost !px-3" onClick={() => setLongStep('closed')}>Cancel</button>
        </div>
      </div>
    ) : longStep === 'manual' ? (
      <div className="space-y-2">
        <input readOnly value={longUrl()} onFocus={e => e.currentTarget.select()} className="cx-input !p-3 !text-xs" aria-label="Your share link" />
        <button type="button" onClick={() => setLongStep('closed')} className="cx-link text-sm">Done</button>
      </div>
    ) : (
      <button type="button" onClick={() => setLongStep('confirm')} disabled={disabled} className="cx-btn cx-btn-ghost w-full whitespace-nowrap">
        {longStep === 'copied' ? <Check size={20} aria-hidden /> : <LinkIcon size={20} aria-hidden />}
        {longStep === 'copied' ? 'Link copied' : 'Copy share link'}
      </button>
    );
  }

  /* ---------- short, personal link ---------- */
  return (
    <div className="space-y-2">
      {phase === 'closed' && (
        <>
          <button type="button" onClick={open} disabled={disabled} className="cx-btn cx-btn-ghost w-full whitespace-nowrap">
            <LinkIcon size={20} aria-hidden /> Get my share link
          </button>
          {mine.length > 0 && (
            <button type="button" onClick={() => setShowMine(v => !v)} className="cx-link text-sm" aria-expanded={showMine}>
              {showMine ? 'Hide my links' : `My links (${mine.length})`}
            </button>
          )}
          {showMine && (
            <ul className="space-y-2">
              {mine.map(l => (
                <li key={l.slug} className="flex items-center gap-2 border-2 border-[#111] rounded px-2 py-1.5 bg-white">
                  <span className="flex-1 min-w-0 truncate text-sm font-semibold">{l.url.replace(/^https?:\/\//, '')}</span>
                  <button type="button" onClick={async () => { await copyText(l.url); }} aria-label={`Copy ${l.slug}`} className="p-2 min-h-[40px]"><Copy size={16} aria-hidden /></button>
                  <button type="button" onClick={() => remove(l)} disabled={busy} aria-label={`Delete ${l.slug}`} className="p-2 min-h-[40px] text-[#d62828]"><Trash2 size={16} aria-hidden /></button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      {phase === 'form' && (
        <div className="border-[3px] border-[#111] rounded-md bg-[#fffdf5] p-3 space-y-3" role="group" aria-labelledby="sl-title">
          <div className="flex items-center justify-between">
            <span id="sl-title" className="cx-kicker text-lg">Name your link</span>
            <button type="button" onClick={() => setPhase('closed')} aria-label="Close" className="p-2 -m-2 min-h-[40px]"><X size={18} aria-hidden /></button>
          </div>
          <label className="block">
            <span className="sr-only">Link name</span>
            <div className="flex items-stretch border-[3px] border-[#111] rounded-md overflow-hidden bg-white focus-within:shadow-[0_0_0_3px_#7cffa0]">
              <span className="hidden sm:flex items-center px-2 text-xs text-gray-500 bg-gray-100 border-r-2 border-[#111] max-w-[45%] truncate" title={host}>{host}/</span>
              <input
                ref={inputRef}
                value={name}
                onChange={e => setName(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && avail.state === 'ok' && !busy) create(true); }}
                placeholder="your-name-2026"
                maxLength={40}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                className="flex-1 min-w-0 px-3 py-2.5 font-semibold outline-none"
                aria-describedby="sl-hint"
              />
            </div>
          </label>
          <p id="sl-hint" className="text-xs min-h-[1rem]" aria-live="polite">
            {slug && <span className="text-gray-600">Link: <b>{host}/{slug}</b> · </span>}
            {avail.state === 'checking' && <span className="text-gray-500">checking…</span>}
            {avail.state === 'ok' && <span className="text-[#15803d] font-bold">{avail.msg}</span>}
            {avail.state === 'bad' && <span className="text-[#d62828] font-bold">{avail.msg}</span>}
          </p>
          <p className="text-xs text-gray-700 flex gap-1.5">
            <ShieldAlert size={14} className="shrink-0 mt-0.5" aria-hidden />
            <span>Anyone with the link can see this recap. It's saved on RECAP_AI's link service so the short link works. You can delete it anytime from this device.</span>
          </p>
          <div className="grid grid-cols-1 gap-2">
            <button type="button" onClick={() => create(true)} disabled={busy || avail.state !== 'ok'} className="cx-btn cx-btn-primary w-full">
              {busy ? <Loader2 size={18} className="animate-spin" aria-hidden /> : <LinkIcon size={18} aria-hidden />} Create my link
            </button>
            <button type="button" onClick={() => create(false)} disabled={busy} className="cx-link text-sm justify-center">Or use a random name</button>
          </div>
          {error && <p className="text-sm font-bold text-[#d62828]" role="alert">{error}</p>}
        </div>
      )}

      {phase === 'done' && link && (
        <div className="border-[3px] border-[#111] rounded-md bg-[#eafff0] p-3 space-y-3" role="group" aria-label="Your share link">
          <p className="text-sm font-bold text-[#14532d] flex items-center gap-1.5"><Check size={16} aria-hidden /> {copied ? 'Your link is ready and copied!' : 'Your link is ready!'}</p>
          <input readOnly value={link.url} onFocus={e => e.currentTarget.select()} className="cx-input !p-3 !text-sm !font-bold" aria-label="Your share link" />
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={async () => setCopied(await copyText(link.url))} className="cx-btn cx-btn-dark !px-3 !text-base">
              {copied ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />} {copied ? 'Copied' : 'Copy'}
            </button>
            {typeof navigator !== 'undefined' && 'share' in navigator ? (
              <button type="button" onClick={() => navigator.share({ url: link.url, title: 'My year in recap' }).catch(() => {})} className="cx-btn cx-btn-ghost !px-3 !text-base">
                <Share2 size={18} aria-hidden /> Share
              </button>
            ) : (
              <button type="button" onClick={() => setPhase('form')} className="cx-btn cx-btn-ghost !px-3 !text-base">New link</button>
            )}
          </div>
          {!confirmDelete ? (
            <button type="button" onClick={() => setConfirmDelete(true)} className="cx-link text-sm !text-[#d62828]">Delete this link</button>
          ) : (
            <div className="flex items-center gap-3 flex-wrap text-sm">
              <span className="font-semibold">Delete it for everyone?</span>
              <button type="button" onClick={() => remove(link)} disabled={busy} className="cx-btn cx-btn-primary !min-h-[40px] !py-1 !text-base">Delete</button>
              <button type="button" onClick={() => setConfirmDelete(false)} className="cx-link text-sm">Keep</button>
            </div>
          )}
          {error && <p className="text-sm font-bold text-[#d62828]" role="alert">{error}</p>}
        </div>
      )}
    </div>
  );
};

export default ShareLinkPanel;
