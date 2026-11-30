/**
 * RECAP_AI link shortener: a tiny Cloudflare Worker + KV store.
 *
 *   POST   /api/links          {slug?, data, theme} -> {slug, url, deleteKey}
 *   GET    /api/links/:slug    -> {data, theme, createdAt}
 *   DELETE /api/links/:slug    header "X-Delete-Key: <key>" -> 204
 *   GET    /api/check/:slug    -> {available: boolean}
 *   GET    /:slug              -> 302 to the app, which loads the recap
 *
 * Recaps are stored in your own Cloudflare account. Each link has a random
 * delete key (stored only as a SHA-256 hash) that the creator's browser keeps.
 */

interface KV {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, opts?: { expirationTtl?: number }): Promise<void>;
  delete(key: string): Promise<void>;
}
export interface Env {
  LINKS: KV;
  /** Where the app lives, e.g. https://shashwat-srivastav.github.io/RECAP_AI/ */
  APP_URL: string;
  /** Comma-separated origins allowed to call the API (the app's origin). */
  ALLOWED_ORIGINS: string;
}

const MAX_BODY = 64 * 1024;       // a long recap is ~15 KB of JSON
const DAILY_LIMIT_PER_IP = 20;     // new links per IP per day
const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{1,30}[a-z0-9])$/; // 3–32 chars, no leading/trailing dash
const RESERVED = new Set(['api', 'admin', 'www', 'app', 'help', 'about', 'login', 'new', 'r', 'u', 'static', 'assets', 'favicon-ico', 'robots-txt']);

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...headers } });

const cors = (req: Request, env: Env): Record<string, string> => {
  const origin = req.headers.get('origin') || '';
  const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  const ok = allowed.includes('*') || allowed.includes(origin);
  return ok ? {
    'access-control-allow-origin': origin || '*',
    'access-control-allow-methods': 'GET, POST, DELETE, OPTIONS',
    'access-control-allow-headers': 'content-type, x-delete-key',
    'access-control-max-age': '86400',
    vary: 'origin',
  } : {};
};

const sha256 = async (s: string) => {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
};

const randomId = (len: number) => {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789'; // no look-alikes (0/o, 1/l/i)
  const bytes = crypto.getRandomValues(new Uint8Array(len));
  return [...bytes].map(b => alphabet[b % alphabet.length]).join('');
};

/** "Shashwat's 2026!" -> "shashwats-2026" */
export const normalizeSlug = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32).replace(/-+$/g, '');

const slugProblem = (slug: string) => {
  if (!SLUG_RE.test(slug)) return 'Use 3–32 letters, numbers or dashes.';
  if (RESERVED.has(slug)) return 'That name is reserved. Try another.';
  return null;
};

const isRecap = (d: any) =>
  d && typeof d === 'object' && !Array.isArray(d) && typeof d.oneLineSummary === 'string';

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';
    const h = cors(req, env);

    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });

    // ---- API ----
    if (path === '/api/links' && req.method === 'POST') {
      const len = Number(req.headers.get('content-length') || 0);
      if (len > MAX_BODY) return json({ error: 'That recap is too large to store.' }, 413, h);
      let body: any;
      try {
        const text = await req.text();
        if (text.length > MAX_BODY) return json({ error: 'That recap is too large to store.' }, 413, h);
        body = JSON.parse(text);
      } catch { return json({ error: 'Invalid request.' }, 400, h); }
      if (!isRecap(body?.data) || typeof body?.theme !== 'string' || body.theme.length > 40) {
        return json({ error: 'Invalid recap data.' }, 400, h);
      }

      // Light abuse protection: N new links per IP per day.
      const ip = req.headers.get('cf-connecting-ip') || 'unknown';
      const day = new Date().toISOString().slice(0, 10);
      const rlKey = `rl:${await sha256(ip)}:${day}`;
      const used = Number((await env.LINKS.get(rlKey)) || 0);
      if (used >= DAILY_LIMIT_PER_IP) return json({ error: 'Daily limit reached. Try again tomorrow.' }, 429, h);

      let slug: string;
      if (body.slug) {
        slug = normalizeSlug(String(body.slug));
        const problem = slugProblem(slug);
        if (problem) return json({ error: problem }, 400, h);
        if (await env.LINKS.get(`l:${slug}`)) return json({ error: 'That name is taken. Try another.', taken: true }, 409, h);
      } else {
        do { slug = randomId(7); } while (await env.LINKS.get(`l:${slug}`));
      }

      const deleteKey = randomId(24);
      await env.LINKS.put(`l:${slug}`, JSON.stringify({
        data: body.data, theme: body.theme, createdAt: new Date().toISOString(), del: await sha256(deleteKey),
      }));
      await env.LINKS.put(rlKey, String(used + 1), { expirationTtl: 60 * 60 * 26 });
      return json({ slug, url: `${url.origin}/${slug}`, deleteKey }, 201, h);
    }

    const check = path.match(/^\/api\/check\/([^/]+)$/);
    if (check && req.method === 'GET') {
      const slug = normalizeSlug(decodeURIComponent(check[1]));
      const problem = slugProblem(slug);
      if (problem) return json({ slug, available: false, error: problem }, 200, h);
      return json({ slug, available: !(await env.LINKS.get(`l:${slug}`)) }, 200, h);
    }

    const one = path.match(/^\/api\/links\/([^/]+)$/);
    if (one) {
      const slug = normalizeSlug(decodeURIComponent(one[1]));
      const raw = await env.LINKS.get(`l:${slug}`);
      if (!raw) return json({ error: 'Link not found.' }, 404, h);
      const rec = JSON.parse(raw);
      if (req.method === 'GET') {
        return json({ data: rec.data, theme: rec.theme, createdAt: rec.createdAt }, 200, { ...h, 'cache-control': 'public, max-age=60' });
      }
      if (req.method === 'DELETE') {
        const key = req.headers.get('x-delete-key') || '';
        if (!key || (await sha256(key)) !== rec.del) return json({ error: 'Not allowed.' }, 403, h);
        await env.LINKS.delete(`l:${slug}`);
        return new Response(null, { status: 204, headers: h });
      }
      return json({ error: 'Method not allowed.' }, 405, h);
    }

    // ---- Short link: /<slug> -> app ----
    if (req.method === 'GET' && path !== '/') {
      const slug = normalizeSlug(decodeURIComponent(path.slice(1)));
      if (slug && !slugProblem(slug) && (await env.LINKS.get(`l:${slug}`))) {
        return Response.redirect(`${env.APP_URL.replace(/\/?$/, '/')}#/r/${slug}`, 302);
      }
      return new Response('This recap link does not exist (or was deleted).', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
    }

    return Response.redirect(env.APP_URL, 302);
  },
};
