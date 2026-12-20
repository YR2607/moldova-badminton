import fs from 'node:fs'
import http from 'node:http'
import { featuredPreview, getExternalNews } from './external-news.mjs'
import path from 'node:path'
import { safeDecode } from './http.mjs'
import { dataPaths, handleSiteRequest, initData } from './site-api.mjs'
import {
  buildLlmsTxt,
  buildRobots,
  buildSeo,
  buildSitemap,
  isLocale,
  readSite,
  renderShell,
} from './seo.mjs'

const MIME = {
  '.css': 'text/css; charset=utf-8',
  '.gif': 'image/gif',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
}

function loadEnvFile() {
  const file = path.resolve(process.cwd(), '.env')
  if (!fs.existsSync(file)) return
  for (const raw of fs.readFileSync(file, 'utf8').split('\n')) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const eq = line.indexOf('=')
    if (eq <= 0) continue
    const key = line.slice(0, eq).trim()
    let value = line.slice(eq + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    if (process.env[key] === undefined) process.env[key] = value
  }
}

// Only Vite's hashed bundles never change under the same name.
function cacheControl(file) {
  const relative = path.relative(path.resolve(process.cwd(), 'dist'), file).split(path.sep)
  if (relative[0] === 'assets') return 'public, max-age=31536000, immutable'
  if (relative[0] === 'fonts' || /\.(webp|svg|jpg|png)$/.test(file)) return 'public, max-age=2592000'
  return path.extname(file) === '.html' ? 'no-store' : 'public, max-age=3600'
}

function sendFile(res, file, fallbackHtml = false) {
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
    if (fallbackHtml) {
      const index = path.join(path.resolve(process.cwd(), 'dist'), 'index.html')
      if (fs.existsSync(index)) {
        res.statusCode = 200
        res.setHeader('Content-Type', 'text/html; charset=utf-8')
        res.setHeader('Cache-Control', 'no-store')
        fs.createReadStream(index).pipe(res)
        return
      }
    }
    res.statusCode = 404
    res.end('Not found')
    return
  }
  const ext = path.extname(file).toLowerCase()
  res.statusCode = 200
  res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream')
  res.setHeader('Cache-Control', cacheControl(file))
  fs.createReadStream(file).pipe(res)
}

loadEnvFile()
initData()

const dist = path.resolve(process.cwd(), 'dist')
const port = Number(process.env.PORT || 3000)
const { root } = dataPaths()

if (!fs.existsSync(path.join(dist, 'index.html'))) {
  console.error('Missing dist/. Run npm run build first.')
  process.exit(1)
}

const server = http.createServer(async (req, res) => {
  try {
    if (await handleSiteRequest(req, res)) return
    const rawUrl = req.url ?? '/'
    const query = rawUrl.includes('?') ? rawUrl.slice(rawUrl.indexOf('?')) : ''
    const url = safeDecode(rawUrl.split('?')[0] || '/')
    if (url === null) {
      res.statusCode = 400
      res.end('Bad request')
      return
    }
    const langParam = new URLSearchParams(query).get('lang')
    const lang = isLocale(langParam) ? langParam : 'ro'
    const { siteFile } = dataPaths()

    // Dynamic SEO routes — always fresh, built from site.json
    if (url === '/sitemap.xml' && req.method === 'GET') {
      res.statusCode = 200
      res.setHeader('Content-Type', 'application/xml; charset=utf-8')
      res.setHeader('Cache-Control', 'public, max-age=3600')
      res.end(buildSitemap(readSite(siteFile), fs.statSync(siteFile).mtime.toISOString()))
      return
    }
    if (url === '/robots.txt' && req.method === 'GET') {
      res.statusCode = 200
      res.setHeader('Content-Type', 'text/plain; charset=utf-8')
      res.setHeader('Cache-Control', 'public, max-age=86400')
      res.end(buildRobots())
      return
    }
    if ((url === '/llms.txt' || url === '/llms-full.txt') && req.method === 'GET') {
      res.statusCode = 200
      res.setHeader('Content-Type', 'text/plain; charset=utf-8')
      res.setHeader('Cache-Control', 'public, max-age=3600')
      res.end(buildLlmsTxt(readSite(siteFile), url === '/llms-full.txt'))
      return
    }

    const relative = path.normalize(url).replace(/^[/\\]+/, '').replace(/^(\.\.[/\\])+/, '')
    const file = path.resolve(dist, relative)
    if (!file.startsWith(dist + path.sep) && file !== dist) {
      res.statusCode = 400
      res.end()
      return
    }
    if (relative && fs.existsSync(file) && fs.statSync(file).isFile()) {
      sendFile(res, file)
      return
    }
    // SPA route — serve index.html with injected per-route SEO shell
    const index = path.join(dist, 'index.html')
    if (fs.existsSync(index)) {
      const site = readSite(siteFile)
      const seo = buildSeo(url, lang, site)
      let shell = renderShell(fs.readFileSync(index, 'utf8'), seo, site)
      if (url === '/' && site.externalNews?.showOnHome !== false) {
        void getExternalNews()
        const preview = featuredPreview(site)
        if (preview) {
          shell = shell.replace('</head>', `<link rel="preload" as="image" media="(max-width: 859px)" href="${preview}" fetchpriority="high" /></head>`)
        }
      }
      res.statusCode = seo.route.type === 'notfound' || seo.notfound ? 404 : 200
      res.setHeader('Content-Type', 'text/html; charset=utf-8')
      res.setHeader('Cache-Control', 'no-store')
      res.end(shell)
      return
    }
    sendFile(res, index, true)
  } catch (error) {
    res.statusCode = 500
    res.setHeader('Content-Type', 'text/plain; charset=utf-8')
    console.error(error)
    res.end('Server error')
  }
})

server.listen(port, '0.0.0.0', () => {
  console.log(`MBF site on http://0.0.0.0:${port}`)
  console.log(`Data directory: ${root}`)
})
