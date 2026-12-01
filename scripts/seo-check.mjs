#!/usr/bin/env node
// SEO CI audit: boots the production server and verifies real HTTP output —
// metadata, canonicals, hreflang, JSON-LD, sitemap, robots, llms.txt, links.
// Exit code 1 only on CRITICAL findings.
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { auditSite } from '../server/seo-audit.mjs'
import { STATIC_ROUTES, readSite } from '../server/seo.mjs'

const PORT = Number(process.env.SEO_CHECK_PORT || 3999)
const BASE = `http://127.0.0.1:${PORT}`
const LANGS = ['ro', 'ru', 'en']

const issues = []
const push = (severity, check, message) => issues.push({ severity, check, message })
const SEV_ORDER = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 }

function langUrl(pathname, lang) {
  return lang === 'ro' ? pathname : `${pathname}?lang=${lang}`
}

function extract(html, re) {
  const m = html.match(re)
  return m ? m[1] : ''
}

function checkPage(url, { expectIndex = true, expectStatus = 200 } = {}) {
  return async () => {
    const res = await fetch(url)
    const html = await res.text()
    const label = url.replace(BASE, '')
    if (res.status !== expectStatus) {
      push('CRITICAL', 'http-status', `${label}: expected ${expectStatus}, got ${res.status}`)
      return { html, label }
    }
    if (!extract(html, /<title>([^<]+)<\/title>/)) {
      push('CRITICAL', 'title', `${label}: missing <title>`)
    }
    const robots = extract(html, /name="robots" content="([^"]+)"/)
    if (expectIndex && robots.includes('noindex')) {
      push('CRITICAL', 'robots-meta', `${label}: unexpected noindex (${robots})`)
    }
    if (!expectIndex && !robots.includes('noindex')) {
      push('HIGH', 'robots-meta', `${label}: expected noindex, got "${robots || 'none'}"`)
    }
    if (!extract(html, /name="description" content="([^"]*)"/) && expectIndex) {
      push('HIGH', 'description', `${label}: missing meta description`)
    }
    const canonical = extract(html, /rel="canonical" href="([^"]+)"/)
    if (!canonical) {
      push('HIGH', 'canonical', `${label}: missing canonical`)
    } else if (!canonical.startsWith('http')) {
      push('HIGH', 'canonical', `${label}: canonical not absolute (${canonical})`)
    }
    const hreflangCount = (html.match(/rel="alternate" hreflang=/g) ?? []).length
    if (expectIndex && hreflangCount < 4) {
      push('MEDIUM', 'hreflang', `${label}: expected 4 hreflang alternates, got ${hreflangCount}`)
    }
    for (const block of html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/g) ?? []) {
      try {
        const json = JSON.parse(block.replace(/<script type="application\/ld\+json">/, '').replace('</script>', ''))
        const types = Array.isArray(json) ? json.map((j) => j['@type']) : [json['@type']]
        if (!types.length) push('MEDIUM', 'jsonld', `${label}: JSON-LD block has no @type`)
      } catch (error) {
        push('CRITICAL', 'jsonld', `${label}: invalid JSON-LD — ${error.message}`)
      }
    }
    if (!/<h1>/.test(html)) {
      push('MEDIUM', 'h1', `${label}: no <h1> in served HTML`)
    }
    return { html, label }
  }
}

async function waitForServer(tries = 40) {
  for (let i = 0; i < tries; i += 1) {
    try {
      const res = await fetch(`${BASE}/health`)
      if (res.ok) return true
    } catch {
      /* retry */
    }
    await delay(250)
  }
  return false
}

async function main() {
  const dist = path.resolve('dist/index.html')
  if (!fs.existsSync(dist)) {
    console.error('dist/index.html missing — run `npm run build` first')
    process.exit(1)
  }

  const tmpData = fs.mkdtempSync(path.join('/tmp', 'mbf-seo-data-'))
  const child = spawn(process.execPath, ['server/index.mjs'], {
    env: {
      ...process.env,
      PORT: String(PORT),
      DATA_DIR: tmpData,
      SITE_URL: process.env.SITE_URL || 'https://moldovabadminton.md',
      ADMIN_USER: 'ci',
      ADMIN_PASSWORD: 'ci-secret',
    },
    stdio: 'ignore',
  })

  let exitCode = 0
  try {
    if (!(await waitForServer())) {
      push('CRITICAL', 'server', 'server did not start')
      report()
      return 1
    }

    // ——— Page checks: every static route × every locale ———
    const internalLinks = new Set()
    for (const route of STATIC_ROUTES) {
      for (const lang of LANGS) {
        const url = `${BASE}${langUrl(route, lang)}`
        const result = await checkPage(url)()
        if (!result) continue
        // collect internal links from the fallback HTML for the link check
        for (const m of result.html.matchAll(/href="(\/[^"#]*)"/g)) {
          const href = m[1].split('?')[0]
          if (!href.startsWith('/api') && !href.startsWith('/assets') && !href.startsWith('/uploads') && !/\.[a-z0-9]{2,5}$/i.test(href)) {
            internalLinks.add(href)
          }
        }
      }
    }

    // ——— Dynamic routes ———
    const site = readSite('data/site.seed.json')
    for (const item of (site.news ?? []).filter((n) => n.status !== 'draft' && n.slug)) {
      const res = await fetch(`${BASE}/news/${item.slug}`)
      const html = await res.text()
      if (res.status !== 200) push('CRITICAL', 'news-200', `/news/${item.slug}: ${res.status}`)
      if (!html.includes('NewsArticle')) push('HIGH', 'news-schema', `/news/${item.slug}: no NewsArticle JSON-LD`)
    }
    for (const row of site.tournaments ?? []) {
      if (!row.id) continue
      const res = await fetch(`${BASE}/competitions/${row.id}`)
      const html = await res.text()
      if (res.status !== 200) push('CRITICAL', 'tournament-200', `/competitions/${row.id}: ${res.status}`)
      if (!html.includes('SportsEvent')) push('HIGH', 'tournament-schema', `/competitions/${row.id}: no SportsEvent JSON-LD`)
    }

    // ——— Private/system routes ———
    await checkPage(`${BASE}/admin`, { expectIndex: false })()
    const nf = await fetch(`${BASE}/definitely-not-a-page-xyz`)
    if (nf.status !== 404) push('HIGH', '404-status', `unknown URL returned ${nf.status}, expected 404`)
    const nfHtml = await nf.text()
    if (!nfHtml.includes('noindex')) push('MEDIUM', '404-noindex', '404 page lacks noindex')

    // ——— Internal links ———
    for (const href of internalLinks) {
      const res = await fetch(`${BASE}${href}`)
      if (res.status === 404) push('HIGH', 'broken-link', `internal link ${href} → 404`)
      else if (res.status >= 500) push('CRITICAL', 'broken-link', `internal link ${href} → ${res.status}`)
    }

    // ——— sitemap.xml ———
    const sm = await fetch(`${BASE}/sitemap.xml`)
    const smXml = await sm.text()
    if (sm.status !== 200) push('CRITICAL', 'sitemap', `/sitemap.xml returned ${sm.status}`)
    else {
      if (!smXml.includes('<urlset')) push('CRITICAL', 'sitemap', 'sitemap.xml is not a valid urlset')
      if (smXml.includes('/admin')) push('CRITICAL', 'sitemap', 'sitemap contains /admin')
      for (const route of STATIC_ROUTES.filter((r) => r !== '/')) {
        if (!smXml.includes(`<loc>https://`) || !smXml.includes(route)) {
          push('HIGH', 'sitemap', `sitemap missing ${route}`)
        }
      }
      if (!smXml.includes('hreflang="x-default"')) push('MEDIUM', 'sitemap', 'sitemap lacks x-default alternates')
    }

    // ——— robots.txt ———
    const rb = await fetch(`${BASE}/robots.txt`)
    const rbTxt = await rb.text()
    if (rb.status !== 200) push('CRITICAL', 'robots', `/robots.txt returned ${rb.status}`)
    else {
      if (!/Disallow:\s*\/admin/.test(rbTxt)) push('HIGH', 'robots', 'robots.txt does not disallow /admin')
      if (!/Sitemap:\s*https?:\/\//.test(rbTxt)) push('HIGH', 'robots', 'robots.txt has no Sitemap reference')
      if (/Disallow:\s*\/\s*$/m.test(rbTxt)) push('CRITICAL', 'robots', 'robots.txt blocks the whole site')
      for (const bot of ['OAI-SearchBot', 'GPTBot', 'PerplexityBot', 'ClaudeBot', 'Claude-SearchBot']) {
        if (!rbTxt.includes(bot)) push('LOW', 'robots', `robots.txt has no rule for ${bot}`)
      }
    }

    // ——— llms.txt ———
    const llms = await fetch(`${BASE}/llms.txt`)
    const llmsTxt = await llms.text()
    if (llms.status !== 200) push('MEDIUM', 'llms', `/llms.txt returned ${llms.status}`)
    else if (llmsTxt.length < 300) push('LOW', 'llms', 'llms.txt is suspiciously short')

    // ——— API sanity ———
    const api = await fetch(`${BASE}/api/site`)
    if (api.status !== 200) push('CRITICAL', 'api', `/api/site returned ${api.status}`)

    // ——— Content audit ———
    const audit = auditSite(readSite('data/site.seed.json'))
    for (const item of audit.issues) {
      push(item.severity === 'CRITICAL' ? 'HIGH' : item.severity, `content:${item.code}`, item.message)
    }

    report()
    const criticals = issues.filter((i) => i.severity === 'CRITICAL').length
    exitCode = criticals ? 1 : 0
  } finally {
    child.kill('SIGKILL')
    fs.rmSync(tmpData, { recursive: true, force: true })
  }
  return exitCode
}

function report() {
  issues.sort((a, b) => SEV_ORDER[a.severity] - SEV_ORDER[b.severity])
  const counts = {}
  for (const i of issues) counts[i.severity] = (counts[i.severity] ?? 0) + 1

  const lines = [
    '# SEO audit report',
    '',
    `Base: ${BASE} — ${issues.length} finding(s)`,
    `CRITICAL: ${counts.CRITICAL ?? 0} · HIGH: ${counts.HIGH ?? 0} · MEDIUM: ${counts.MEDIUM ?? 0} · LOW: ${counts.LOW ?? 0}`,
    '',
    '| Severity | Check | Finding |',
    '| --- | --- | --- |',
    ...issues.map((i) => `| ${i.severity} | ${i.check} | ${i.message.replace(/\|/g, '\\|')} |`),
  ]
  const text = lines.join('\n')
  console.log(`\n${text}\n`)
  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${text}\n`)
  }
}

main()
  .then((code) => process.exit(code))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
