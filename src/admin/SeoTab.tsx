import { useCallback, useEffect, useState } from 'react'
import { adminHeaders } from './auth'

type Severity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'

type SeoIssue = {
  severity: Severity
  code: string
  message: string
  context?: string
}

type SeoReport = {
  generatedAt: string
  siteUrl: string
  stats: {
    indexablePages: number
    sitemapUrls: number
    newsPublished: number
    newsDrafts: number
    tournaments: number
    documents: number
    issuesTotal: number
    critical: number
    high: number
  }
  issues: SeoIssue[]
}

const SEV_LABEL: Record<Severity, string> = {
  CRITICAL: 'Критично',
  HIGH: 'Высокий',
  MEDIUM: 'Средний',
  LOW: 'Низкий',
}

export default function SeoTab() {
  const [report, setReport] = useState<SeoReport | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/seo-report', { headers: adminHeaders() })
      if (!res.ok) throw new Error(String(res.status))
      setReport(await res.json())
    } catch {
      setError('Не удалось получить отчёт')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  return (
    <section className="admin-section">
      <div className="admin-section-head">
        <h2>SEO-аудит</h2>
        <button type="button" className="cta subtle" onClick={() => void load()} disabled={loading}>
          {loading ? 'Проверяю…' : 'Обновить'}
        </button>
      </div>
      {error ? <p className="admin-error">{error}</p> : null}
      {report ? (
        <>
          <dl className="seo-stats">
            <div>
              <dt>URL-вариантов</dt>
              <dd>{report.stats.indexablePages}</dd>
            </div>
            <div>
              <dt>URL в sitemap</dt>
              <dd>{report.stats.sitemapUrls}</dd>
            </div>
            <div>
              <dt>Новостей</dt>
              <dd>
                {report.stats.newsPublished}
                {report.stats.newsDrafts ? ` (+${report.stats.newsDrafts} чернов.)` : ''}
              </dd>
            </div>
            <div>
              <dt>Турниров</dt>
              <dd>{report.stats.tournaments}</dd>
            </div>
            <div>
              <dt>Документов</dt>
              <dd>{report.stats.documents}</dd>
            </div>
            <div>
              <dt>Проблем</dt>
              <dd>
                {report.stats.issuesTotal}
                {report.stats.critical ? ` (${report.stats.critical} крит.)` : ''}
              </dd>
            </div>
          </dl>
          {report.issues.length === 0 ? (
            <p className="muted">Проблем не найдено — всё чисто.</p>
          ) : (
            <ul className="seo-issues">
              {report.issues.map((item, index) => (
                <li key={`${item.code}-${index}`} className={`seo-issue seo-${item.severity.toLowerCase()}`}>
                  <span className="seo-sev">{SEV_LABEL[item.severity]}</span>
                  <div>
                    <p>{item.message}</p>
                    {item.context ? <code>{item.context}</code> : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
          <p className="muted seo-note">
            Отчёт: {new Date(report.generatedAt).toLocaleString('ru')} · {report.siteUrl} · Полный
            аудит (HTTP, ссылки, Lighthouse) запускается в CI: <code>npm run seo:check</code>
          </p>
        </>
      ) : null}
    </section>
  )
}
