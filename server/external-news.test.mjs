import { test } from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'

process.env.ALTIUS_NEWS_API_URL = 'http://127.0.0.1:0/feed'
process.env.BWF_NEWS_URL = 'http://127.0.0.1:0/bwf'
process.env.SANITY_PROJECT_ID = 'definitely-not-real-project-id'
process.env.EXTERNAL_NEWS_TTL_MS = '30000'

function startFeed(handler) {
  return new Promise((resolve) => {
    const srv = http.createServer(handler).listen(0, '127.0.0.1', () => {
      resolve({ srv, url: `http://127.0.0.1:${srv.address().port}/feed` })
    })
  })
}

test('normalizes, dedupes, sorts; drops invalid items', async () => {
  const { srv, url } = await startFeed((req, res) => {
    res.setHeader('Content-Type', 'application/json')
    res.end(
      JSON.stringify({
        items: [
          { id: 'b', source: 'bwf', sourceType: 'world_news', title: 'B', publishedAt: '2026-11-02T00:00:00Z', originalUrl: 'https://bwf.com/b', category: 'world' },
          { id: 'a', source: 'altius', sourceType: 'cms_post', title: 'A', publishedAt: '2026-11-01T00:00:00Z', originalUrl: 'https://altius.md/a' },
          { id: 'a', source: 'altius', title: 'dup', publishedAt: '2026-10-01T00:00:00Z' },
          { title: 'no date' },
          { id: 'x', source: 'altius', title: 'bad url', publishedAt: '2026-11-01T00:00:00Z', originalUrl: 'javascript:x' },
          { id: 'c', source: 'altius', title: 'dup url', publishedAt: '2026-10-30T00:00:00Z', originalUrl: 'https://ALTIUS.md/a/' },
        ],
      }),
    )
  })
  process.env.ALTIUS_NEWS_API_URL = url
  const fresh = await import(`./external-news.mjs?${Date.now()}`)
  const payload = await fresh.getExternalNews()
  assert.equal(payload.items.length, 3)
  assert.equal(payload.items[0].id, 'b')
  assert.equal(payload.items[1].id, 'a')
  assert.equal(payload.items[2].id, 'x')
  assert.equal(payload.items[2].originalUrl, undefined)
  assert.ok(payload.partial, 'partial errors expected for broken side sources')
  srv.closeAllConnections?.()
  srv.close()
})

test('stale-if-error keeps last successful data', async () => {
  let fail = false
  const { srv, url } = await startFeed((req, res) => {
    if (fail) {
      res.statusCode = 500
      res.end()
      return
    }
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify({ items: [{ id: 'a', source: 'altius', title: 'A', publishedAt: '2026-11-01T00:00:00Z' }] }))
  })
  process.env.ALTIUS_NEWS_API_URL = url
  const fresh = await import(`./external-news.mjs?${Date.now()}`)
  const ok = await fresh.getExternalNews()
  assert.equal(ok.items.length, 1)
  assert.equal(ok.stale, false)
  fail = true
  const forced = await fresh.getExternalNews({ force: true })
  assert.equal(forced.items.length, 1)
  assert.equal(forced.stale, true)
  assert.ok(forced.lastError)
  srv.closeAllConnections?.()
  srv.close()
})

test('all-sources failure returns safe empty payload', async () => {
  process.env.ALTIUS_NEWS_API_URL = 'http://127.0.0.1:1/down'
  process.env.BWF_NEWS_URL = 'http://127.0.0.1:1/down'
  const fresh = await import(`./external-news.mjs?${Date.now()}`)
  const payload = await fresh.getExternalNews()
  assert.equal(payload.ok, false)
  assert.equal(payload.stale, true)
  assert.deepEqual(payload.items, [])
})

test('non-https remote URL is rejected', async () => {
  process.env.ALTIUS_NEWS_API_URL = 'http://169.254.169.254/feed'
  process.env.BWF_NEWS_URL = 'http://169.254.169.254/bwf'
  const fresh = await import(`./external-news.mjs?${Date.now()}`)
  const status = await fresh.externalNewsStatus()
  // sanity api url is also broken by bogus project id -> nothing configured to fetch
  const payload = await fresh.getExternalNews()
  assert.equal(payload.ok, false)
})

test('cleanExcerpt strips leading date and TEXT BY credits', async () => {
  const { cleanExcerpt } = await import('./external-news.mjs')
  assert.equal(
    cleanExcerpt('Saturday, December 19, 2026 TEXT BY DEV SUKUMAR | BADMINTONPHOTO/LIANG JING'),
    undefined,
  )
  assert.equal(
    cleanExcerpt('Saturday, December 19, 2026 Antonsen won the match. TEXT BY DEV SUKUMAR | PHOTO/X'),
    'Antonsen won the match.',
  )
  assert.equal(cleanExcerpt('Plain preview'), 'Plain preview')
})
