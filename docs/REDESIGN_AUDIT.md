# REDESIGN AUDIT — Moldova Badminton

Date: 2026-11-30 · Branch: `feat/sports-federation-redesign` · Base: `d76ea28`

## 1. Architecture

- Vite 8 + React 19 + TS, SPA via `BrowserRouter` (react-router-dom 7).
- Styling: hand-written CSS, `index.css` (tokens/fonts, ~317 lines) + `App.css` (~1271 lines) + `admin/Admin.css` (~375).
- Fonts: self-hosted Onest + Unbounded woff2 in `public/fonts/` with `<link rel=preload>`; `--font-brand`/`--font-body` vars.
- Server: `server/index.mjs` + `site-api.mjs` — plain Node http, serves `dist/`, SPA fallback, `/api/site` GET/PUT, `/api/login`, `/api/upload`, `/uploads/*`. Auth = `x-admin-user`/`x-admin-password` headers vs `ADMIN_USER`/`ADMIN_PASSWORD` env.
- Data: `data/site.json` (live, gitignored) seeded from `data/site.seed.json` (tracked). Uploads in `data/uploads/` (writable disk required).
- Deploy: Plesk Passenger via `server/app.cjs`; Git deploy of repo incl. built `dist/`.

## 2. Routes

`/`, `/about`, `/documents`, `/competitions` (+`/rules`, `/results`, `/:id`), `/news`, `/news/:slug`, `/clubs`, `/team`, `/contact`, `/admin`, `*` → `/`. All exist; admin sits outside `Layout`.

## 3. Content lifecycle

SiteProvider fetches `/api/site` → `normalizeSite()` → context. Admin tabs mutate SiteData → `save()` PUTs normalized JSON (header auth). News body stored as string; rendered via `isHtml`? sanitized HTML : paragraphs. Uploads POST `/api/upload` → `/uploads/<name>`.

## 4. Data models (`src/data/site.ts`)

- `SiteData`: contact, about, documents[], news[], clubs[], tournaments[], generalRules[], team[].
- `SiteNews`: id, slug, status(draft|published), date, title, excerpt, body, image?, sourceUrl?, category?. **Not localized.**
- `SiteTournament`: id, name, dateStart, dateEnd, place, image?, description, registrationHref?, contactName, contactPhone, rulesHref?, resultsHref?. **Not localized** (name/description single-language).
- `SiteClub`: id, name, city, hall, contact.
- `SiteTeamMember`: id, category(u13|u15|u17|senior), lastName, firstName, photo?, rank, coach, club.
- `SiteAbout`: fully `Localized {ro,ru}` incl. activities[], leadership[].
- `SiteDocument`/`SiteRuleDoc`: `Localized` title + href (+citation).
- `normalizeSite()` is defensive: fills defaults, legacy `dates`/`name`/`facebookUrl` fallbacks. String→Localized coercion exists.

## 5. i18n

- `LOCALES=['ro','ru']`, key `mbf-locale`, typed `Messages` tree in `messages.ts` (ro+ru literals).
- `formatPostDate/formatDateRange` hardcode `'ro'|'ru'` locale and ro-MD/ru-RU tags.
- Provider sets `document.lang`, title, meta description from messages.

## 6. Components

Layout (header `.top`, brand, nav, LangSwitch, mobile-nav, footer inline), PageShell, PageHeader, Section, Subnav, EmptyState, Notice, DataTable, admin tabs (About/Contact/News/Calendar?/Competitions/Team), FileField, MediaField, RichEditor, auth helpers.

## 7. Confirmed issues

1. `upcomingTournaments()` sorts only — **past events stay in "upcoming"** (spec §3.4.4). Homepage/calendar show completed tournaments.
2. News content not localized; admin writes one language only.
3. No EN locale; `Localized` type fixed to `{ro,ru}` — everywhere `[locale]` indexing assumes two keys.
4. Homepage: plain `<ul>` teasers; no featured/pinned; max 3 items; hero = giant logo + text (no photo, weak).
5. News archive: simple list, no filters/categories taxonomy (category is free string).
6. Tournament list: list rows; no status chip (upcoming/ongoing/done); results page = links filtered by resultsHref only.
7. Clubs/Team: basic `<ul>` lists, no cards/photos for clubs.
8. `data/site.seed.json` nearly empty (news/clubs/tournaments/team all `[]`) → many empty states on fresh install; live site.json has real content.
9. SEO: single static title/description; no per-page meta, no OG, no sitemap/robots, SPA-only.
10. Admin: RU-only labels, tab strip; NewsTab single-language fields; CalendarTab exists but unused? (verify usage — TABS lacks 'calendar').
11. `.mobile-nav` simple; no EN in LangSwitch (LOCALES order renders buttons).
12. `formatPostDate` uses `T12:00` noon trick — safe; but tournament ongoing detection absent.
13. No tests, no CI. `npm run lint` = oxlint.
14. Footer partner links hardcoded-ish (BWF/BEC text present?), uses site.contact socials.
15. Images: no lazy loading/dimensions → CLS risk.

## 8. Backward-compat strategy

- `Localized` → keep `{ro,ru}` shape + add optional `en`: `type Localized = { ro: string; ru: string; en?: string }`. Read via helper `pick(field, locale)` with fallback ro→ru→en.
- News: add optional `translations?: { ro|ru|en: {title,excerpt,body} }`, `featured?`, `pinned?`, `imageAlt?`, `seoTitle?`, `seoDesc?`, `category?` (from centralized list). Old records untouched; normalize fills `translations` from top-level fields (ro assumed? keep top-level = canonical, translations overlay per-locale; fallback = top-level).
- Locale: add `'en'` to LOCALES + full `en: Messages`. Storage key unchanged.
- Dates: new `tournamentStatus(t, today)` helper; `upcomingTournaments` excludes `end < today`, keeps ongoing; `pastTournaments` for archive.
- No destructive migration; normalize only.

## 9. Risks

- `dist/` is committed — every commit needs fresh `npm run build` or dist drifts.
- Live `data/site.json` has real content not in seed — schema changes must keep normalize non-destructive (PUT round-trips normalized data → unknown keys are dropped by design; new optional keys must be emitted by normalize to persist).
- Admin PUT saves whole site — new fields must round-trip through normalize or they are lost on next save.
- WAF on host may challenge API POSTs — out of scope, noted.

## 10. Implementation plan (condensed)

P1 tokens+components+header/footer; P2 Home sections; P3 all pages; P4 models+EN+news editor fields; P5 admin UI; P6 SEO/a11y; P7 QA. All per spec; no new deps unless needed.
