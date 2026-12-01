// SEO content audit — checks site.json content against what the SEO layer emits.
// Shared by the admin endpoint (/api/seo-report) and the CI script.
import { STATIC_ROUTES, buildSeo, buildSitemap, siteUrl } from './seo.mjs'

const SEV_ORDER = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 }

function issue(severity, code, message, context = '') {
  return { severity, code, message, context }
}

function strip(text) {
  return String(text ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function isPublishedNews(item) {
  return item && item.status !== 'draft' && item.slug
}

function loc(field) {
  if (!field || typeof field !== 'object') return { ro: '', ru: '', en: '' }
  return field
}

export function auditSite(site) {
  const base = siteUrl()
  const issues = []
  const langs = ['ro', 'ru', 'en']

  if (!process.env.SITE_URL) {
    issues.push(issue('LOW', 'site-url-default', 'SITE_URL env not set — using default https://moldovabadminton.md'))
  }

  // ——— Per-route meta (static pages) ———
  const titles = new Map()
  const descriptions = new Map()
  let indexableCount = 0
  for (const route of STATIC_ROUTES) {
    for (const lang of langs) {
      const meta = buildSeo(route, lang, site)
      if (!meta.title) {
        issues.push(issue('CRITICAL', 'missing-title', `Route ${route} (${lang}) has no <title>`))
      }
      if (!meta.description && route !== '/') {
        issues.push(issue('HIGH', 'missing-description', `Route ${route} (${lang}) has no meta description`))
      }
      if (meta.description && strip(meta.description).length > 165) {
        issues.push(
          issue('MEDIUM', 'long-description', `Meta description >165 chars on ${route} (${lang})`, `${strip(meta.description).length} chars`),
        )
      }
      if (meta.robots.startsWith('index')) indexableCount += 1
      const tKey = meta.title
      if (!titles.has(tKey)) titles.set(tKey, [])
      titles.get(tKey).push(`${route} (${lang})`)
      if (meta.description) {
        const dKey = meta.description
        if (!descriptions.has(dKey)) descriptions.set(dKey, [])
        descriptions.get(dKey).push(`${route} (${lang})`)
      }
    }
  }
  for (const [title, where] of titles) {
    const distinctRoutes = new Set(where.map((w) => w.split(' ')[0]))
    if (distinctRoutes.size > 1 && title !== 'Moldavian Badminton Federation') {
      issues.push(issue('MEDIUM', 'duplicate-title', `Duplicate <title> "${title}"`, where.join(', ')))
    }
  }

  // ——— News items ———
  const news = site.news ?? []
  const published = news.filter(isPublishedNews)
  const slugs = new Set()
  for (const item of published) {
    if (slugs.has(item.slug)) {
      issues.push(issue('HIGH', 'duplicate-slug', `Duplicate news slug "${item.slug}"`))
    }
    slugs.add(item.slug)
    if (!item.date) issues.push(issue('HIGH', 'news-no-date', `News "${item.slug}" has no publication date`))
    if (!strip(item.title)) issues.push(issue('HIGH', 'news-no-title', `News "${item.slug}" has no title`))
    if (!item.seoDesc && !strip(item.excerpt)) {
      issues.push(issue('MEDIUM', 'news-no-desc', `News "${item.slug}": no seoDesc and no excerpt for meta description`))
    }
    if (item.image && !strip(item.imageAlt)) {
      issues.push(issue('MEDIUM', 'news-no-alt', `News "${item.slug}": image has no alt text`))
    }
    if (!item.image) issues.push(issue('LOW', 'news-no-image', `News "${item.slug}": no image (weaker social/AI previews)`))
    const tr = item.translations ?? {}
    if (!strip(tr.en?.title)) issues.push(issue('MEDIUM', 'news-no-en', `News "${item.slug}": no EN translation`))
    if (!strip(tr.ru?.title)) issues.push(issue('LOW', 'news-no-ru', `News "${item.slug}": no RU translation`))
    if (strip(item.body).length < 200) {
      issues.push(issue('LOW', 'news-thin', `News "${item.slug}": body under 200 chars`))
    }
    // per-locale meta sanity
    const meta = buildSeo(`/news/${item.slug}`, 'ro', site)
    if (meta.robots !== 'index,follow') {
      issues.push(issue('CRITICAL', 'news-noindex', `Published news "${item.slug}" resolves to noindex`))
    }
  }
  const drafts = news.length - published.length

  // ——— Tournaments ———
  for (const row of site.tournaments ?? []) {
    if (!row.id) {
      issues.push(issue('HIGH', 'tournament-no-id', `Tournament "${row.name}" has no id (not linkable)`))
      continue
    }
    if (!row.dateStart) issues.push(issue('HIGH', 'tournament-no-date', `Tournament "${row.name}" has no start date`))
    if (row.dateStart && row.dateEnd && row.dateEnd < row.dateStart) {
      issues.push(issue('MEDIUM', 'tournament-bad-dates', `Tournament "${row.name}": end date before start date`))
    }
    if (!row.image) issues.push(issue('LOW', 'tournament-no-image', `Tournament "${row.name}": no image`))
    if (!row.place) issues.push(issue('LOW', 'tournament-no-place', `Tournament "${row.name}": no venue`))
    const meta = buildSeo(`/competitions/${row.id}`, 'ro', site)
    if (!meta.description) {
      issues.push(issue('MEDIUM', 'tournament-no-desc', `Tournament "${row.name}": no description for meta`))
    }
  }

  // ——— Localized content coverage ———
  const about = site.about ?? {}
  for (const key of ['title', 'lede', 'intro', 'activitiesTitle', 'leadershipTitle']) {
    const f = loc(about[key])
    if (!f.en) issues.push(issue('MEDIUM', `about-no-en-${key}`, `About "${key}": EN translation missing`))
  }
  for (const [i, activity] of (about.activities ?? []).entries()) {
    if (!loc(activity.text).en) issues.push(issue('LOW', 'about-activity-no-en', `About activity #${i + 1}: EN missing`))
  }
  for (const doc of site.documents ?? []) {
    if (!loc(doc.title).en) issues.push(issue('LOW', 'doc-no-en', `Document "${loc(doc.title).ro || doc.id}": EN title missing`))
  }

  // ——— Contact / identity ———
  const contact = site.contact ?? {}
  if (!contact.email) issues.push(issue('LOW', 'no-email', 'No contact email — weakens Organization schema and trust signals'))
  if (!(contact.phones ?? []).length && !(contact.people ?? []).length) {
    issues.push(issue('MEDIUM', 'no-contact', 'No contact phone or person — Organization schema has no contactPoint'))
  }
  const socials = Object.values(contact.social ?? {}).filter(Boolean)
  if (!socials.length) issues.push(issue('LOW', 'no-socials', 'No social profiles — sameAs links missing from schema'))

  // ——— Sitemap sanity ———
  const sitemap = buildSitemap(site)
  const urlCount = (sitemap.match(/<url>/g) ?? []).length
  if (sitemap.includes('/admin')) {
    issues.push(issue('CRITICAL', 'admin-in-sitemap', '/admin appears in sitemap.xml'))
  }
  for (const item of published) {
    if (!sitemap.includes(`/news/${item.slug}`)) {
      issues.push(issue('HIGH', 'news-missing-sitemap', `Published news "${item.slug}" missing from sitemap`))
    }
  }

  issues.sort((a, b) => SEV_ORDER[a.severity] - SEV_ORDER[b.severity])

  return {
    generatedAt: new Date().toISOString(),
    siteUrl: base,
    stats: {
      indexablePages: indexableCount / 1 | 0,
      sitemapUrls: urlCount,
      newsPublished: published.length,
      newsDrafts: drafts,
      tournaments: (site.tournaments ?? []).length,
      documents: (site.documents ?? []).length,
      issuesTotal: issues.length,
      critical: issues.filter((i) => i.severity === 'CRITICAL').length,
      high: issues.filter((i) => i.severity === 'HIGH').length,
    },
    issues,
  }
}
