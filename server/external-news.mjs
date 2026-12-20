import { servePreview, withPreview } from './news-images.mjs'

const DEFAULT_FEED_URL = 'https://altius.md/api/public-news'
const DEFAULT_BWF_URL = 'https://altius.md/data/bwf_news.json'
const DEFAULT_SANITY_PROJECT = 'ctgwxc8c'
const DEFAULT_SANITY_DATASET = 'production'
const DEFAULT_SANITY_VERSION = '2024-01-01'
const DEFAULT_TTL_MS = 10 * 60 * 1000
const FETCH_TIMEOUT_MS = 8000
const MAX_BYTES = 4 * 1024 * 1024

const VALID_SOURCES = new Set(['altius', 'bwf'])
const VALID_TYPES = new Set(['cms_post', 'club_embed', 'world_news'])

let cache = null
let inflight = null

function feedUrl() {
  const raw = process.env.ALTIUS_NEWS_API_URL || DEFAULT_FEED_URL
  try {
    const u = new URL(raw)
    const local = u.hostname === 'localhost' || u.hostname === '127.0.0.1'
    if (u.protocol !== 'https:' && !(u.protocol === 'http:' && local)) return null
    return u
  } catch {
    return null
  }
}

function ttl() {
  const v = Number(process.env.EXTERNAL_NEWS_TTL_MS)
  return Number.isFinite(v) && v >= 30000 ? v : DEFAULT_TTL_MS
}

function send(res, status, body) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(body))
}

function asString(v) {
  return typeof v === 'string' ? v.trim() : ''
}

function safeHttpUrl(v) {
  const s = asString(v)
  if (!s) return undefined
  try {
    const u = new URL(s)
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.toString() : undefined
  } catch {
    return undefined
  }
}

function safeIsoDate(v) {
  const s = asString(v)
  if (!s) return null
  const t = Date.parse(s)
  return Number.isNaN(t) ? null : new Date(t).toISOString()
}

function normalizeUrlKey(url) {
  try {
    const u = new URL(url)
    return (u.hostname + u.pathname).replace(/\/+$/, '').toLowerCase()
  } catch {
    return url.toLowerCase()
  }
}

function normalizeItem(raw) {
  if (!raw || typeof raw !== 'object') return null
  const title = asString(raw.title)
  const publishedAt = safeIsoDate(raw.publishedAt)
  if (!title || !publishedAt) return null
  const source = VALID_SOURCES.has(raw.source) ? raw.source : 'altius'
  const sourceType = VALID_TYPES.has(raw.sourceType) ? raw.sourceType : 'cms_post'
  return {
    id: asString(raw.id) || `${source}-${normalizeUrlKey(asString(raw.originalUrl) || title)}`,
    source,
    sourceType,
    title,
    excerpt: cleanExcerpt(raw.excerpt),
    image: safeHttpUrl(raw.image),
    imageAlt: asString(raw.imageAlt) || undefined,
    publishedAt,
    category: asString(raw.category) || 'news',
    author: asString(raw.author) || undefined,
    featured: raw.featured === true,
    originalUrl: safeHttpUrl(raw.originalUrl),
    slug: asString(raw.slug) || undefined,
    language: asString(raw.language) || 'ru',
  }
}

function mergeAndSort(items) {
  const seen = new Set()
  const out = []
  for (const it of items) {
    const keys = [`id:${it.id}`]
    if (it.originalUrl) keys.push(`url:${normalizeUrlKey(it.originalUrl)}`)
    if (keys.some((k) => seen.has(k))) continue
    keys.forEach((k) => seen.add(k))
    out.push(it)
  }
  out.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
  return out
}

async function readJsonLimited(res) {
  const type = res.headers.get('content-type') || ''
  if (!type.includes('json')) throw new Error('unexpected content type')
  const reader = res.body?.getReader?.()
  if (!reader) {
    const text = await res.text()
    if (text.length > MAX_BYTES) throw new Error('response too large')
    return JSON.parse(text)
  }
  const chunks = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > MAX_BYTES) {
      await reader.cancel()
      throw new Error('response too large')
    }
    chunks.push(value)
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'))
}

async function fetchJson(url, limitBytes = MAX_BYTES) {
  const res = await fetch(url, {
    headers: { accept: 'application/json', 'user-agent': 'moldova-badminton/1.0' },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    redirect: 'follow',
  })
  if (!res.ok) throw new Error(`upstream ${res.status}`)
  return readJsonLimited(res, limitBytes)
}

async function fetchAltiusApi() {
  const url = feedUrl()
  if (!url) return []
  const data = await fetchJson(url)
  const items = Array.isArray(data?.items) ? data.items.map(normalizeItem).filter(Boolean) : []
  return items
}

function sanityQueryUrl(groq) {
  const project = process.env.SANITY_PROJECT_ID || DEFAULT_SANITY_PROJECT
  const dataset = process.env.SANITY_DATASET || DEFAULT_SANITY_DATASET
  const version = process.env.SANITY_API_VERSION || DEFAULT_SANITY_VERSION
  return `https://${project}.apicdn.sanity.io/v${version}/data/query/${dataset}?query=${encodeURIComponent(groq)}`
}

function mapAltiusCategory(cat) {
  const c = String(cat || '').toLowerCase()
  if (c === 'event') return 'event'
  if (c === 'world') return 'world'
  return 'news'
}

async function fetchSanity() {
  const postQuery = String.raw`*[_type == "post" && !(_id in path("drafts.**")) && defined(slug.current)] | order(coalesce(date, _createdAt) desc) {
    _id, _updatedAt, title, "slug": slug.current, excerpt,
    "image": image.asset->url, "imageAlt": image.alt, date, featured,
    "author": author->name,
    "category": select(defined(category->slug.current) => category->slug.current, "news")
  }`
  const embedQuery = String.raw`*[_type == "clubEmbed" && !(_id in path("drafts.**"))] | order(publishedAt desc) {
    _id, _updatedAt, title, kind, publishedAt, url, description, coverAlt, coverUrl,
    "cover": cover.asset->url
  }`
  const [postsRes, embedsRes] = await Promise.all([
    fetchJson(sanityQueryUrl(postQuery)),
    fetchJson(sanityQueryUrl(embedQuery)),
  ])
  const out = []
  for (const p of postsRes?.result || []) {
    const slug = asString(p?.slug)
    const item = normalizeItem({
      id: asString(p?._id),
      source: 'altius',
      sourceType: 'cms_post',
      title: asString(p?.title),
      excerpt: cleanExcerpt(p?.excerpt),
      image: safeHttpUrl(p?.image),
      imageAlt: asString(p?.imageAlt) || undefined,
      publishedAt: p?.date,
      category: mapAltiusCategory(p?.category),
      author: asString(p?.author) || undefined,
      featured: p?.featured === true,
      originalUrl: slug ? `https://altius.md/ro/blog/${slug}` : undefined,
      slug,
      language: 'ru',
    })
    if (item) out.push(item)
  }
  for (const e of embedsRes?.result || []) {
    const url = asString(e?.url)
    const external = url && !/<\s*iframe/i.test(url) ? safeHttpUrl(url) : extractIframeUrl(url)
    const item = normalizeItem({
      id: asString(e?._id),
      source: 'altius',
      sourceType: 'club_embed',
      title: asString(e?.title),
      excerpt: cleanExcerpt(e?.description),
      image: safeHttpUrl(e?.cover) || safeHttpUrl(e?.coverUrl),
      imageAlt: asString(e?.coverAlt) || undefined,
      publishedAt: e?.publishedAt,
      category: asString(e?.kind) === 'event' ? 'event' : 'news',
      originalUrl: external,
      language: 'ru',
    })
    if (item) out.push(item)
  }
  return out
}

function extractIframeUrl(raw) {
  const m = String(raw || '').match(/<iframe[^>]*\s+src=["']([^"']+)["'][^>]*>/i)
  const src = m?.[1]
  if (!src) return undefined
  try {
    const u = new URL(src, 'https://altius.md')
    const href = u.searchParams.get('href')
    return href ? safeHttpUrl(decodeURIComponent(href)) : safeHttpUrl(u.toString())
  } catch {
    return undefined
  }
}

function bwfUrl() {
  const raw = process.env.BWF_NEWS_URL || DEFAULT_BWF_URL
  try {
    const u = new URL(raw)
    const local = u.hostname === 'localhost' || u.hostname === '127.0.0.1'
    if (u.protocol !== 'https:' && !(u.protocol === 'http:' && local)) return null
    return u
  } catch {
    return null
  }
}

async function fetchBwf() {
  const url = bwfUrl()
  if (!url) return []
  const data = await fetchJson(url)
  const items = Array.isArray(data?.items) ? data.items : []
  return items
    .map((it) =>
      normalizeItem({
        id: `bwf-${normalizeUrlKey(asString(it?.href) || asString(it?.title))}`,
        source: 'bwf',
        sourceType: 'world_news',
        title: asString(it?.title),
        excerpt: cleanExcerpt(it?.preview),
        image: safeHttpUrl(it?.img),
        publishedAt: it?.date,
        category: 'world',
        originalUrl: safeHttpUrl(it?.href),
        language: 'en',
      }),
    )
    .filter(Boolean)
}

async function fetchRemote() {
  const sources = [
    ['altius_api', fetchAltiusApi()],
    ['sanity', fetchSanity()],
    ['bwf', fetchBwf()],
  ]
  const settled = await Promise.allSettled(sources.map(([, p]) => p))
  const items = []
  const errors = []
  settled.forEach((r, i) => {
    if (r.status === 'fulfilled') items.push(...r.value)
    else errors.push(`${sources[i][0]}: ${r.reason?.message || 'failed'}`)
  })
  if (items.length === 0 && errors.length > 0) throw new Error(errors[0])
  if (errors.length > 0) lastPartialErrors = errors
  else lastPartialErrors = null
  return mergeAndSort(items)
}

let lastPartialErrors = null

function buildPayload(items, { stale = false, lastError = null, fetchedAt } = {}) {
  const counts = { altius: 0, bwf: 0 }
  for (const it of items) counts[it.source] = (counts[it.source] || 0) + 1
  return {
    ok: true,
    generatedAt: new Date().toISOString(),
    fetchedAt: fetchedAt || new Date().toISOString(),
    stale,
    lastError: lastError || undefined,
    partial: lastPartialErrors || undefined,
    counts,
    items,
  }
}

const WEEKDAY = '(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)'

/** Feed previews often start with a date and end with "TEXT BY … | PHOTO/…" credits; drop both. */
export function cleanExcerpt(value) {
  const text = asString(value)
    .replace(new RegExp(`^${WEEKDAY},\\s+[A-Za-z]+\\s+\\d{1,2},\\s+\\d{4}\\s*`), '')
    .replace(/\s*\bTEXT BY\b[\s\S]*$/i, '')
    .trim()
  return text || undefined
}

export async function getExternalNews({ force = false } = {}) {
  const now = Date.now()
  if (!force && cache && now < cache.expiresAt) return cache.payload
  if (inflight) return inflight

  inflight = (async () => {
    try {
      const items = (await fetchRemote()).map(withPreview)
      const payload = buildPayload(items)
      cache = { payload, expiresAt: Date.now() + ttl(), items }
      inflight = null
      return payload
    } catch (error) {
      inflight = null
      const message = error instanceof Error ? error.message : 'fetch failed'
      if (cache) {
        // stale-if-error: keep serving last successful data
        return buildPayload(cache.items, {
          stale: true,
          lastError: message,
          fetchedAt: cache.payload.fetchedAt,
        })
      }
      return { ok: false, stale: true, lastError: message, counts: {}, items: [] }
    }
  })()
  return inflight
}

export function featuredPreview(site) {
  const settings = site.externalNews ?? {}
  if (settings.showOnHome === false || site.news?.some(item => item.status !== 'draft')) return
  const first = cache?.items.find(item =>
    item.source === 'bwf' ? settings.enableBwf !== false : settings.enableAltius !== false)
  if (first?.preview) return first.preview + '/960.webp'
}

export async function externalNewsStatus() {
  const payload = await getExternalNews()
  return {
    configured: Boolean(feedUrl()),
    feedUrl: feedUrl()?.toString(),
    cached: Boolean(cache),
    fetchedAt: cache?.payload.fetchedAt || null,
    ttlMs: ttl(),
    stale: payload.stale === true,
    lastError: payload.lastError || null,
    counts: payload.counts || {},
  }
}

export async function handleExternalNewsRequest(req, res, { isAuthorized } = {}) {
  const url = (req.url ?? '').split('?')[0]

  if (req.method === 'GET' && url.startsWith('/api/news-image/')) {
    if (!cache) await getExternalNews()
    await servePreview(url, res)
    return true
  }

  if (req.method === 'GET' && url === '/api/external-news') {
    const payload = await getExternalNews()
    res.setHeader('Cache-Control', 'public, max-age=60')
    send(res, payload.ok ? 200 : 200, payload)
    return true
  }

  if (req.method === 'GET' && url === '/api/external-news/status') {
    if (!isAuthorized || !isAuthorized(req)) {
      send(res, 401, { ok: false, error: 'unauthorized' })
      return true
    }
    send(res, 200, { ok: true, status: await externalNewsStatus() })
    return true
  }

  if (req.method === 'POST' && url === '/api/external-news/refresh') {
    if (!isAuthorized || !isAuthorized(req)) {
      send(res, 401, { ok: false, error: 'unauthorized' })
      return true
    }
    const payload = await getExternalNews({ force: true })
    send(res, 200, { ok: true, status: await externalNewsStatus(), items: payload.items.length })
    return true
  }

  return false
}
