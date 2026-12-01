# SEO + GEO/AEO Implementation

Complete search & AI-search infrastructure for moldovabadminton.md.

## 1. Architecture

The site is a **Vite + React 19 SPA (CSR)** served by a plain Node server
(`server/index.mjs`). Instead of a costly SSR rewrite, SEO is implemented as a
**server-side shell injection** layer:

- `server/seo.mjs` — for every HTML request it builds per-route metadata,
  JSON-LD, hreflang alternates and a **semantic HTML fallback** injected into
  `<div id="root">`. React replaces the fallback on mount; crawlers without JS
  (most AI bots, Bing, social scrapers) get real, crawlable content.
- `server/seo-audit.mjs` — content audit shared by the admin endpoint and CI.
- `scripts/seo-check.mjs` — full HTTP-level CI audit (`npm run seo:check`).
- Dynamic `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/llms-full.txt` — always
  generated from `site.json`, never stale.

Request flow: `/api/*` → site-api → SEO file routes (sitemap/robots/llms) →
static dist files → **SPA route → injected index.html**.

## 2. Installed dependencies

**None.** The whole implementation is zero-dependency Node/React — by design:
the codebase is small, the server is custom, and every check runs on real HTTP
output rather than build-time guesses. Lighthouse runs via `npx` in CI only.

## 3. Tools chosen (and rejected)

| Tool | Decision |
| --- | --- |
| Custom `seo-check` script | ✅ Chosen — checks the *actual served output* |
| Lighthouse (via npx in CI) | ✅ Non-blocking weekly/PR performance audit |
| next-seo / react-helmet | ❌ Client-side only — invisible to non-JS crawlers |
| vite-plugin-ssr / full SSR | ❌ Full-app rewrite, disproportionate cost |
| Screaming Frog / external crawlers | ❌ External service; script covers needs in-repo |

## 4. SEO configuration

- **Titles/descriptions**: static routes in `SEO_TEXT` inside `server/seo.mjs`
  (ro/ru/en); news uses `seoTitle`/`seoDesc` fields (already in the admin CMS),
  tournaments use name/description.
- **Canonical**: self-referencing per locale. `ro` = clean URL, `ru`/`en` =
  `?lang=` URLs (locale is query-param based, see below).
- **OG/Twitter**: full coverage incl. `og:locale`, per-page `og:image`
  (article/tournament image, federation mark as default).
- **Robots meta**: `index,follow` on public pages; `noindex,nofollow` on
  `/admin`; `noindex,follow` on 404s (which also return real HTTP 404).
- **`?lang=` locale URLs**: `I18nProvider` reads `?lang` on boot (priority over
  localStorage); the language switcher writes it back via `replaceState`, so
  every language version is an addressable, indexable URL.
- **Verification tokens**: `GOOGLE_SITE_VERIFICATION` / `BING_SITE_VERIFICATION`
  env vars inject the meta tags when set.

## 5. AI crawler policy (robots.txt)

Search/answer bots explicitly allowed: `OAI-SearchBot`, `ChatGPT-User`,
`PerplexityBot`, `Perplexity-User`, `Claude-SearchBot`.

Training crawlers currently **allowed** (federation wants visibility — flip to
`Disallow: /` in `server/seo.mjs` `buildRobots()` to opt out): `GPTBot`,
`ClaudeBot`, `Google-Extended`, `Applebot-Extended`, `CCBot`, `Bytespider`,
`meta-externalagent`, `Amazonbot`, `DuckAssistBot`, `YouBot`.

`/admin` and `/api/` disallowed for `*`. Crawlers get real content via the
server-side fallback — no cloaking, identical content users see.

## 6. Sitemap

`/sitemap.xml` generated live: 10 static routes + every published news slug +
every tournament, each with `xhtml:link` alternates for ro/ru/en + `x-default`,
`lastmod` from content dates, changefreq/priority for hub pages. Admin/API
routes excluded by construction.

## 7. Schema.org (JSON-LD, injected into every page)

| Type | Where | Notes |
| --- | --- | --- |
| `SportsOrganization` | all pages | founding 1992, BWF/BEC membership, contactPoint, sameAs |
| `WebSite` | all pages | `inLanguage: ro/ru/en` |
| `WebPage` | public pages | + `BreadcrumbList` where nested |
| `NewsArticle` | `/news/:slug` | headline, datePublished, image, `isBasedOn` (source attribution) |
| `SportsEvent` | `/competitions/:id` | dates, venue, eventStatus |

Only real data is emitted — no invented ratings/reviews.

## 8. GEO/AEO features

- `llms.txt` + `llms-full.txt` — site summary, page inventory, org identity,
  membership, contact, feeds.
- Semantic fallback HTML: `<nav>`, `<main>`, `<h1>`, `<article>`, `<time>`,
  `<dl>` facts — real content for non-JS parsers.
- `?lang=` per-language URLs give AI engines separately citable locales.
- Publication dates in meta (`article:published_time`) + `datePublished` schema.
- `isBasedOn` source attribution on syndicated news.

## 9. Adding SEO to a new page

1. Add the route to `STATIC_ROUTES` in `server/seo.mjs`.
2. Add title/description under `SEO_TEXT[lang].pages['/route']` for all 3 langs.
3. Add a fallback branch in `renderFallback()` if it has real content.
4. Client-side: call `usePageMeta()` in the page component as usual.
5. If it's private — prefix with `/admin` (noindex is automatic).

## 10. Adding a new language

1. `LOCALES` in `server/seo.mjs` + `src/i18n/locale.ts`.
2. `SEO_TEXT[lang]` block (nav + pages + labels).
3. `messages[lang]` in `src/i18n/messages.ts`.
4. `og:locale` mapping in `renderShell()` (`xx_YY`).
Hreflang, sitemap alternates and `?lang=` pick the locale up automatically.

## 11. CI workflow — `.github/workflows/seo.yml`

Runs on PRs, pushes to `main`, weekly (Mon 06:00 UTC), and manually:

- `npm run lint` + `npm run build`
- `npm run seo:check` — boots prod server, verifies all routes × 3 langs:
  HTTP status, title, description, canonical, robots meta, hreflang count,
  JSON-LD validity, `<h1>` presence, /admin noindex, real 404, internal links,
  sitemap validity + coverage, robots.txt rules, llms.txt, `/api/site` sanity,
  content audit. Writes a markdown report to the job summary.
  **Fails only on CRITICAL findings.**
- Lighthouse (npx, headless Chrome) — non-blocking, JSON report as artifact.

## 12. Google Search Console

1. https://search.google.com/search-console → Add property → `moldovabadminton.md`
2. Verification: set `GOOGLE_SITE_VERIFICATION=<token>` in the server `.env`,
   restart the app — the meta tag is injected automatically.
3. Submit `https://moldovabadminton.md/sitemap.xml`.

## 13. Bing Webmaster Tools

1. https://www.bing.com/webmasters → import from GSC or add manually.
2. Or set `BING_SITE_VERIFICATION=<token>` in `.env` + restart.

## 14. Environment variables

| Var | Purpose | Required |
| --- | --- | --- |
| `SITE_URL` | Canonical origin for sitemap/canonical/OG/schema | prod: yes |
| `GOOGLE_SITE_VERIFICATION` | GSC meta token | optional |
| `BING_SITE_VERIFICATION` | Bing meta token | optional |
| `ADMIN_USER` / `ADMIN_PASSWORD` | admin + `/api/seo-report` auth | yes |
| `DATA_DIR`, `SEED_FILE`, `PORT` | existing server config | — |
| `ALTIUS_NEWS_API_URL` | external feed | optional |

## 15. Remaining manual steps

- Set `SITE_URL=https://moldovabadminton.md` in the production `.env`.
- Restart the Node app in Plesk (server code changed).
- Verify GSC/Bing tokens if desired (meta tags auto-inject).
- Fill EN document titles / contact email to clear LOW findings.

## 16. Maintenance

- `npm run seo:check` before releases — must stay CRITICAL-free.
- Keep `SEO_TEXT` in `server/seo.mjs` in sync when page copy changes.
- Audit findings also live in the admin UI: **Admin → SEO**.
- Weekly CI run watches for regressions automatically.
