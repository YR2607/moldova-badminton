// Black-box tests: boots the real production server in a throwaway directory.
import { after, test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const SERVER = fileURLToPath(new URL('./index.mjs', import.meta.url))
const running = new Set()
after(() => running.forEach((child) => child.kill()))

const SEED = {
  news: [],
  documents: [{ id: 'roster', href: '/uploads/r.pdf', tag: 'team-roster', title: { ro: 'R', ru: 'R' } }],
  clubs: [],
  tournaments: [],
  contact: {},
  externalEvents: [
    { id: 'e1', source: 'bec', name: 'One', dateStart: '2027-01-01' },
    { id: 'e2', source: 'bec', name: 'Two', dateStart: '2027-02-01' },
  ],
}

function makeDir(seed = SEED) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mbf-test-'))
  fs.mkdirSync(path.join(dir, 'data'))
  fs.mkdirSync(path.join(dir, 'dist', 'assets'), { recursive: true })
  fs.writeFileSync(
    path.join(dir, 'dist', 'index.html'),
    '<html lang="ro"><head><title>x</title><meta name="description" content=""></head><body><div id="root"></div></body></html>',
  )
  fs.writeFileSync(path.join(dir, 'dist', 'assets', 'a-123.js'), '')
  fs.writeFileSync(path.join(dir, 'dist', 'pdf-worker.min.js'), '')
  fs.writeFileSync(path.join(dir, 'data', 'site.seed.json'), JSON.stringify(seed))
  return dir
}

let nextPort = 4100 + (process.pid % 500)

async function start(dir = makeDir()) {
  const port = nextPort++
  const base = `http://127.0.0.1:${port}`
  const child = spawn(process.execPath, [SERVER], {
    cwd: dir,
    env: { PATH: process.env.PATH, PORT: String(port), ADMIN_USER: 'u', ADMIN_PASSWORD: 'secret-pass' },
    stdio: 'ignore',
  })
  running.add(child)
  for (let i = 0; i < 100; i += 1) {
    try {
      if ((await fetch(`${base}/health`)).ok) break
    } catch {
      await new Promise((r) => setTimeout(r, 50))
    }
  }
  return {
    dir,
    base,
    stop: () =>
      new Promise((resolve) => {
        child.once('exit', resolve)
        child.kill()
        running.delete(child)
      }),
  }
}

function login(server, password = 'secret-pass', headers = {}) {
  return fetch(`${server.base}/api/login`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ user: 'u', password }),
  })
}

async function admin(server) {
  const res = await login(server)
  assert.equal(res.status, 200)
  const cookie = res.headers.get('set-cookie').split(';')[0]
  const load = async () => {
    const r = await fetch(`${server.base}/api/site`, { headers: { cookie } })
    return { site: await r.json(), revision: r.headers.get('x-site-revision'), scope: r.headers.get('x-site-scope') }
  }
  const put = (site, revision) =>
    fetch(`${server.base}/api/site`, {
      method: 'PUT',
      headers: { cookie, ...(revision ? { 'if-match': revision } : {}) },
      body: typeof site === 'string' ? site : JSON.stringify(site),
    })
  return { cookie, load, put, loginResponse: res }
}

const draft = { id: 'd', slug: 'd', status: 'draft', date: '2026-12-01', title: 'DRAFT', excerpt: '', body: '' }

test('login sets an HttpOnly session cookie; no password headers needed', async () => {
  const server = await start()
  const session = await admin(server)
  const header = session.loginResponse.headers.get('set-cookie')
  assert.match(header, /HttpOnly/)
  assert.match(header, /SameSite=Strict/)
  assert.ok(!header.includes('secret-pass'))
  assert.equal((await session.load()).scope, 'admin')
  const forged = await fetch(`${server.base}/api/seo-report`, { headers: { cookie: 'mbf_session=9999999999999.abc' } })
  assert.equal(forged.status, 401)
  const out = await fetch(`${server.base}/api/logout`, { method: 'POST' })
  assert.match(out.headers.get('set-cookie'), /Max-Age=0/)
  await server.stop()
})

test('drafts are visible to the admin only', async () => {
  const server = await start()
  const session = await admin(server)
  const { site, revision } = await session.load()
  assert.equal((await session.put({ ...site, news: [draft] }, revision)).status, 200)
  const anonymous = await fetch(`${server.base}/api/site`)
  assert.equal(anonymous.headers.get('x-site-scope'), 'public')
  assert.deepEqual((await anonymous.json()).news, [])
  assert.equal((await session.load()).site.news.length, 1)
  await server.stop()
})

test('save rejects malformed payloads and stale revisions', async () => {
  const server = await start()
  const session = await admin(server)
  const { site, revision } = await session.load()
  for (const bad of ['[]', '{}', 'null', 'not json', JSON.stringify({ ...site, news: {} })]) {
    assert.equal((await session.put(bad, revision)).status, 400, bad.slice(0, 40))
  }
  assert.equal((await session.put(site)).status, 428)
  const first = await session.put({ ...site, clubs: [{ id: 'c', name: 'A' }] }, revision)
  assert.equal(first.status, 200)
  assert.equal((await session.put(site, revision)).status, 409)
  const next = (await first.json()).revision
  assert.equal((await session.put(site, next)).status, 200)
  assert.equal((await fetch(`${server.base}/api/site`, { method: 'PUT', body: '{}' })).status, 401)
  await server.stop()
})

test('deleted seed rows and removed tags stay deleted, also after a restart', async () => {
  let server = await start()
  let session = await admin(server)
  let { site, revision } = await session.load()
  assert.equal(site.externalEvents.length, 2)
  delete site.documents[0].tag
  site.externalEvents = site.externalEvents.slice(1)
  assert.equal((await session.put(site, revision)).status, 200)
  ;({ site } = await session.load())
  assert.equal(site.externalEvents.length, 1)
  assert.equal(site.documents[0].tag, undefined)

  await server.stop()
  server = await start(server.dir)
  session = await admin(server)
  ;({ site } = await session.load())
  assert.equal(site.externalEvents.length, 1)
  assert.equal(site.documents[0].tag, undefined)
  await server.stop()
})

test('rows added to the seed later still reach existing data', async () => {
  let server = await start()
  await server.stop()
  const more = { ...SEED, externalEvents: [...SEED.externalEvents, { id: 'e3', source: 'bwf', name: 'Three', dateStart: '2027-03-01' }] }
  fs.writeFileSync(path.join(server.dir, 'data', 'site.seed.json'), JSON.stringify(more))
  server = await start(server.dir)
  const site = await (await fetch(`${server.base}/api/site`)).json()
  assert.deepEqual(site.externalEvents.map((e) => e.id), ['e1', 'e2', 'e3'])
  await server.stop()
})

test('repeated wrong passwords are throttled per client', async () => {
  const server = await start()
  const attacker = { 'x-forwarded-for': '203.0.113.9' }
  for (let i = 0; i < 5; i += 1) assert.equal((await login(server, 'no', attacker)).status, 401)
  const blocked = await login(server, 'secret-pass', attacker)
  assert.equal(blocked.status, 429)
  assert.ok(Number(blocked.headers.get('retry-after')) > 0)
  assert.equal((await login(server, 'secret-pass', { 'x-forwarded-for': '198.51.100.1' })).status, 200)
  await server.stop()
})

test('oversized request bodies are refused', async () => {
  const server = await start()
  assert.equal((await login(server, 'x'.repeat(100_000))).status, 413)
  await server.stop()
})

test('upload: single, chunked, and type check', async () => {
  const server = await start()
  const { cookie } = await admin(server)
  const upload = async (body) => {
    const res = await fetch(`${server.base}/api/upload`, { method: 'POST', headers: { cookie }, body: JSON.stringify(body) })
    return { status: res.status, ...(await res.json()) }
  }
  const data = Buffer.from('hello world!').toString('base64')
  const single = await upload({ type: 'image/png', data })
  assert.equal(await (await fetch(server.base + single.url)).text(), 'hello world!')
  const chunk = { type: 'image/png', chunkId: 'abcdefgh-1234', total: 2 }
  assert.equal((await upload({ ...chunk, index: 0, data: data.slice(0, 8) })).url, undefined)
  const done = await upload({ ...chunk, index: 1, data: data.slice(8) })
  assert.equal(await (await fetch(server.base + done.url)).text(), 'hello world!')
  assert.equal((await upload({ type: 'text/html', data })).status, 400)
  await server.stop()
})

function rawGet(server, rawPath) {
  return new Promise((resolve, reject) => {
    const { hostname, port } = new URL(server.base)
    http
      .get({ hostname, port, path: rawPath }, (res) => {
        let body = ''
        res.on('data', (c) => (body += c))
        res.on('end', () => resolve({ status: res.statusCode, body }))
      })
      .on('error', reject)
  })
}

test('malformed URLs are client errors, not crashes', async () => {
  const server = await start()
  for (const url of ['/%', '/files/documents/%', '/news/%25']) {
    const res = await rawGet(server, url)
    assert.ok(res.status === 400 || res.status === 404, `${url} -> ${res.status}`)
    assert.ok(!res.body.includes('URI malformed'), url)
  }
  await server.stop()
})

test('only hashed assets are cached forever', async () => {
  const server = await start()
  const cache = async (url) => (await fetch(server.base + url)).headers.get('cache-control')
  assert.match(await cache('/assets/a-123.js'), /immutable/)
  assert.doesNotMatch(await cache('/pdf-worker.min.js'), /immutable/)
  await server.stop()
})
