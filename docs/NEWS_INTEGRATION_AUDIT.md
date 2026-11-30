# News Integration Audit — Altius.md → Moldova Badminton

## Source repo: YR2607/badm_land (altius.md)

- Hosting: **Vercel** (vercel.json, SPA rewrites to /ro/*), Node serverless in `api/`
- Existing API functions: `api/sitemap.ts`, `api/youtube-videos.ts`
- Pattern: `import type { VercelRequest, VercelResponse } from '@vercel/node'`
- Sanity client: `@sanity/client` v6, env `VITE_SANITY_PROJECT_ID`/`SANITY_PROJECT_ID`,
  `VITE_SANITY_DATASET`/`SANITY_DATASET` (default `production`),
  `VITE_SANITY_API_VERSION` (default `2024-01-01`), `useCdn: true`

### Sanity `post` (altius/schemaTypes/post.ts)
Fields: title*, slug*, excerpt, content (Portable Text blocks), image* (asset),
date* (datetime), category* (reference→category), author (reference), featured,
seoTitle, seoDescription. Drafts = `drafts.*` ids — excluded via `!(_id in path("drafts.**"))`.
Categories referenced in UI: `news` (club news), `world`, `event`.
Note: frontend `Blog.tsx` does NOT list posts — only BWF + clubEmbeds. Posts exist
in CMS and are reachable via /:lang/blog/:slug (fetchPostBySlug).

### Sanity `clubEmbed` (altius/schemaTypes/clubEmbed.ts)
Fields: title*, kind* (`news`|`event`), publishedAt* (datetime), cover* (image),
coverAlt, url (text — may be a URL or raw `<iframe>` HTML), coverUrl (url),
description. Queried via `fetchClubEmbeds()`.

### BWF feed
`public/data/bwf_news.json` = `{ scraped_at, items[20] }`.
Item: `{ title, href, img, preview, date }`. Refreshed by
`.github/workflows/bwf_scrape.yml` (every 4h) → `scripts/bwf_scrape.py`.
In serverless, `public/` is not on disk — fetch `https://<host>/data/bwf_news.json`
at runtime.

## Destination repo: moldova-badminton

- Node http server `server/index.mjs` + `server/site-api.mjs`, JSON storage
  `data/site.json`, admin auth via `x-admin-user`/`x-admin-password` headers.
- New: `server/external-news.mjs` (fetch+normalize+cache), routes
  `GET /api/external-news`, `POST /api/external-news/refresh` (admin).
- Frontend: unified feed merges `site.news` (published) with external items.
  External items link out to `originalUrl` (no local article page, no content
  reproduction); local items keep `/news/:slug`.

## Decisions
- External records never written to data/site.json.
- Altius posts keep their category (`news`→Altius, `world`/`event` mapped);
  BWF → `world`. Source labels: MBF / ALTIUS / BWF.
- Admin "External sources" tab: status + refresh; settings persisted in
  site.json (`externalNews` section, backward-compatible optional field).
