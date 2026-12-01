import { randomUUID } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { handleExternalNewsRequest } from './external-news.mjs'
import { auditSite } from './seo-audit.mjs'
import { readSite } from './seo.mjs'

const MAX_UPLOAD = 15 * 1024 * 1024
const ALLOWED_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'application/pdf': 'pdf',
}

let resolvedRoot = ''

function canUseDir(dir) {
  try {
    fs.mkdirSync(dir, { recursive: true })
    fs.accessSync(dir, fs.constants.W_OK)
    return true
  } catch {
    return false
  }
}

function resolveDataRoot() {
  if (resolvedRoot) return resolvedRoot
  const preferred = path.resolve(process.env.DATA_DIR || path.join(process.cwd(), 'data'))
  const fallback = path.resolve(process.cwd(), 'data')
  if (canUseDir(preferred)) {
    resolvedRoot = preferred
  } else if (canUseDir(fallback)) {
    console.warn(`DATA_DIR ${preferred} is not writable, using ${fallback}`)
    resolvedRoot = fallback
  } else {
    throw new Error(`No writable data directory (tried ${preferred} and ${fallback})`)
  }
  return resolvedRoot
}

export function dataPaths() {
  const root = resolveDataRoot()
  const seedFile = path.resolve(process.env.SEED_FILE || path.join(process.cwd(), 'data/site.seed.json'))
  return {
    root,
    seedFile,
    siteFile: path.join(root, 'site.json'),
    backupDir: path.join(root, 'backups'),
    uploadDir: path.join(root, 'uploads'),
  }
}

export function ensureData() {
  const { seedFile, siteFile, uploadDir } = dataPaths()
  fs.mkdirSync(uploadDir, { recursive: true })
  if (!fs.existsSync(siteFile)) {
    if (fs.existsSync(seedFile) && path.resolve(seedFile) !== path.resolve(siteFile)) {
      fs.copyFileSync(seedFile, siteFile)
    } else {
      fs.writeFileSync(siteFile, '{}\n')
    }
    return
  }
  mergeSeedDefaults(seedFile, siteFile)
}

// Keys bootstrapped from the seed when the live data has no value yet.
// Lets seed-shipped content reach production without admin credentials.
const SEED_MERGE_KEYS = ['externalEvents']
// Object keys bootstrapped from the seed when the live data has no value yet.
const SEED_MERGE_OBJECT_KEYS = ['teamRoster']

function mergeSeedDefaults(seedFile, siteFile) {
  try {
    if (!fs.existsSync(seedFile) || path.resolve(seedFile) === path.resolve(siteFile)) return
    const seed = JSON.parse(fs.readFileSync(seedFile, 'utf8'))
    const live = JSON.parse(fs.readFileSync(siteFile, 'utf8'))
    let changed = false
    for (const key of SEED_MERGE_KEYS) {
      const liveValue = live[key]
      const seedValue = seed[key]
      if (!Array.isArray(seedValue) || seedValue.length === 0) continue
      if (!Array.isArray(liveValue) || liveValue.length === 0) {
        live[key] = seedValue
        changed = true
        continue
      }
      const known = new Set(liveValue.map((row) => row && row.id))
      const knownKeys = new Set(
        liveValue.map((row) => row && `${row.source}|${row.name}|${row.dateStart}`),
      )
      const missing = seedValue.filter(
        (row) =>
          row &&
          row.id &&
          !known.has(row.id) &&
          !knownKeys.has(`${row.source}|${row.name}|${row.dateStart}`),
      )
      if (missing.length > 0) {
        live[key] = [...liveValue, ...missing]
        changed = true
      }
    }
    for (const key of SEED_MERGE_OBJECT_KEYS) {
      if (!live[key] && seed[key] && typeof seed[key] === 'object') {
        live[key] = seed[key]
        changed = true
      }
    }
    // Sync document tags (e.g. team-roster) from seed onto matching live documents.
    if (Array.isArray(seed.documents) && Array.isArray(live.documents)) {
      const seedTags = new Map(
        seed.documents.filter((d) => d && d.id && d.tag).map((d) => [d.id, d.tag]),
      )
      for (const doc of live.documents) {
        if (doc && doc.id && seedTags.has(doc.id) && doc.tag !== seedTags.get(doc.id)) {
          doc.tag = seedTags.get(doc.id)
          changed = true
        }
      }
    }
    if (changed) fs.writeFileSync(siteFile, `${JSON.stringify(live, null, 2)}\n`)
  } catch {
    // seed merge must never block startup
  }
}

function credentials() {
  return {
    user: process.env.ADMIN_USER ?? '',
    password: process.env.ADMIN_PASSWORD ?? '',
  }
}

function same(left, right) {
  return Boolean(left) && left === right
}

function send(res, status, body) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(body))
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    req.on('data', (chunk) => chunks.push(chunk))
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

function isAuthorized(req) {
  const expected = credentials()
  if (!expected.user || !expected.password) return false
  const user = req.headers['x-admin-user']
  const password = req.headers['x-admin-password']
  return same(String(user ?? ''), expected.user) && same(String(password ?? ''), expected.password)
}

const BACKUP_KEEP = 10

function backupSiteFile(siteFile, backupDir) {
  if (!fs.existsSync(siteFile)) return
  try {
    fs.mkdirSync(backupDir, { recursive: true })
    const stamp = new Date().toISOString().replace(/[:.]/g, '-')
    fs.copyFileSync(siteFile, path.join(backupDir, `site-${stamp}.json`))
    const old = fs
      .readdirSync(backupDir)
      .filter((name) => name.startsWith('site-') && name.endsWith('.json'))
      .sort()
      .slice(0, -BACKUP_KEEP)
    for (const name of old) fs.unlinkSync(path.join(backupDir, name))
  } catch {
    // backup must never block a save
  }
}

function writeSiteFile(siteFile, backupDir, body) {
  const parsed = JSON.parse(body)
  const payload = `${JSON.stringify(parsed, null, 2)}\n`
  backupSiteFile(siteFile, backupDir)
  const tmp = `${siteFile}.${process.pid}.tmp`
  fs.writeFileSync(tmp, payload)
  fs.renameSync(tmp, siteFile)
}

function pathname(req) {
  return (req.url ?? '').split('?')[0]
}

const UPLOAD_TYPES = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.pdf': 'application/pdf',
}

function sendLocalFile(req, res, file, { downloadName, download = false } = {}) {
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
    return false
  }
  const ext = path.extname(file).toLowerCase()
  res.statusCode = 200
  res.setHeader('Content-Type', UPLOAD_TYPES[ext] || 'application/octet-stream')
  res.setHeader('Cache-Control', download ? 'no-store' : 'public, max-age=31536000, immutable')
  if (download) {
    const name = downloadName || path.basename(file)
    res.setHeader('Content-Disposition', `attachment; filename="${name.replace(/"/g, '')}"`)
  } else if (ext === '.pdf') {
    res.setHeader('Content-Disposition', 'inline')
  }
  if (req.method === 'HEAD') {
    res.end()
    return true
  }
  fs.createReadStream(file).pipe(res)
  return true
}

function serveUpload(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return false
  const url = pathname(req)
  if (!url.startsWith('/uploads/')) return false
  const name = path.basename(url)
  if (!name || name !== url.slice('/uploads/'.length)) {
    res.statusCode = 400
    res.end()
    return true
  }
  const file = path.join(dataPaths().uploadDir, name)
  const download = String(req.url ?? '').includes('download=1')
  if (!sendLocalFile(req, res, file, { download, downloadName: name })) {
    return false
  }
  return true
}

function serveDocumentFile(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return false
  const url = pathname(req)
  const match = url.match(/^\/files\/documents\/([^/]+)$/)
  if (!match) return false

  ensureData()
  const { siteFile, uploadDir } = dataPaths()
  const site = readSite(siteFile)
  const id = decodeURIComponent(match[1])
  const doc = (site.documents ?? []).find((item) => item.id === id)
  if (!doc?.href) {
    res.statusCode = 404
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.end(JSON.stringify({ ok: false, error: 'document not found' }))
    return true
  }

  const href = String(doc.href)
  const download = String(req.url ?? '').includes('download=1')
  const title = doc.title?.en || doc.title?.ro || doc.title?.ru || id
  const asciiName = `${String(title)
    .normalize('NFKD')
    .replace(/[^\w.\- ]+/g, '')
    .trim()
    .slice(0, 80)
    .replace(/\s+/g, '-') || 'document'}.pdf`

  if (href.startsWith('/uploads/')) {
    const name = path.basename(href)
    if (!name || name !== href.slice('/uploads/'.length)) {
      res.statusCode = 400
      res.end()
      return true
    }
    const file = path.join(uploadDir, name)
    if (!sendLocalFile(req, res, file, { download, downloadName: asciiName })) {
      res.statusCode = 404
      res.end('File missing')
    }
    return true
  }

  if (/^https?:\/\//i.test(href)) {
    res.statusCode = 302
    res.setHeader('Location', href)
    res.end()
    return true
  }

  res.statusCode = 400
  res.end('Unsupported document href')
  return true
}

async function handleApi(req, res) {
  const url = pathname(req)
  if (!url.startsWith('/api/')) return false

  ensureData()
  const { siteFile, backupDir, uploadDir } = dataPaths()

  if (await handleExternalNewsRequest(req, res, { isAuthorized })) return true

  if (req.method === 'GET' && url === '/api/site') {
    const data = fs.readFileSync(siteFile, 'utf8')
    res.statusCode = 200
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('Cache-Control', 'no-store')
    res.end(data)
    return true
  }

  if (req.method === 'POST' && url === '/api/login') {
    const body = JSON.parse((await readBody(req)) || '{}')
    const expected = credentials()
    if (!expected.user || !expected.password) {
      send(res, 500, { ok: false, error: 'admin credentials are not set' })
      return true
    }
    if (!same(body.user ?? '', expected.user) || !same(body.password ?? '', expected.password)) {
      send(res, 401, { ok: false, error: 'wrong credentials' })
      return true
    }
    send(res, 200, { ok: true })
    return true
  }

  if (req.method === 'PUT' && url === '/api/site') {
    if (!isAuthorized(req)) {
      send(res, 401, { ok: false, error: 'unauthorized' })
      return true
    }
    writeSiteFile(siteFile, backupDir, await readBody(req))
    send(res, 200, { ok: true })
    return true
  }

  if (req.method === 'GET' && url === '/api/seo-report') {
    if (!isAuthorized(req)) {
      send(res, 401, { ok: false, error: 'unauthorized' })
      return true
    }
    send(res, 200, auditSite(readSite(siteFile)))
    return true
  }

  if (req.method === 'POST' && url === '/api/upload') {
    if (!isAuthorized(req)) {
      send(res, 401, { ok: false, error: 'unauthorized' })
      return true
    }
    const payload = JSON.parse((await readBody(req)) || '{}')
    const ext = payload.type ? ALLOWED_TYPES[payload.type] : undefined
    if (!ext || !payload.data) {
      send(res, 400, { ok: false, error: 'unsupported file' })
      return true
    }

    let base64 = payload.data
    // Chunked upload: reverse proxy caps request bodies at ~1 MB, so large
    // files arrive in slices and are reassembled here.
    if (payload.chunkId) {
      const chunkId = String(payload.chunkId)
      if (!/^[\w-]{8,64}$/.test(chunkId)) {
        send(res, 400, { ok: false, error: 'bad chunk id' })
        return true
      }
      const total = Number(payload.total) | 0
      const index = Number(payload.index) | 0
      if (total < 1 || total > 200 || index < 0 || index >= total) {
        send(res, 400, { ok: false, error: 'bad chunk range' })
        return true
      }
      const dir = path.join(uploadDir, '.chunks', chunkId)
      fs.mkdirSync(dir, { recursive: true })
      fs.writeFileSync(path.join(dir, String(index)), String(payload.data), 'utf8')
      const parts = fs.readdirSync(dir).filter((name) => /^\d+$/.test(name))
      if (parts.length < total) {
        send(res, 200, { ok: true, received: parts.length, total })
        return true
      }
      const slices = []
      for (let i = 0; i < total; i += 1) {
        slices.push(fs.readFileSync(path.join(dir, String(i)), 'utf8'))
      }
      fs.rmSync(dir, { recursive: true, force: true })
      base64 = slices.join('')
    }

    const buffer = Buffer.from(base64, 'base64')
    if (buffer.length > MAX_UPLOAD) {
      send(res, 400, { ok: false, error: 'file too large' })
      return true
    }
    fs.mkdirSync(uploadDir, { recursive: true })
    const filename = `${Date.now()}-${randomUUID().slice(0, 8)}.${ext}`
    fs.writeFileSync(path.join(uploadDir, filename), buffer)
    send(res, 200, { ok: true, url: `/uploads/${filename}` })
    return true
  }

  send(res, 404, { ok: false, error: 'not found' })
  return true
}

export async function handleSiteRequest(req, res) {
  ensureData()
  const url = pathname(req)
  if (url === '/health' && req.method === 'GET') {
    send(res, 200, { ok: true })
    return true
  }
  if (url.startsWith('/api/')) {
    try {
      return await handleApi(req, res)
    } catch (error) {
      send(res, 500, { ok: false, error: error instanceof Error ? error.message : 'error' })
      return true
    }
  }
  try {
    if (serveDocumentFile(req, res)) return true
    return serveUpload(req, res)
  } catch {
    res.statusCode = 500
    res.end()
    return true
  }
}
