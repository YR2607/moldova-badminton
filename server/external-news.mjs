const DEFAULT_FEED_URL = 'https://altius.md/api/public-news'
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
    excerpt: asString(raw.excerpt) || undefined,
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

async function fetchRemote() {
  const url = feedUrl()
  if (!url) throw new Error('feed URL is not configured')
  const res = await fetch(url, {
    headers: { accept: 'application/json', 'user-agent': 'moldova-badminton/1.0' },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    redirect: 'follow',
  })
  if (!res.ok) throw new Error(`upstream ${res.status}`)
  const data = await readJsonLimited(res)
  const items = Array.isArray(data?.items) ? data.items.map(normalizeItem).filter(Boolean) : []
  return mergeAndSort(items)
}

function buildPayload(items, { stale = false, lastError = null, fetchedAt } = {}) {
  const counts = { altius: 0, bwf: 0 }
  for (const it of items) counts[it.source] = (counts[it.source] || 0) + 1
  return {
    ok: true,
    generatedAt: new Date().toISOString(),
    fetchedAt: fetchedAt || new Date().toISOString(),
    stale,
    lastError: lastError || undefined,
    counts,
    items,
  }
}

export async function getExternalNews({ force = false } = {}) {
  const now = Date.now()
  if (!force && cache && now < cache.expiresAt) return cache.payload
  if (inflight) return inflight

  inflight = (async () => {
    try {
      const items = await fetchRemote()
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
