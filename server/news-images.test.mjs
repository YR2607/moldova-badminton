import assert from 'node:assert/strict'
import test from 'node:test'
import sharp from 'sharp'
import { servePreview, withPreview } from './news-images.mjs'

function request(path) {
  const res = {
    writeHead(status, headers) {
      this.status = status
      this.headers = headers
      return this
    },
    end(data) { this.data = data },
  }
  return servePreview(path, res).then(() => res)
}

test('previews only support known feed hosts, registered IDs and fixed sizes', async () => {
  for (const image of ['http://cdn.sanity.io/a', 'https://cdn.sanity.io.example.org/a', '/uploads/a']) {
    assert.equal(withPreview({ image }).preview, undefined)
  }
  assert.equal((await request('/api/news-image/' + '0'.repeat(64) + '/192.webp')).status, 404)
  const { preview } = withPreview({ image: 'https://cdn.sanity.io/images/example.jpg' })
  assert.equal((await request(preview + '/999.webp')).status, 404)
})

test('concurrent requests share one conversion and return a cached WebP', async t => {
  const png = await sharp({ create: { width: 400, height: 300, channels: 3, background: 'red' } }).png().toBuffer()
  const fetch = t.mock.method(globalThis, 'fetch', async () =>
    new Response(png, { headers: { 'Content-Type': 'image/png' } }))
  const { preview } = withPreview({ image: 'https://cdn.sanity.io/images/test.png' })
  const path = preview + '/192.webp'
  const [first, second] = await Promise.all([request(path), request(path)])
  assert.equal(first.status, 200)
  assert.equal(first.data, second.data)
  assert.equal((await request(path)).data, first.data)
  assert.equal(fetch.mock.callCount(), 1)
  const { format, width, height } = await sharp(first.data).metadata()
  assert.deepEqual([format, width, height], ['webp', 192, 108])
})
