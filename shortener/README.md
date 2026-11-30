# recap-links: RECAP_AI's own link shortener

A tiny Cloudflare Worker + KV store that gives each recap a short, personal link:

```
https://recap-links.<your-subdomain>.workers.dev/shashwat-2026
```

Opening the link redirects to the app (`…/RECAP_AI/#/r/shashwat-2026`), which loads the recap.

- Recaps are stored in **your** Cloudflare account (free tier: 100k visits/day, 1k new links/day).
- People choose a name (3–32 letters, numbers or dashes), or get a random one.
- Each link gets a private delete key, stored only in the creator's browser. The Worker keeps just a hash of it.
- Light abuse protection: 20 new links per IP per day, recaps up to 64 KB.

Without this service, the app falls back to the long link that stores the recap inside the URL.

## Deploy (about 5 minutes, one time)

You need a free Cloudflare account: <https://dash.cloudflare.com/sign-up>

```bash
cd shortener
npm install
npx wrangler login                      # opens the browser to authorise
npx wrangler kv namespace create LINKS  # prints an id
```

1. Paste that id into `wrangler.toml`, replacing `REPLACE_WITH_YOUR_KV_NAMESPACE_ID`.
2. Deploy:
   ```bash
   npx wrangler deploy
   ```
   It prints your URL, e.g. `https://recap-links.<your-subdomain>.workers.dev`. (The first deploy may ask you to choose a workers.dev subdomain.)
3. Point the app at it. In the repo root, create `.env.production`:
   ```
   VITE_SHORTENER_URL=https://recap-links.<your-subdomain>.workers.dev
   ```
4. Rebuild and redeploy the app from the repo root: `npm run deploy`

## Run locally

```bash
cd shortener
npm run dev        # http://127.0.0.1:8787, with local storage and no Cloudflare account needed
```

In the repo root, `.env.development.local` with `VITE_SHORTENER_URL=http://127.0.0.1:8787` makes `npm run dev` use it.

## API

| Method | Path | Does |
|---|---|---|
| `POST` | `/api/links` | `{slug?, data, theme}` → `{slug, url, deleteKey}` (409 if the name is taken) |
| `GET` | `/api/links/:slug` | `{data, theme, createdAt}` |
| `DELETE` | `/api/links/:slug` | header `X-Delete-Key` → 204 |
| `GET` | `/api/check/:slug` | `{available}` |
| `GET` | `/:slug` | 302 redirect to the app |

## Settings (`wrangler.toml`)

- `APP_URL`: where the app lives (redirect target).
- `ALLOWED_ORIGINS`: origins allowed to call the API from the browser. If you add a custom domain or another host, add it here.
- Optional custom domain, e.g. `r.yoursite.com`: Cloudflare dashboard → Workers → recap-links → Settings → Domains & Routes.
