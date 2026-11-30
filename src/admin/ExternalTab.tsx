import { useCallback, useEffect, useState } from 'react'
import type { SiteData, SiteExternalNewsSettings } from '../data/site'
import { adminHeaders } from './auth'

type Props = {
  site: SiteData
  onSave: (site: SiteData) => Promise<void>
}

type FeedStatus = {
  configured: boolean
  feedUrl?: string
  cached: boolean
  fetchedAt: string | null
  ttlMs: number
  stale: boolean
  lastError: string | null
  counts: Record<string, number>
}

const DEFAULTS: SiteExternalNewsSettings = {
  enableAltius: true,
  enableBwf: true,
  showOnHome: true,
  maxHomeItems: 6,
}

export default function ExternalTab({ site, onSave }: Props) {
  const settings = { ...DEFAULTS, ...site.externalNews }
  const [status, setStatus] = useState<FeedStatus | null>(null)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  const loadStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/external-news/status', { headers: adminHeaders() })
      if (res.ok) {
        const data = await res.json()
        setStatus(data.status)
      }
    } catch {
      /* keep previous */
    }
  }, [])

  useEffect(() => {
    void loadStatus()
  }, [loadStatus])

  async function refresh() {
    setBusy(true)
    setMsg('')
    try {
      const res = await fetch('/api/external-news/refresh', {
        method: 'POST',
        headers: adminHeaders(),
      })
      if (res.ok) {
        const data = await res.json()
        setMsg(`Обновлено: ${data.items} записей`)
        await loadStatus()
      } else {
        setMsg('Ошибка обновления')
      }
    } catch {
      setMsg('Ошибка обновления')
    } finally {
      setBusy(false)
    }
  }

  function patch(patch: Partial<SiteExternalNewsSettings>) {
    void onSave({ ...site, externalNews: { ...settings, ...patch } })
  }

  return (
    <>
      <div className="admin-head">
        <h1>Внешние источники новостей</h1>
        <button className="cta primary" type="button" onClick={refresh} disabled={busy}>
          {busy ? 'Обновление…' : 'Обновить ленту'}
        </button>
      </div>
      <p className="muted">
        Новости Altius и BWF подтягиваются автоматически. Записи только для чтения — они не
        попадают в список «Новости» и не хранятся на сайте.
      </p>
      {msg ? <p className="admin-ok">{msg}</p> : null}

      <div className="wp-box ext-status">
        <h2>Статус подключения</h2>
        {status ? (
          <dl className="ext-stats">
            <div>
              <dt>Источник</dt>
              <dd className="ext-mono">{status.feedUrl || '—'}</dd>
            </div>
            <div>
              <dt>Состояние</dt>
              <dd>
                {status.cached ? (
                  status.stale ? (
                    <span className="ext-warn">Кэш устарел (ошибка синхронизации)</span>
                  ) : (
                    <span className="ext-good">Подключено</span>
                  )
                ) : (
                  <span className="ext-warn">Нет данных</span>
                )}
              </dd>
            </div>
            <div>
              <dt>Последняя синхронизация</dt>
              <dd>{status.fetchedAt ? new Date(status.fetchedAt).toLocaleString('ru') : '—'}</dd>
            </div>
            <div>
              <dt>Записей Altius / BWF</dt>
              <dd>
                {status.counts.altius ?? 0} / {status.counts.bwf ?? 0}
              </dd>
            </div>
            {status.lastError ? (
              <div>
                <dt>Последняя ошибка</dt>
                <dd className="ext-warn">{status.lastError}</dd>
              </div>
            ) : null}
          </dl>
        ) : (
          <p className="muted">Загрузка…</p>
        )}
      </div>

      <div className="wp-box">
        <h2>Источники</h2>
        <label className="check">
          <input
            type="checkbox"
            checked={settings.enableAltius}
            onChange={(e) => patch({ enableAltius: e.target.checked })}
          />
          Новости Altius (посты и встройки клуба)
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={settings.enableBwf}
            onChange={(e) => patch({ enableBwf: e.target.checked })}
          />
          Мировые новости BWF
        </label>
      </div>

      <div className="wp-box">
        <h2>Главная страница</h2>
        <label className="check">
          <input
            type="checkbox"
            checked={settings.showOnHome}
            onChange={(e) => patch({ showOnHome: e.target.checked })}
          />
          Показывать внешние новости на главной
        </label>
        <label>
          Максимум внешних записей на главной
          <input
            type="number"
            min={1}
            max={12}
            value={settings.maxHomeItems}
            onChange={(e) => patch({ maxHomeItems: Number(e.target.value) || 6 })}
          />
        </label>
      </div>
    </>
  )
}
