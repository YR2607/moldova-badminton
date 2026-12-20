import { createHash, randomUUID } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import {
  checkCredentials,
  clearedCookie,
  credentials,
  isAuthorized,
  recordLogin,
  retryAfter,
  sessionCookie,
} from './auth.mjs'
import { handleExternalNewsRequest } from './external-news.mjs'
import { writeFileAtomic } from './files.mjs'
import { HttpError, readJson, safeDecode, send } from './http.mjs'
import { mergeSeed } from './seed.mjs'
import { auditSite } from './seo-audit.mjs'
import { readSite } from './seo.mjs'

const MAX_UPLOAD = 15 * 1024 * 1024
const MAX_UPLOAD_BODY = Math.ceil((MAX_UPLOAD * 4) / 3) + 1024 * 1024
const MAX_SITE_BODY = 10 * 1024 * 1024
const MAX_LOGIN_BODY = 4 * 1024
const CHUNK_TTL_MS = 60 * 60 * 1000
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
  if (fs.existsSync(siteFile)) return
  if (fs.existsSync(seedFile) && path.resolve(seedFile) !== path.resolve(siteFile)) {
    fs.copyFileSync(seedFile, siteFile)
  } else {
    fs.writeFileSync(siteFile, '{}\n')
  }
}

/** Run once at server start: creates the data files and ships new seed content. */
export function initData() {
  ensureData()
  try {
    mergeSeed(dataPaths())
  } catch (error) {
    // seed merge must never block startup
    console.warn('seed merge failed:', error)
  }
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

function revisionOf(content) {
  return createHash('sha1').update(content).digest('hex')
}

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value)

// A save replaces the whole file, so refuse anything that is not a full site.
function assertSite(site) {
  const ok =
    isObject(site) &&
    isObject(site.contact) &&
    ['news', 'documents', 'clubs', 'tournaments'].every((key) => Array.isArray(site[key]))
  if (!ok) throw new HttpError(400, 'not a site payload')
}

async function saveSite(req, res, { siteFile, backupDir }) {
  const expected = req.headers['if-match']
  const site = await readJson(req, MAX_SITE_BODY)
  assertSite(site)
  if (!expected) throw new HttpError(428, 'revision required')
  // No await between this check and the rename, so two saves cannot interleave.
  if (expected !== revisionOf(fs.readFileSync(siteFile, 'utf8'))) {
    throw new HttpError(409, 'site changed since it was loaded')
  }
  const payload = `${JSON.stringify(site, null, 2)}\n`
  backupSiteFile(siteFile, backupDir)
  writeFileAtomic(siteFile, payload)
  send(res, 200, { ok: true, revision: revisionOf(payload) })
}

function sendSite(res, siteFile, admin) {
  const content = fs.readFileSync(siteFile, 'utf8')
  let body = content
  if (!admin) {
    const site = JSON.parse(content)
    if (Array.isArray(site.news)) site.news = site.news.filter((item) => item?.status !== 'draft')
    body = JSON.stringify(site)
  }
  res.statusCode = 200
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Site-Scope', admin ? 'admin' : 'public')
  if (admin) res.setHeader('X-Site-Revision', revisionOf(content))
  res.end(body)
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
  const id = safeDecode(match[1])
  if (id === null) throw new HttpError(400, 'bad url')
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

function removeStaleChunks(chunkRoot) {
  if (!fs.existsSync(chunkRoot)) return
  for (const name of fs.readdirSync(chunkRoot)) {
    const dir = path.join(chunkRoot, name)
    if (Date.now() - fs.statSync(dir).mtimeMs > CHUNK_TTL_MS) fs.rmSync(dir, { recursive: true, force: true })
  }
}

async function handleApi(req, res) {
  const url = pathname(req)
  if (!url.startsWith('/api/')) return false

  ensureData()
  const paths = dataPaths()
  const { root, siteFile, uploadDir } = paths
  const authorized = () => isAuthorized(req, root)

  if (await handleExternalNewsRequest(req, res, { isAuthorized: authorized })) return true

  if (req.method === 'GET' && url === '/api/site') {
    sendSite(res, siteFile, authorized())
    return true
  }

  if (req.method === 'POST' && url === '/api/login') {
    const { user, password } = credentials()
    if (!user || !password) {
      send(res, 500, { ok: false, error: 'admin credentials are not set' })
      return true
    }
    const body = await readJson(req, MAX_LOGIN_BODY)
    const wait = retryAfter(req)
    if (wait) {
      res.setHeader('Retry-After', String(wait))
      send(res, 429, { ok: false, error: 'too many attempts' })
      return true
    }
    const ok = checkCredentials(body?.user, body?.password)
    recordLogin(req, ok)
    if (!ok) {
      send(res, 401, { ok: false, error: 'wrong credentials' })
      return true
    }
    res.setHeader('Set-Cookie', sessionCookie(req, root))
    send(res, 200, { ok: true })
    return true
  }

  if (req.method === 'POST' && url === '/api/logout') {
    res.setHeader('Set-Cookie', clearedCookie(req))
    send(res, 200, { ok: true })
    return true
  }

  if (req.method === 'PUT' && url === '/api/site') {
    if (!authorized()) {
      send(res, 401, { ok: false, error: 'unauthorized' })
      return true
    }
    await saveSite(req, res, paths)
    return true
  }

  if (req.method === 'GET' && url === '/api/seo-report') {
    if (!authorized()) {
      send(res, 401, { ok: false, error: 'unauthorized' })
      return true
    }
    send(res, 200, auditSite(readSite(siteFile)))
    return true
  }

  if (req.method === 'POST' && url === '/api/upload') {
    if (!authorized()) {
      send(res, 401, { ok: false, error: 'unauthorized' })
      return true
    }
    const payload = await readJson(req, MAX_UPLOAD_BODY)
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
      const chunkRoot = path.join(uploadDir, '.chunks')
      if (index === 0) removeStaleChunks(chunkRoot)
      const dir = path.join(chunkRoot, chunkId)
      fs.mkdirSync(dir, { recursive: true })
      fs.writeFileSync(path.join(dir, String(index)), String(payload.data), 'utf8')
      const parts = fs.readdirSync(dir).filter((name) => /^\d+$/.test(name))
      if (parts.length < total) {
        send(res, 200, { ok: true, received: parts.length, total })
        return true
      }
      const size = parts.reduce((sum, name) => sum + fs.statSync(path.join(dir, name)).size, 0)
      if (size > MAX_UPLOAD_BODY) {
        fs.rmSync(dir, { recursive: true, force: true })
        send(res, 400, { ok: false, error: 'file too large' })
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

function fail(res, error) {
  if (error instanceof HttpError) {
    send(res, error.status, { ok: false, error: error.message })
    return
  }
  console.error(error)
  send(res, 500, { ok: false, error: 'server error' })
}

export async function handleSiteRequest(req, res) {
  const url = pathname(req)
  if (url === '/health' && req.method === 'GET') {
    send(res, 200, { ok: true })
    return true
  }
  try {
    if (url.startsWith('/api/')) return await handleApi(req, res)
    if (serveDocumentFile(req, res)) return true
    return serveUpload(req, res)
  } catch (error) {
    fail(res, error)
    return true
  }
}
