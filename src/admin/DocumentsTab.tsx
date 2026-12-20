import { confirmDelete } from './confirmDelete'
import { useMemo, useState, type FormEvent } from 'react'
import type { SiteData, SiteDocument } from '../data/site'
import { documentFilePath, newId } from '../data/site'
import FileField from './FileField'

export default function DocumentsTab({
  site,
  onSave,
}: {
  site: SiteData
  onSave: (site: SiteData) => Promise<void>
}) {
  const empty = useMemo<SiteDocument>(
    () => ({
      id: '',
      href: '',
      title: { ro: '', ru: '', en: '' },
      citation: { ro: '', ru: '', en: '' },
    }),
    [],
  )
  const [form, setForm] = useState<SiteDocument>(empty)

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!form.href.trim()) return
    const item: SiteDocument = {
      ...form,
      id: form.id || newId(),
      href: form.href.trim(),
      tag: form.tag || undefined,
    }
    const documents = form.id
      ? site.documents.map((doc) => (doc.id === form.id ? item : doc))
      : [item, ...site.documents]
    void onSave({ ...site, documents }).then(() => setForm(empty))
  }

  return (
    <>
      <h1>Официальные документы</h1>
      <p className="muted">
        Загрузите PDF (сохраняется в <code>data/uploads/</code>) или вставьте внешнюю ссылку.
        У каждого документа стабильный адрес файла: <code>/files/documents/&lt;id&gt;</code>.
        Документ с меткой «Национальная сборная» автоматически появляется на странице сборной.
      </p>
      <form className="admin-form" onSubmit={submit}>
        <label>
          Название RO
          <input
            value={form.title.ro}
            onChange={(event) =>
              setForm({ ...form, title: { ...form.title, ro: event.target.value } })
            }
            required
          />
        </label>
        <label>
          Название RU
          <input
            value={form.title.ru}
            onChange={(event) =>
              setForm({ ...form, title: { ...form.title, ru: event.target.value } })
            }
            required
          />
        </label>
        <label>
          Название EN
          <input
            value={form.title.en ?? ''}
            onChange={(event) =>
              setForm({ ...form, title: { ...form.title, en: event.target.value } })
            }
          />
        </label>
        <FileField
          label="PDF-файл или ссылка"
          value={form.href}
          onChange={(href) => setForm({ ...form, href })}
        />
        <label>
          Метка документа
          <select
            value={form.tag ?? ''}
            onChange={(event) =>
              setForm({
                ...form,
                tag: (event.target.value || undefined) as SiteDocument['tag'],
              })
            }
          >
            <option value="">— обычный документ</option>
            <option value="team-roster">Национальная сборная (состав)</option>
          </select>
        </label>
        <label>
          Подпись / цитата RO
          <input
            value={form.citation.ro}
            onChange={(event) =>
              setForm({
                ...form,
                citation: { ...form.citation, ro: event.target.value },
              })
            }
          />
        </label>
        <label>
          Подпись / цитата RU
          <input
            value={form.citation.ru}
            onChange={(event) =>
              setForm({
                ...form,
                citation: { ...form.citation, ru: event.target.value },
              })
            }
          />
        </label>
        <label>
          Подпись / цитата EN
          <input
            value={form.citation.en ?? ''}
            onChange={(event) =>
              setForm({
                ...form,
                citation: { ...form.citation, en: event.target.value },
              })
            }
          />
        </label>
        <div className="admin-actions">
          <button className="cta primary" type="submit" disabled={!form.href.trim()}>
            {form.id ? 'Сохранить' : 'Добавить'}
          </button>
          {form.id ? (
            <button className="cta ghost" type="button" onClick={() => setForm(empty)}>
              Отмена
            </button>
          ) : null}
        </div>
      </form>
      <table className="admin-table">
        <thead>
          <tr>
            <th>Документ</th>
            <th>Ссылка</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {site.documents.length === 0 ? (
            <tr>
              <td colSpan={3} className="muted">
                Пока нет документов — загрузите PDF выше.
              </td>
            </tr>
          ) : (
            site.documents.map((doc) => (
              <tr key={doc.id}>
                <td>
                  {doc.title.ru || doc.title.ro}
                  {doc.tag === 'team-roster' ? ' 🏸 сборная' : ''}
                  <br />
                  <span className="muted">{doc.title.ro}</span>
                </td>
                <td>
                  <a href={documentFilePath(doc.id)} target="_blank" rel="noreferrer">
                    {documentFilePath(doc.id)}
                  </a>
                  <br />
                  <span className="muted">{doc.href}</span>
                </td>
                <td>
                  <button type="button" onClick={() => setForm(doc)}>
                    Изменить
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      confirmDelete(doc.title.ru || doc.title.ro) &&
                    void onSave({
                        ...site,
                        documents: site.documents.filter((item) => item.id !== doc.id),
                      })
                    }
                  >
                    Удалить
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </>
  )
}
