import { createHash } from 'node:crypto'
import sharp from 'sharp'

sharp.cache(false)
const sources = new Map()
const previews = new Map()
const pending = new Map()
let queue = Promise.resolve()

// Only URLs from the trusted feed can be requested. Keep previous feed entries
// around for clients that still have an older response in their HTTP cache.
export function withPreview(item) {
  if (!item.image || !URL.canParse(item.image)) return item
  const url = new URL(item.image)
  if (url.protocol !== 'https:' || url.port || url.username || url.password ||
    !['cdn.sanity.io', 'bwfworldtour.bwfbadminton.com', 'bwfworldtourfinals.bwfbadminton.com',
      'bwfbadminton.com', 'corporate.bwfbadminton.com'].includes(url.hostname)) return item
  const id = createHash('sha256').update(url.href).digest('hex')
  sources.delete(id)
  sources.set(id, url.href)
  if (sources.size > 256) sources.delete(sources.keys().next().value)
  return { ...item, preview: '/api/news-image/' + id }
}

async function resize(url, width) {
  const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(8000) })
  if (!response.ok || !/^image\/(jpeg|png|webp)\b/i.test(response.headers.get('content-type') || '')) {
    await response.body?.cancel()
    throw new Error('Unsupported image')
  }
  let size = 0
  const chunks = []
  for await (const chunk of response.body) {
    size += chunk.length
    if (size > 10 * 1024 * 1024) throw new Error('Image too large')
    chunks.push(chunk)
  }
  return sharp(Buffer.concat(chunks), { limitInputPixels: 32000000 })
    .rotate().resize(width, Math.round(width * 9 / 16), { withoutEnlargement: true })
    .webp({ quality: 78 }).toBuffer()
}

export async function servePreview(path, res) {
  const match = /^\/api\/news-image\/([a-f0-9]{64})\/(192|640|960)\.webp$/.exec(path)
  const url = match && sources.get(match[1])
  if (!url) {
    res.writeHead(404).end()
    return
  }
  if (!previews.has(path) && !pending.has(path)) {
    // Serialize conversions on the 1 GB droplet and coalesce concurrent requests.
    const job = queue.then(() => resize(url, Number(match[2]))).then(data => {
      previews.set(path, data)
      if (previews.size > 64) previews.delete(previews.keys().next().value)
    }).finally(() => pending.delete(path))
    pending.set(path, job)
    queue = job.catch(() => {})
  }
  try {
    await pending.get(path)
    res.writeHead(200, { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=2592000' })
    res.end(previews.get(path))
  } catch {
    res.writeHead(302, { Location: url, 'Cache-Control': 'no-store' }).end()
  }
}
