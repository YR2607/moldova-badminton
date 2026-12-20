import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildSeo, renderShell } from './seo.mjs'
import { todayIso } from './today.mjs'

const HTML = '<html lang="ro"><head><title>x</title></head><body><div id="root"></div></body></html>'

test('editor HTML becomes separate paragraphs with decoded entities', () => {
  const site = {
    news: [
      {
        id: 'n',
        slug: 'n',
        status: 'published',
        date: '2026-12-01',
        title: 'T',
        excerpt: '',
        body: '<p>Unu&nbsp;doi &amp; trei</p><h2>Titlu</h2><div>patru<br>cinci &lt;b&gt;</div>',
      },
    ],
  }
  const out = renderShell(HTML, buildSeo('/news/n', 'ro', site), site)
  const article = out.match(/<article>.*<\/article>/s)[0]
  for (const part of ['<p>Unu doi &amp; trei</p>', '<p>Titlu</p>', '<p>patru</p>', '<p>cinci &lt;b&gt;</p>']) {
    assert.ok(article.includes(part), `missing ${part} in ${article}`)
  }
})

test('"today" follows Moldova time, not UTC', () => {
  assert.equal(todayIso(new Date('2026-12-15T22:30:00Z')), '2026-12-16')
  assert.equal(todayIso(new Date('2026-07-15T21:30:00Z')), '2026-07-16')
  assert.equal(todayIso(new Date('2026-12-15T12:00:00Z')), '2026-12-15')
})
