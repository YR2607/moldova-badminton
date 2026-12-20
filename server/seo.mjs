// Server-side SEO layer for the CSR SPA.
// Builds per-route metadata, JSON-LD and a semantic HTML fallback injected into
// index.html so crawlers without JavaScript still get real content.
import fs from 'node:fs'
import { safeDecode } from './http.mjs'
import { todayIso } from './today.mjs'

const LOCALES = ['ro', 'ru', 'en']
const DEFAULT_LOCALE = 'ro'
const SITE_NAME = 'Moldavian Badminton Federation'
const SITE_ABBR = 'MBF'

export function siteUrl() {
  return (process.env.SITE_URL || 'https://moldovabadminton.md').replace(/\/+$/, '')
}

export function isLocale(value) {
  return LOCALES.includes(value)
}

// Localized page titles/descriptions for static routes.
// Keep in sync with src/i18n/messages.ts page strings.
const SEO_TEXT = {
  ro: {
    metaDesc:
      'Moldavian Badminton Federation — site oficial. Competiții, cluburi, lot național, documente oficiale.',
    nav: {
      home: 'Acasă',
      about: 'Despre federație',
      competitions: 'Competiții',
      news: 'Știri',
      clubs: 'Cluburi',
      team: 'Lot național',
      documents: 'Documente oficiale',
      contact: 'Contact',
    },
    pages: {
      '/': ['Moldavian Badminton Federation', ''],
      '/about': [
        'Despre federație',
        'Federația Sportivă Națională de Badminton din Republica Moldova — fondată în 1992, membră Badminton Europe din 1995.',
      ],
      '/documents': [
        'Documente oficiale',
        'Documente oficiale, acte normative și regulamente ale federației.',
      ],
      '/competitions': [
        'Calendar competiții',
        'Turnee naționale și internaționale: calendar, regulamente și rezultate.',
      ],
      '/competitions/results': [
        'Rezultate',
        'Rezultatele competițiilor naționale și linkuri către protocoale.',
      ],
      '/news': [
        'Știri',
        'Știrile federației, clubul Altius și badmintonul mondial — într-un singur flux.',
      ],
      '/clubs': ['Cluburi', 'Cluburile de badminton afiliate din Republica Moldova.'],
      '/team': ['Lot național', 'Sportivii și stafful lotului național de badminton al Moldovei.'],
      '/contact': ['Contact', 'Datele de contact ale Federației de badminton a Republicii Moldova.'],
      '/privacy': ['Politica de confidențialitate', 'Cum prelucrăm datele vizitatorilor și ce cookie-uri folosim pe moldovabadminton.md.'],
    },
    labels: {
      published: 'Publicat',
      updated: 'Actualizat',
      upcoming: 'Urmează',
      ongoing: 'În desfășurare',
      completed: 'Finalizat',
      readMore: 'Citește',
      sections: 'Secțiuni',
      intl: 'Organizații internaționale',
    },
  },
  ru: {
    metaDesc:
      'Moldavian Badminton Federation — официальный сайт. Соревнования, клубы, сборная, документы.',
    nav: {
      home: 'Главная',
      about: 'О федерации',
      competitions: 'Соревнования',
      news: 'Новости',
      clubs: 'Клубы',
      team: 'Сборная',
      documents: 'Официальные документы',
      contact: 'Контакты',
    },
    pages: {
      '/': ['Moldavian Badminton Federation', ''],
      '/about': [
        'О федерации',
        'Федерация бадминтона Республики Молдова — основана в 1992, член Badminton Europe с 1995.',
      ],
      '/documents': [
        'Официальные документы',
        'Официальные документы, нормативные акты и регламенты федерации.',
      ],
      '/competitions': [
        'Календарь соревнований',
        'Национальные и международные турниры: календарь, регламенты и результаты.',
      ],
      '/competitions/results': [
        'Результаты',
        'Итоги национальных соревнований и ссылки на протоколы.',
      ],
      '/news': [
        'Новости',
        'Новости федерации, клуба Altius и мирового бадминтона — в одной ленте.',
      ],
      '/clubs': ['Клубы', 'Аффилированные клубы бадминтона Республики Молдова.'],
      '/team': ['Сборная', 'Спортсмены и тренерский штаб национальной сборной Молдовы.'],
      '/contact': ['Контакты', 'Контактные данные Федерации бадминтона Республики Молдова.'],
      '/privacy': ['Политика конфиденциальности', 'Как мы обрабатываем данные посетителей и какие cookie используем на moldovabadminton.md.'],
    },
    labels: {
      published: 'Опубликовано',
      updated: 'Обновлено',
      upcoming: 'Предстоит',
      ongoing: 'Идёт сейчас',
      completed: 'Завершено',
      readMore: 'Подробнее',
      sections: 'Разделы',
      intl: 'Международные организации',
    },
  },
  en: {
    metaDesc:
      'Moldavian Badminton Federation — official website. Competitions, clubs, national team, documents.',
    nav: {
      home: 'Home',
      about: 'Federation',
      competitions: 'Competitions',
      news: 'News',
      clubs: 'Clubs',
      team: 'National team',
      documents: 'Official documents',
      contact: 'Contact',
    },
    pages: {
      '/': ['Moldavian Badminton Federation', ''],
      '/about': [
        'About the federation',
        'The Moldavian Badminton Federation — founded in 1992, member of Badminton Europe since 1995.',
      ],
      '/documents': [
        'Official documents',
        'Official documents, regulations and policies of the federation.',
      ],
      '/competitions': [
        'Competition calendar',
        'National and international tournaments: calendar and results.',
      ],
      '/competitions/results': [
        'Results',
        'Results of national competitions and links to official protocols.',
      ],
      '/news': ['News', 'Federation news, Altius club and world badminton — in a single feed.'],
      '/clubs': ['Clubs', 'Affiliated badminton clubs of the Republic of Moldova.'],
      '/team': ['National team', 'Athletes and staff of the Moldovan national badminton team.'],
      '/contact': ['Contact', 'Contact details of the Moldavian Badminton Federation.'],
      '/privacy': ['Privacy policy', 'How we process visitor data and which cookies we use on moldovabadminton.md.'],
    },
    labels: {
      published: 'Published',
      updated: 'Updated',
      upcoming: 'Upcoming',
      ongoing: 'Ongoing',
      completed: 'Completed',
      readMore: 'Read more',
      sections: 'Sections',
      intl: 'International organisations',
    },
  },
}

function esc(value) {
  return String(value ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
}

function pick(field, lang) {
  if (!field || typeof field !== 'object') return typeof field === 'string' ? field : ''
  return field[lang] || field.ro || field.ru || field.en || ''
}

function localizedNews(item, lang) {
  const overlay = item?.translations?.[lang]
  return {
    title: overlay?.title || item?.title || '',
    excerpt: overlay?.excerpt || item?.excerpt || '',
    body: overlay?.body || item?.body || '',
  }
}

export function readSite(siteFile) {
  try {
    return JSON.parse(fs.readFileSync(siteFile, 'utf8'))
  } catch {
    return {}
  }
}

function abs(url, base) {
  if (!url) return ''
  if (url.startsWith('http')) return url
  return `${base}${url.startsWith('/') ? '' : '/'}${url}`
}

function isPublishedNews(item) {
  return item && item.status !== 'draft' && item.slug
}

function tournamentStatus(row, today) {
  const start = (row.dateStart || '').slice(0, 10)
  const end = (row.dateEnd || row.dateStart || '').slice(0, 10)
  if (!start) return 'upcoming'
  if (end && end < today) return 'completed'
  if (start > today) return 'upcoming'
  return 'ongoing'
}

function stripHtml(text) {
  return String(text ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }

function decodeEntities(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, name) => {
    if (name[0] !== '#') return ENTITIES[name.toLowerCase()] ?? match
    const code = name[1].toLowerCase() === 'x' ? parseInt(name.slice(2), 16) : Number(name.slice(1))
    return code <= 0x10ffff ? String.fromCodePoint(code) : match
  })
}

function plainText(html) {
  return decodeEntities(stripHtml(html)).replace(/\s+/g, ' ').trim()
}

function truncate(text, max = 160) {
  const clean = plainText(text)
  if (clean.length <= max) return clean
  return `${clean.slice(0, max - 1).trimEnd()}…`
}

// ——— Route model ——————————————————————————————————————————

export const STATIC_ROUTES = [
  '/',
  '/about',
  '/documents',
  '/competitions',
  '/competitions/results',
  '/news',
  '/clubs',
  '/team',
  '/contact',
  '/privacy',
]

const NAV_ORDER = [
  ['/', 'home'],
  ['/about', 'about'],
  ['/competitions', 'competitions'],
  ['/news', 'news'],
  ['/clubs', 'clubs'],
  ['/team', 'team'],
  ['/documents', 'documents'],
  ['/contact', 'contact'],
]

export function resolveRoute(pathname) {
  const path = pathname === '/' ? '/' : pathname.replace(/\/+$/, '') || '/'
  if (path === '/admin' || path.startsWith('/admin/')) return { type: 'admin' }
  if (STATIC_ROUTES.includes(path)) return { type: 'page', path }
  const newsMatch = path.match(/^\/news\/([^/]+)$/)
  if (newsMatch) return { type: 'news', slug: safeDecode(newsMatch[1]) ?? newsMatch[1] }
  const compMatch = path.match(/^\/competitions\/([^/]+)$/)
  if (compMatch) return { type: 'tournament', id: safeDecode(compMatch[1]) ?? compMatch[1] }
  return { type: 'notfound', path }
}

// ——— JSON-LD ——————————————————————————————————————————————

function orgJsonLd(base, site) {
  const contact = site.contact ?? {}
  const socials = Object.values(contact.social ?? {}).filter(Boolean)
  const person = contact.people?.[0]
  const org = {
    '@type': 'SportsOrganization',
    '@id': `${base}/#org`,
    name: SITE_NAME,
    alternateName: SITE_ABBR,
    url: `${base}/`,
    logo: `${base}/federation-mark-hi.png`,
    sport: 'Badminton',
    foundingDate: '1992',
    address: { '@type': 'PostalAddress', addressCountry: 'MD' },
    memberOf: [
      {
        '@type': 'Organization',
        name: 'Badminton World Federation',
        alternateName: 'BWF',
        url: 'https://bwfbadminton.com',
      },
      {
        '@type': 'SportsOrganization',
        name: 'Badminton Europe',
        alternateName: 'BEC',
        url: 'https://badmintoneurope.com',
      },
    ],
  }
  const contactPoint = {}
  if (contact.email) contactPoint.email = contact.email
  const phone = person?.phone || contact.phones?.[0]
  if (phone) contactPoint.telephone = phone
  if (person?.name) contactPoint.name = person.name
  if (Object.keys(contactPoint).length) {
    contactPoint['@type'] = 'ContactPoint'
    contactPoint.contactType = 'general inquiries'
    contactPoint.availableLanguage = ['ro', 'ru', 'en']
    org.contactPoint = contactPoint
  }
  if (socials.length) org.sameAs = socials
  return org
}

function websiteJsonLd(base) {
  return {
    '@type': 'WebSite',
    '@id': `${base}/#site`,
    url: `${base}/`,
    name: SITE_NAME,
    alternateName: SITE_ABBR,
    publisher: { '@id': `${base}/#org` },
    inLanguage: LOCALES,
  }
}

function webpageJsonLd(base, route, meta, lang) {
  return {
    '@type': 'WebPage',
    '@id': `${meta.canonical}#page`,
    url: meta.canonical,
    name: meta.title,
    description: meta.description,
    isPartOf: { '@id': `${base}/#site` },
    about: { '@id': `${base}/#org` },
    inLanguage: lang,
    breadcrumb: { '@id': `${meta.canonical}#breadcrumb` },
  }
}

function breadcrumbJsonLd(base, items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  }
}

function newsJsonLd(base, item, content, meta, lang) {
  const article = {
    '@type': 'NewsArticle',
    '@id': `${meta.canonical}#article`,
    headline: content.title,
    description: truncate(content.excerpt || content.body, 200),
    inLanguage: lang,
    mainEntityOfPage: meta.canonical,
    isPartOf: { '@id': `${base}/#site` },
    author: { '@id': `${base}/#org` },
    publisher: { '@id': `${base}/#org` },
  }
  if (item.date) article.datePublished = item.date.slice(0, 10)
  if (item.image) article.image = [abs(item.image, base)]
  if (item.category) article.articleSection = item.category
  if (item.sourceUrl) article.isBasedOn = item.sourceUrl
  return article
}

function eventJsonLd(base, row, meta, status) {
  const event = {
    '@type': 'SportsEvent',
    '@id': `${meta.canonical}#event`,
    name: row.name,
    url: meta.canonical,
    sport: 'Badminton',
    organizer: { '@id': `${base}/#org` },
    eventStatus: `https://schema.org/${
      status === 'completed' ? 'EventCompleted' : status === 'ongoing' ? 'EventScheduled' : 'EventScheduled'
    }`,
  }
  if (row.dateStart) event.startDate = row.dateStart.slice(0, 10)
  if (row.dateEnd || row.dateStart) event.endDate = (row.dateEnd || row.dateStart).slice(0, 10)
  if (row.place) event.location = { '@type': 'Place', name: row.place }
  if (row.image) event.image = [abs(row.image, base)]
  const desc = truncate(row.description, 300)
  if (desc) event.description = desc
  return event
}

// ——— Metadata resolution —————————————————————————————————

function pageMetaFor(pathname, site, lang, base) {
  const route = resolveRoute(pathname)
  const t = SEO_TEXT[lang]
  const today = todayIso()
  const meta = {
    route,
    lang,
    title: SITE_NAME,
    description: t.metaDesc,
    canonical: `${base}${canonicalPath(pathname, lang)}`,
    ogType: 'website',
    image: '',
    robots: 'index,follow',
    crumbs: [],
    published: '',
    updated: '',
  }

  if (route.type === 'admin') {
    meta.title = `Admin · ${SITE_ABBR}`
    meta.description = ''
    meta.robots = 'noindex,nofollow'
    meta.canonical = `${base}/admin`
    return meta
  }
  if (route.type === 'notfound') {
    meta.title = `404 · ${SITE_NAME}`
    meta.robots = 'noindex,follow'
    return meta
  }
  if (route.type === 'page') {
    const [title, desc] = t.pages[route.path] ?? [SITE_NAME, t.metaDesc]
    meta.title = route.path === '/' ? SITE_NAME : `${title} · ${SITE_NAME}`
    meta.description = desc || t.metaDesc
    if (route.path !== '/') {
      meta.crumbs = [
        { name: t.nav.home, url: `${base}/` },
        { name: title, url: meta.canonical },
      ]
    }
    return meta
  }
  if (route.type === 'news') {
    const item = (site.news ?? []).find((n) => n.slug === route.slug)
    if (!item || !isPublishedNews(item)) {
      meta.title = `404 · ${SITE_NAME}`
      meta.robots = 'noindex,follow'
      meta.notfound = true
      return meta
    }
    const content = localizedNews(item, lang)
    meta.title = `${item.seoTitle || content.title} · ${SITE_ABBR}`
    meta.description = item.seoDesc || truncate(content.excerpt || content.body) || t.metaDesc
    meta.ogType = 'article'
    meta.image = abs(item.image, base)
    meta.published = (item.date || '').slice(0, 10)
    meta.newsItem = item
    meta.newsContent = content
    meta.crumbs = [
      { name: t.nav.home, url: `${base}/` },
      { name: t.nav.news, url: `${base}/news` },
      { name: content.title, url: meta.canonical },
    ]
    return meta
  }
  if (route.type === 'tournament') {
    const row = (site.tournaments ?? []).find((c) => c.id === route.id)
    if (!row) {
      meta.title = `404 · ${SITE_NAME}`
      meta.robots = 'noindex,follow'
      meta.notfound = true
      return meta
    }
    meta.title = `${row.name} · ${SITE_ABBR}`
    meta.description = truncate(row.description) || `${row.name} — ${row.place || ''}`.trim()
    meta.image = abs(row.image, base)
    meta.tournament = row
    meta.tournamentStatus = tournamentStatus(row, today)
    meta.crumbs = [
      { name: t.nav.home, url: `${base}/` },
      { name: t.nav.competitions, url: `${base}/competitions` },
      { name: row.name, url: meta.canonical },
    ]
    return meta
  }
  return meta
}

function canonicalPath(pathname, lang) {
  const clean = pathname === '/' ? '/' : pathname.replace(/\/+$/, '') || '/'
  return lang === DEFAULT_LOCALE ? clean : `${clean}?lang=${lang}`
}

// ——— Public API ———————————————————————————————————————————

export function buildSeo(pathname, lang, site) {
  const base = siteUrl()
  const meta = pageMetaFor(pathname, site, lang, base)
  const jsonld = [orgJsonLd(base, site), websiteJsonLd(base, lang)]
  if (meta.crumbs.length) jsonld.push(breadcrumbJsonLd(base, meta.crumbs))
  if (meta.route.type !== 'admin' && meta.route.type !== 'notfound') {
    jsonld.push(webpageJsonLd(base, meta.route, meta, lang, meta.crumbs))
  }
  if (meta.newsItem) jsonld.push(newsJsonLd(base, meta.newsItem, meta.newsContent, meta, lang))
  if (meta.tournament) jsonld.push(eventJsonLd(base, meta.tournament, meta, meta.tournamentStatus))
  meta.jsonld = jsonld
  meta.alternates = LOCALES.map((code) => ({
    lang: code,
    url: `${base}${canonicalPath(pathname, code)}`,
  }))
  return meta
}

export function renderShell(html, meta, site) {
  const t = SEO_TEXT[meta.lang]
  const base = siteUrl()
  const head = [
    process.env.GOOGLE_SITE_VERIFICATION
      ? `<meta name="google-site-verification" content="${esc(process.env.GOOGLE_SITE_VERIFICATION)}" />`
      : '',
    process.env.BING_SITE_VERIFICATION
      ? `<meta name="msvalidate.01" content="${esc(process.env.BING_SITE_VERIFICATION)}" />`
      : '',
    `<link rel="canonical" href="${esc(meta.canonical)}" />`,
    ...meta.alternates.map(
      (alt) => `<link rel="alternate" hreflang="${alt.lang}" href="${esc(alt.url)}" />`,
    ),
    `<link rel="alternate" hreflang="x-default" href="${esc(`${base}${meta.route.path ?? '/'}`)}" />`,
    '<link rel="preload" href="/api/site" as="fetch" crossorigin />',
    meta.route.path === '/' ? '<link rel="preload" href="/hero-small.webp" imagesrcset="/hero-small.webp 1x, /hero.webp 2x" as="image" media="(min-width: 860px)" fetchpriority="high" />' : '',
    meta.route.path === '/' ? '<link rel="preload" href="/api/external-news" as="fetch" crossorigin />' : '',
    `<meta name="robots" content="${esc(meta.robots)}" />`,
    `<meta property="og:site_name" content="${esc(SITE_NAME)}" />`,
    `<meta property="og:type" content="${esc(meta.ogType)}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:url" content="${esc(meta.canonical)}" />`,
    `<meta property="og:locale" content="${meta.lang === 'ro' ? 'ro_MD' : meta.lang === 'ru' ? 'ru_MD' : 'en_US'}" />`,
    `<meta property="og:image" content="${esc(meta.image || `${base}/og-image.png`)}" />`,
    ...(meta.image ? [] : ['<meta property="og:image:width" content="1200" />', '<meta property="og:image:height" content="630" />']),
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta name="twitter:description" content="${esc(meta.description)}" />`,
    meta.image ? `<meta name="twitter:image" content="${esc(meta.image)}" />` : '',
    meta.published ? `<meta property="article:published_time" content="${esc(meta.published)}" />` : '',
    `<script type="application/ld+json">${JSON.stringify(meta.jsonld).replace(/</g, '\\u003c')}</script>`,
  ]
    .filter(Boolean)
    .join('\n    ')

  let out = html.replace(/<html lang="[^"]*"/, `<html lang="${meta.lang}"`)
  out = out.replace(/<title>[^<]*<\/title>/, `<title>${esc(meta.title)}</title>`)
  out = out.replace(
    /<meta\s+name="description"[^>]*>/s,
    `<meta name="description" content="${esc(meta.description)}" />`,
  )
  out = out.replace('</head>', `    ${head}\n  </head>`)

  const fallback = renderFallback(meta, site, t)
  out = out.replace('<div id="root"></div>', `<div id="root"><noscript>${fallback}</noscript></div>`)
  return out
}

// ——— Semantic HTML fallback for non-JS crawlers ————————————

function renderFallback(meta, site, t) {
  const nav = NAV_ORDER.map(
    ([to, key]) =>
      `<li><a href="${to === '/' ? '/' : to}${meta.lang === DEFAULT_LOCALE ? '' : `?lang=${meta.lang}`}">${esc(
        t.nav[key],
      )}</a></li>`,
  ).join('')
  const crumbs = meta.crumbs.length
    ? `<nav aria-label="breadcrumbs"><ol>${meta.crumbs
        .map((c) => `<li><a href="${esc(c.url)}">${esc(c.name)}</a></li>`)
        .join('')}</ol></nav>`
    : ''
  const contact = site.contact ?? {}
  const person = contact.people?.[0]
  const footer = `<footer><p>© ${new Date().getFullYear()} ${SITE_NAME} · ${SITE_ABBR}</p>${
    person?.name ? `<p>${esc(person.name)}${person.phone ? ` · ${esc(person.phone)}` : ''}</p>` : ''
  }${contact.email ? `<p><a href="mailto:${esc(contact.email)}">${esc(contact.email)}</a></p>` : ''}</footer>`

  let body = ''
  const route = meta.route
  if (route.type === 'admin' || route.type === 'notfound') {
    body = `<h1>${esc(meta.title)}</h1>`
  } else if (meta.newsItem) {
    const c = meta.newsContent
    body = `<article><h1>${esc(c.title)}</h1>${
      meta.published
        ? `<p><time datetime="${esc(meta.published)}">${esc(meta.published)}</time></p>`
        : ''
    }<p><strong>${esc(c.excerpt)}</strong></p>${paragraphs(c.body)}</article>`
  } else if (meta.tournament) {
    const row = meta.tournament
    body = `<article><h1>${esc(row.name)}</h1><dl>${
      row.dateStart ? `<dt>Date</dt><dd>${esc(row.dateStart)}${row.dateEnd ? ` — ${esc(row.dateEnd)}` : ''}</dd>` : ''
    }${row.place ? `<dt>Location</dt><dd>${esc(row.place)}</dd>` : ''}</dl>${paragraphs(
      row.description,
    )}</article>`
  } else if (route.path === '/about') {
    const about = site.about ?? {}
    body = `<h1>${esc(pick(about.title, meta.lang) || t.pages['/about'][0])}</h1>${paragraphs(
      pick(about.intro, meta.lang),
    )}`
  } else if (route.path === '/news') {
    const items = (site.news ?? []).filter(isPublishedNews)
    body = `<h1>${esc(t.pages['/news'][0])}</h1><ul>${items
      .map(
        (n) =>
          `<li><a href="/news/${esc(n.slug)}${meta.lang === DEFAULT_LOCALE ? '' : `?lang=${meta.lang}`}">${esc(
            localizedNews(n, meta.lang).title,
          )}</a></li>`,
      )
      .join('')}</ul>`
  } else if (route.path === '/competitions' || route.path === '/') {
    const rows = site.tournaments ?? []
    const intro =
      route.path === '/'
        ? `<h1>${SITE_NAME}</h1><p>${esc(meta.description)}</p>`
        : `<h1>${esc(t.pages['/competitions'][0])}</h1>`
    body = `${intro}<ul>${rows
      .map(
        (r) =>
          `<li><a href="/competitions/${esc(r.id)}">${esc(r.name)}</a>${
            r.dateStart ? ` — ${esc(r.dateStart)}` : ''
          }${r.place ? `, ${esc(r.place)}` : ''}</li>`,
      )
      .join('')}</ul>`
    if (route.path === '/') {
      const items = (site.news ?? []).filter(isPublishedNews).slice(0, 8)
      body += `<ul>${items
        .map(
          (n) =>
            `<li><a href="/news/${esc(n.slug)}">${esc(localizedNews(n, meta.lang).title)}</a></li>`,
        )
        .join('')}</ul>`
    }
  } else {
    body = `<h1>${esc(meta.title.replace(/ · .+$/, ''))}</h1><p>${esc(meta.description)}</p>`
  }

  return `<nav aria-label="main"><ul>${nav}</ul></nav><main>${crumbs}${body}</main>${footer}`
}

function paragraphs(text) {
  return String(text ?? '')
    .replace(/<br\s*\/?>|<\/?(p|div|h[1-6]|li|ul|ol|blockquote)\b[^>]*>/gi, '\n\n')
    .split(/\n{2,}/)
    .map(plainText)
    .filter(Boolean)
    .map((p) => `<p>${esc(p)}</p>`)
    .join('')
}

// ——— Sitemap ——————————————————————————————————————————————

export function buildSitemap(site, siteModified = '') {
  const base = siteUrl()
  const urls = []
  const push = (pathname, { lastmod = '', changefreq = '', priority = '' } = {}) => {
    const alternates = LOCALES.map(
      (code) => `      <xhtml:link rel="alternate" hreflang="${code}" href="${esc(`${base}${canonicalPath(pathname, code)}`)}" />`,
    ).join('\n')
    urls.push(`  <url>
    <loc>${esc(`${base}${pathname}`)}</loc>
${alternates}
      <xhtml:link rel="alternate" hreflang="x-default" href="${esc(`${base}${pathname}`)}" />${lastmod ? `\n    <lastmod>${esc(lastmod)}</lastmod>` : ''}${changefreq ? `\n    <changefreq>${changefreq}</changefreq>` : ''}${priority ? `\n    <priority>${priority}</priority>` : ''}
  </url>`)
  }

  const today = new Date().toISOString().slice(0, 10)
  const past = (d) => (d && d <= today ? d : '')
  const contentDate = past(siteModified.slice(0, 10))
  for (const route of STATIC_ROUTES) {
    push(route, {
      lastmod: contentDate,
      changefreq: route === '/' || route === '/news' || route === '/competitions' ? 'weekly' : '',
      priority: route === '/' ? '1.0' : route === '/news' || route === '/competitions' ? '0.9' : '0.7',
    })
  }
  for (const item of site.news ?? []) {
    if (!isPublishedNews(item)) continue
    push(`/news/${item.slug}`, { lastmod: past((item.date || '').slice(0, 10)), priority: '0.8' })
  }
  for (const row of site.tournaments ?? []) {
    if (!row.id) continue
    push(`/competitions/${row.id}`, {
      lastmod: past((row.dateEnd || row.dateStart || '').slice(0, 10)) || contentDate,
      priority: '0.8',
    })
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`
}

// ——— robots.txt ———————————————————————————————————————————

export function buildRobots() {
  const base = siteUrl()
  return `# Moldavian Badminton Federation — robots.txt
#
# Search engine crawlers
User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

# AI search crawlers (used for search/answer engines, not model training)
User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Perplexity-User
Allow: /

User-agent: Claude-SearchBot
Allow: /

# AI training crawlers (content may be used for model training)
# To opt out of AI training, change Allow to "Disallow: /" for these agents.
User-agent: GPTBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Applebot-Extended
Allow: /

User-agent: Bytespider
Allow: /

User-agent: CCBot
Allow: /

User-agent: meta-externalagent
Allow: /

User-agent: Amazonbot
Allow: /

User-agent: DuckAssistBot
Allow: /

User-agent: YouBot
Allow: /

# Default policy for all other crawlers
User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/

Sitemap: ${base}/sitemap.xml
`
}

// ——— llms.txt —————————————————————————————————————————————

export function buildLlmsTxt(site, full = false) {
  const base = siteUrl()
  const t = SEO_TEXT.ro
  const contact = site.contact ?? {}
  const person = contact.people?.[0]
  const phone = person?.phone || contact.phones?.[0] || ''
  const lines = [
    `# ${SITE_NAME} (${SITE_ABBR})`,
    '',
    '> Official website of the national badminton federation of the Republic of Moldova.',
    '> Founded in 1992. Member of Badminton Europe (BEC) since 1995 and part of the',
    '> Badminton World Federation (BWF) governance structure. Languages: ro, ru, en.',
    '',
    '## Pages',
  ]
  for (const route of STATIC_ROUTES) {
    const [title, desc] = t.pages[route] ?? [route, '']
    lines.push(`- [${route === '/' ? 'Home' : title}](${base}${route})${desc ? `: ${desc}` : ''}`)
  }

  const news = (site.news ?? []).filter(isPublishedNews)
  if (news.length) {
    lines.push('', '## News')
    for (const item of news.slice(0, 30)) {
      const c = localizedNews(item, 'en') || localizedNews(item, 'ro')
      lines.push(
        `- [${c.title}](${base}/news/${item.slug})${item.date ? ` (${item.date.slice(0, 10)})` : ''}`,
      )
    }
  }

  const tournaments = site.tournaments ?? []
  if (tournaments.length) {
    lines.push('', '## Tournaments')
    for (const row of tournaments) {
      lines.push(
        `- [${row.name}](${base}/competitions/${row.id})${row.dateStart ? ` (${row.dateStart}${row.dateEnd ? ` — ${row.dateEnd}` : ''})` : ''}${row.place ? ` — ${row.place}` : ''}`,
      )
    }
  }

  lines.push('', '## International membership', '- Badminton World Federation (BWF) — https://bwfbadminton.com', '- Badminton Europe (BEC) — member since 1995 — https://badmintoneurope.com')
  lines.push('', '## Contact')
  if (person?.name) lines.push(`- ${person.name}${phone ? ` — ${phone}` : ''}`)
  if (contact.email) lines.push(`- ${contact.email}`)
  for (const [key, url] of Object.entries(contact.social ?? {})) {
    if (url) lines.push(`- ${key}: ${url}`)
  }
  lines.push('', `Sitemap: ${base}/sitemap.xml`)

  if (full) {
    lines.push('', '## About (full text)')
    const about = site.about ?? {}
    const intro = pick(about.intro, 'en') || pick(about.intro, 'ro')
    if (intro) lines.push(stripHtml(intro))
    for (const activity of about.activities ?? []) {
      const text = pick(activity.text ?? activity, 'en') || pick(activity.text ?? activity, 'ro')
      if (text) lines.push(`- ${stripHtml(text)}`)
    }
  }

  return `${lines.join('\n')}\n`
}
