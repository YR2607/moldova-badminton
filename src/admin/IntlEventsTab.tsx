import { useMemo, useState, type FormEvent } from 'react'
import type { ExternalEventSource, SiteData, SiteExternalEvent } from '../data/site'
import { newId, sortedExternalEvents, todayIso } from '../data/site'

type Props = {
  site: SiteData
  onSave: (site: SiteData) => Promise<void>
}

const MONTHS: Record<string, string> = {
  jan: '01', january: '01', feb: '02', february: '02', mar: '03', march: '03',
  apr: '04', april: '04', may: '05', jun: '06', june: '06', jul: '07', july: '07',
  aug: '08', august: '08', sep: '09', sept: '09', september: '09', oct: '10', october: '10',
  nov: '11', november: '11', dec: '12', december: '12',
}

function pad(value: string | number) {
  return String(value).padStart(2, '0')
}

function normDate(raw: string): string {
  const iso = raw.match(/(\d{4})-(\d{1,2})-(\d{1,2})/)
  if (iso) return `${iso[1]}-${pad(iso[2])}-${pad(iso[3])}`
  const dotted = raw.match(/(\d{1,2})[./](\d{1,2})[./](\d{2,4})/)
  if (dotted) {
    const year = dotted[3].length === 2 ? `20${dotted[3]}` : dotted[3]
    return `${year}-${pad(dotted[2])}-${pad(dotted[1])}`
  }
  const named = raw.match(/(\d{1,2})\s+([A-Za-z]+)\s*,?\s+(\d{4})/)
  if (named) {
    const month = MONTHS[named[2].toLowerCase()]
    if (month) return `${named[3]}-${month}-${pad(named[1])}`
  }
  const monthFirst = raw.match(/([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})/)
  if (monthFirst) {
    const month = MONTHS[monthFirst[1].toLowerCase()]
    if (month) return `${monthFirst[3]}-${month}-${pad(monthFirst[2])}`
  }
  return ''
}

type ParsedRow = {
  name: string
  dateStart: string
  dateEnd: string
  place: string
  ok: boolean
  raw: string
}

export function parseImport(text: string): ParsedRow[] {
  const rows: ParsedRow[] = []
  for (const rawLine of text.split('\n')) {
    const line = rawLine.trim()
    if (!line || line.length < 6) continue
    if (/^(date|dates|event|tournament|name|venue|city|country)\b/i.test(line)) continue

    const cols = line.split(/\t|\s{2,}|\|/).map((c) => c.trim()).filter(Boolean)
    const scan = cols.length > 1 ? cols : [line]

    let dateStart = ''
    let dateEnd = ''
    const rest: string[] = []
    for (const col of scan) {
      const range = col.match(/^(.{4,12}?)\s*[-–—]\s*(.{4,12})$/)
      if (!dateStart && range) {
        const a = normDate(range[1].trim())
        const b = normDate(range[2].trim())
        if (a) {
          dateStart = a
          dateEnd = b || a
          continue
        }
      }
      if (!dateStart) {
        const single = normDate(col)
        if (single) {
          dateStart = single
          dateEnd = single
          continue
        }
      }
      rest.push(col)
    }

    // compact single-line form: "12.01.2027 - 15.01.2027 Name, City"
    if (!dateStart) {
      const two = line.match(/(\d{4}-\d{1,2}-\d{1,2}|\d{1,2}[./]\d{1,2}[./]\d{2,4}|\d{1,2}\s+[A-Za-z]+\s+\d{4})\s*[-–—]\s*(\d{4}-\d{1,2}-\d{1,2}|\d{1,2}[./]\d{1,2}[./]\d{2,4}|\d{1,2}\s+[A-Za-z]+\s+\d{4})/)
      if (two) {
        dateStart = normDate(two[1])
        dateEnd = normDate(two[2]) || dateStart
        rest.push(line.replace(two[0], '').trim())
      }
    }

    const cleaned = rest.map((c) => c.replace(/^[-–—|]+|[-–—|]+$/g, '').trim()).filter(Boolean)
    const name = cleaned[0] ?? ''
    const place = cleaned.slice(1).join(', ')
    rows.push({ name, dateStart, dateEnd, place, ok: Boolean(name && dateStart), raw: line })
  }
  return rows
}

export default function IntlEventsTab({ site, onSave }: Props) {
  const events = useMemo(() => sortedExternalEvents(site.externalEvents), [site.externalEvents])
  const empty = useMemo<SiteExternalEvent>(
    () => ({ id: '', name: '', dateStart: todayIso(), dateEnd: '', place: '', level: '', source: 'bec', url: '' }),
    [],
  )
  const [form, setForm] = useState<SiteExternalEvent>(empty)
  const [importText, setImportText] = useState('')
  const [importSource, setImportSource] = useState<ExternalEventSource>('bec')
  const [preview, setPreview] = useState<ParsedRow[] | null>(null)
  const [showImport, setShowImport] = useState(false)

  function patch(next: SiteExternalEvent[]) {
    return onSave({ ...site, externalEvents: next })
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    const item: SiteExternalEvent = {
      ...form,
      id: form.id || newId(),
      dateEnd: form.dateEnd || form.dateStart,
      url: form.url?.trim() || undefined,
    }
    const next = form.id
      ? (site.externalEvents ?? []).map((row) => (row.id === form.id ? item : row))
      : [item, ...(site.externalEvents ?? [])]
    void patch(next).then(() => setForm(empty))
  }

  function remove(id: string) {
    if (!confirm('Удалить событие?')) return
    void patch((site.externalEvents ?? []).filter((row) => row.id !== id))
  }

  function runPreview() {
    setPreview(parseImport(importText))
  }

  function confirmImport() {
    if (!preview) return
    const items = preview
      .filter((row) => row.ok)
      .map((row): SiteExternalEvent => ({
        id: newId(),
        name: row.name,
        dateStart: row.dateStart,
        dateEnd: row.dateEnd,
        place: row.place,
        level: '',
        source: importSource,
      }))
    if (!items.length) return
    void patch([...items, ...(site.externalEvents ?? [])]).then(() => {
      setPreview(null)
      setImportText('')
      setShowImport(false)
    })
  }

  const parsedOk = preview?.filter((row) => row.ok).length ?? 0

  return (
    <>
      <h1>Международный календарь</h1>
      <p className="muted">
        События BEC и BWF показываются на странице «Соревнования» отдельной секцией. Официальные
        календари защищены от автоматического сбора (Cloudflare), поэтому события добавляются
        вручную или массовой вставкой — раз в сезон.{' '}
        <a href="https://badmintoneurope.com/web/corporate/calendar" target="_blank" rel="noreferrer">
          Календарь BEC
        </a>
        {' · '}
        <a href="https://corporate.bwfbadminton.com/events/calendar/2027/all/0/-1/" target="_blank" rel="noreferrer">
          Календарь BWF
        </a>
      </p>

      <div className="admin-actions-row">
        <button type="button" className="cta subtle" onClick={() => setShowImport((v) => !v)}>
          {showImport ? 'Скрыть импорт' : 'Массовый импорт'}
        </button>
      </div>

      {showImport ? (
        <div className="admin-form intl-import">
          <label>
            Источник
            <select value={importSource} onChange={(e) => setImportSource(e.target.value as ExternalEventSource)}>
              <option value="bec">BEC — Badminton Europe</option>
              <option value="bwf">BWF — World Federation</option>
            </select>
          </label>
          <label>
            Вставьте строки с календаря (Ctrl+A на странице, вставить сюда)
            <textarea
              rows={7}
              value={importText}
              onChange={(event) => setImportText(event.target.value)}
              placeholder={'15.01.2027 - 18.01.2027\tEstonian International 2027\tTallinn, Estonia\n23 Jan 2027 - 26 Jan 2027 | Swedish Open | Uppsala, Sweden'}
            />
          </label>
          <div className="admin-actions-row">
            <button type="button" className="cta ghost" onClick={runPreview} disabled={!importText.trim()}>
              Разобрать
            </button>
            {preview ? (
              <button type="button" className="cta primary" onClick={confirmImport} disabled={!parsedOk}>
                Импортировать {parsedOk} событ.
              </button>
            ) : null}
          </div>
          {preview ? (
            <table className="admin-table intl-preview">
              <thead>
                <tr>
                  <th>Даты</th>
                  <th>Название</th>
                  <th>Место</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {preview.map((row, index) => (
                  <tr key={index} className={row.ok ? undefined : 'intl-row-bad'}>
                    <td>{row.dateStart || '—'}{row.dateEnd && row.dateEnd !== row.dateStart ? ` — ${row.dateEnd}` : ''}</td>
                    <td>{row.name || 'не распознано'}</td>
                    <td>{row.place}</td>
                    <td>
                      {row.ok ? null : (
                        <button type="button" onClick={() => setPreview(preview.filter((_, i) => i !== index))}>
                          ✕
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : null}
        </div>
      ) : null}

      <form className="admin-form" onSubmit={submit}>
        <label>
          Название
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        </label>
        <div className="admin-grid-2">
          <label>
            Начало
            <input type="date" value={form.dateStart} onChange={(e) => setForm({ ...form, dateStart: e.target.value })} required />
          </label>
          <label>
            Конец
            <input type="date" value={form.dateEnd} onChange={(e) => setForm({ ...form, dateEnd: e.target.value })} />
          </label>
        </div>
        <div className="admin-grid-2">
          <label>
            Место (город, страна)
            <input value={form.place} onChange={(e) => setForm({ ...form, place: e.target.value })} />
          </label>
          <label>
            Уровень
            <input value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })} placeholder="Int. Series / Future / Championships…" />
          </label>
        </div>
        <div className="admin-grid-2">
          <label>
            Источник
            <select value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value as ExternalEventSource })}>
              <option value="bec">BEC — Badminton Europe</option>
              <option value="bwf">BWF — World Federation</option>
            </select>
          </label>
          <label>
            Ссылка (tournamentsoftware и т.п.)
            <input value={form.url ?? ''} onChange={(e) => setForm({ ...form, url: e.target.value })} />
          </label>
        </div>
        <div className="admin-actions-row">
          <button className="cta primary" type="submit">{form.id ? 'Сохранить' : 'Добавить'}</button>
          {form.id ? (
            <button type="button" className="cta ghost" onClick={() => setForm(empty)}>Отмена</button>
          ) : null}
        </div>
      </form>

      <table className="admin-table">
        <thead>
          <tr>
            <th>Даты</th>
            <th>Название</th>
            <th>Источник</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {events.length === 0 ? (
            <tr><td colSpan={4} className="muted">Пока пусто — добавьте события формой выше или массовым импортом.</td></tr>
          ) : (
            events.map((row) => (
              <tr key={row.id}>
                <td>{row.dateStart}{row.dateEnd && row.dateEnd !== row.dateStart ? ` — ${row.dateEnd}` : ''}</td>
                <td>
                  <strong>{row.name}</strong>
                  {row.place ? <span className="muted"> · {row.place}</span> : null}
                  {row.level ? <span className="muted"> · {row.level}</span> : null}
                </td>
                <td>{row.source.toUpperCase()}</td>
                <td className="admin-row-actions">
                  <button type="button" onClick={() => setForm({ ...row, url: row.url ?? '' })}>Изменить</button>
                  <button type="button" onClick={() => remove(row.id)}>Удалить</button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </>
  )
}
