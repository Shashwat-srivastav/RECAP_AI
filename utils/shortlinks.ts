import { RecapData, ThemeId } from '../types';

/**
 * Client for RECAP_AI's own link shortener (shortener/ in this repo).
 * Set VITE_SHORTENER_URL (e.g. in .env.production) to the Worker's URL.
 * Without it, the app falls back to the long, server-free share link.
 */
export const SHORTENER_URL: string = ((import.meta as any).env?.VITE_SHORTENER_URL || '').replace(/\/+$/, '');
export const shortLinksEnabled = () => !!SHORTENER_URL;

/** Same rules as the Worker: "Shashwat's 2026!" -> "shashwats-2026" */
export const normalizeSlug = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32).replace(/-+$/g, '');

export const suggestSlug = (data: RecapData) => {
  const year = new Date().getFullYear();
  const base = data.username ? normalizeSlug(data.username) : '';
  return base ? `${base}-${year}` : '';
};

export interface CreatedLink { slug: string; url: string; deleteKey: string; }

const call = async (path: string, init?: RequestInit) => {
  const res = await fetch(`${SHORTENER_URL}${path}`, { ...init, headers: { 'content-type': 'application/json', ...(init?.headers || {}) } });
  const body = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw Object.assign(new Error(body?.error || `Request failed (${res.status})`), { status: res.status, body });
  return body;
};

export const checkSlug = (slug: string): Promise<{ slug: string; available: boolean; error?: string }> =>
  call(`/api/check/${encodeURIComponent(slug)}`);

export const createLink = (data: RecapData, theme: ThemeId, slug?: string): Promise<CreatedLink> =>
  call('/api/links', { method: 'POST', body: JSON.stringify({ slug: slug || undefined, data, theme }) });

export const fetchLink = (slug: string): Promise<{ data: RecapData; theme: ThemeId }> =>
  call(`/api/links/${encodeURIComponent(slug)}`);

export const deleteLink = (slug: string, deleteKey: string) =>
  call(`/api/links/${encodeURIComponent(slug)}`, { method: 'DELETE', headers: { 'x-delete-key': deleteKey } });

/* Links this browser created, so the creator can delete them later. */
const OWNED_KEY = 'recap_ai.links.v1';
export interface OwnedLink extends CreatedLink { theme: ThemeId; createdAt: string; }
export const ownedLinks = (): OwnedLink[] => {
  try { return JSON.parse(localStorage.getItem(OWNED_KEY) || '[]'); } catch { return []; }
};
export const rememberLink = (l: OwnedLink) => {
  try { localStorage.setItem(OWNED_KEY, JSON.stringify([l, ...ownedLinks().filter(x => x.slug !== l.slug)].slice(0, 20))); } catch { /* private mode */ }
};
export const forgetLink = (slug: string) => {
  try { localStorage.setItem(OWNED_KEY, JSON.stringify(ownedLinks().filter(x => x.slug !== slug))); } catch { /* ignore */ }
};
