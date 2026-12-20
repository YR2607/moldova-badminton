import { confirmDelete } from './confirmDelete'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import type { SiteData, SiteNews, SiteNewsTranslation } from '../data/site'
import { NEWS_CATEGORIES, isNewsCategory, newId, slugify, todayIso } from '../data/site'
import MediaField from './MediaField'
import RichEditor from './RichEditor'

type Props = {
  site: SiteData
  onSave: (site: SiteData) => Promise<void>
}

type FormLang = 'ro' | 'ru' | 'en'

const FORM_LANGS: { code: FormLang; label: string }[] = [
  { code: 'ro', label: 'RO' },
  { code: 'ru', label: 'RU' },
  { code: 'en', label: 'EN' },
]

const CATEGORY_LABELS: Record<string, string> = {
  federation: 'Федерация',
  national: 'Соревнования Молдовы',
  international: 'Международные',
  team: 'Сборная',
  junior: 'Юниоры',
  development: 'Развитие',
  education: 'Образование',
}

function emptyTranslation(): SiteNewsTranslation {
  return { title: '', excerpt: '', body: '' }
}

function emptyNews(): SiteNews {
  return {
    id: '',
    slug: '',
    status: 'draft',
    date: todayIso(),
    title: '',
    excerpt: '',
    body: '',
    image: '',
    imageAlt: '',
    sourceUrl: '',
    category: '',
    translations: {},
  }
}

export default function NewsTab({ site, onSave }: Props) {
  const [form, setForm] = useState<SiteNews>(emptyNews)
  const [editing, setEditing] = useState(false)
  const [slugLocked, setSlugLocked] = useState(false)
  const [lang, setLang] = useState<FormLang>('ro')
  const [editorReset, setEditorReset] = useState(0)

  function hydrate(item: SiteNews): SiteNews {
    return {
      ...item,
      image: item.image ?? '',
      imageAlt: item.imageAlt ?? '',
      sourceUrl: item.sourceUrl ?? '',
      category: item.category ?? '',
      seoTitle: item.seoTitle ?? '',
      seoDesc: item.seoDesc ?? '',
      translations: {
        ru: item.translations?.ru ?? emptyTranslation(),
        en: item.translations?.en ?? emptyTranslation(),
      },
    }
  }

  function openNew() {
    setForm(hydrate(emptyNews()))
    setSlugLocked(false)
    setLang('ro')
    setEditing(true)
  }

  function openEdit(item: SiteNews) {
    setForm(hydrate(item))
    setSlugLocked(true)
    setLang('ro')
    setEditing(true)
  }

  function closeEditor() {
    setForm(emptyNews())
    setEditing(false)
    setSlugLocked(false)
    setLang('ro')
  }

  function setContent(field: keyof SiteNewsTranslation, value: string) {
    if (lang === 'ro') {
      setForm((current) => ({
        ...current,
        [field]: value,
        slug:
          field === 'title' && !slugLocked && !current.id
            ? slugify(value)
            : current.slug,
      }))
      return
    }
    setForm((current) => ({
      ...current,
      translations: {
        ...current.translations,
        [lang]: {
          ...emptyTranslation(),
          ...current.translations?.[lang],
          [field]: value,
        },
      },
    }))
  }

  function contentValue(field: keyof SiteNewsTranslation): string {
    if (lang === 'ro') return form[field]
    return form.translations?.[lang]?.[field] ?? ''
  }

  function persist(status: SiteNews['status']) {
    const translations: SiteNews['translations'] = {}
    for (const code of ['ru', 'en'] as const) {
      const entry = form.translations?.[code]
      if (entry && (entry.title || entry.excerpt || entry.body)) {
        translations[code] = entry
      }
    }
    const item: SiteNews = {
      ...form,
      id: form.id || newId(),
      status,
      slug: slugify(form.slug || form.title),
      image: form.image || undefined,
      imageAlt: form.imageAlt || undefined,
      sourceUrl: form.sourceUrl || undefined,
      category: form.category || undefined,
      seoTitle: form.seoTitle || undefined,
      seoDesc: form.seoDesc || undefined,
      translations: Object.keys(translations).length > 0 ? translations : undefined,
    }
    const news = form.id
      ? site.news.map((entry) => (entry.id === form.id ? item : entry))
      : [item, ...site.news]
    return onSave({ ...site, news }).then(() => {
      setForm(hydrate(item))
      setSlugLocked(true)
    })
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    void persist(form.status || 'published')
  }

  function removeTranslation(code: Exclude<FormLang, 'ro'>) {
    setEditorReset((count) => count + 1)
    setForm((current) => ({
      ...current,
      translations: { ...current.translations, [code]: emptyTranslation() },
    }))
  }

  if (!editing) {
    return (
      <>
        <div className="admin-head">
          <h1>Новости</h1>
          <button className="cta primary" type="button" onClick={openNew}>
            Добавить запись
          </button>
        </div>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Дата</th>
              <th>Заголовок</th>
              <th>Рубрика</th>
              <th>Статус</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {site.news.length === 0 ? (
              <tr>
                <td colSpan={5}>Записей пока нет</td>
              </tr>
            ) : (
              [...site.news]
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((item) => (
                <tr key={item.id}>
                  <td>{item.date}</td>
                  <td>
                    {item.title}
                    {item.featured ? ' ★' : ''}
                    {item.pinned ? ' 📌' : ''}
                  </td>
                  <td>{item.category ? CATEGORY_LABELS[item.category] ?? item.category : '—'}</td>
                  <td>{item.status === 'draft' ? 'Черновик' : 'Опубликовано'}</td>
                  <td>
                    <button type="button" onClick={() => openEdit(item)}>
                      Изменить
                    </button>
                    {item.status === 'published' ? (
                      <Link to={`/news/${item.slug || item.id}`}>Открыть</Link>
                    ) : null}
                    <button
                      type="button"
                      onClick={() =>
                        confirmDelete(item.title) &&
                    void onSave({
                          ...site,
                          news: site.news.filter((entry) => entry.id !== item.id),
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

  return (
    <>
      <div className="admin-head">
        <h1>{form.id ? 'Редактировать запись' : 'Новая запись'}</h1>
        <button className="cta ghost" type="button" onClick={closeEditor}>
          Ко всем записям
        </button>
      </div>
      <form className="wp-layout" onSubmit={submit}>
        <div className="wp-main">
          <div className="lang-tabs">
            {FORM_LANGS.map(({ code, label }) => (
              <button
                key={code}
                type="button"
                className={lang === code ? 'active' : ''}
                onClick={() => setLang(code)}
              >
                {label}
                {code !== 'ro' &&
                (form.translations?.[code]?.title || form.translations?.[code]?.body)
                  ? ' ●'
                  : ''}
              </button>
            ))}
            {lang !== 'ro' ? (
              <span className="lang-hint">
                Перевод {lang.toUpperCase()} — пустые поля покажут румынский текст.
              </span>
            ) : (
              <span className="lang-hint">RO — основной язык записи.</span>
            )}
          </div>
          <label>
            Заголовок
            <input
              className="wp-title"
              value={contentValue('title')}
              onChange={(event) => setContent('title', event.target.value)}
              required={lang === 'ro'}
              placeholder="Заголовок"
            />
          </label>
          {lang === 'ro' ? (
            <label>
              Постоянная ссылка
              <input
                value={form.slug}
                onChange={(event) => {
                  setSlugLocked(true)
                  setForm({ ...form, slug: event.target.value })
                }}
                placeholder="slug"
              />
            </label>
          ) : null}
          <div>
            <span className="admin-label">Текст</span>
            <RichEditor
              editorKey={`${form.id || 'new'}-${lang}-${editorReset}`}
              value={contentValue('body')}
              onChange={(body) => setContent('body', body)}
            />
          </div>
          <label>
            Краткое описание (анонс)
            <textarea
              value={contentValue('excerpt')}
              onChange={(event) => setContent('excerpt', event.target.value)}
            />
          </label>
          {lang !== 'ro' &&
          (form.translations?.[lang]?.title ||
            form.translations?.[lang]?.excerpt ||
            form.translations?.[lang]?.body) ? (
            <button
              className="cta subtle"
              type="button"
              onClick={() => removeTranslation(lang)}
            >
              Удалить перевод {lang.toUpperCase()}
            </button>
          ) : null}
        </div>
        <aside className="wp-side">
          <div className="wp-box">
            <h2>Публикация</h2>
            <label>
              Статус
              <select
                value={form.status}
                onChange={(event) =>
                  setForm({ ...form, status: event.target.value as SiteNews['status'] })
                }
              >
                <option value="draft">Черновик</option>
                <option value="published">Опубликовано</option>
              </select>
            </label>
            <label>
              Дата события / публикации
              <input
                type="date"
                value={form.date}
                onChange={(event) => setForm({ ...form, date: event.target.value })}
                required
              />
              <span className="lang-hint">
                Укажите дату, когда произошло событие — по ней сортируется лента и показывается
                запись, а не по дате заполнения.
              </span>
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={form.featured === true}
                onChange={(event) => setForm({ ...form, featured: event.target.checked })}
              />
              Главная новость (featured)
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={form.pinned === true}
                onChange={(event) => setForm({ ...form, pinned: event.target.checked })}
              />
              Закрепить вверху архива
            </label>
            <div className="admin-actions">
              <button className="cta ghost" type="button" onClick={() => void persist('draft')}>
                В черновик
              </button>
              <button className="cta primary" type="submit">
                {form.status === 'published' || form.id ? 'Сохранить' : 'Опубликовать'}
              </button>
            </div>
          </div>
          <div className="wp-box">
            <h2>Обложка</h2>
            <MediaField
              label="Изображение записи"
              value={form.image ?? ''}
              onChange={(image) => setForm({ ...form, image })}
            />
            <label>
              Alt-текст изображения
              <input
                value={form.imageAlt ?? ''}
                onChange={(event) => setForm({ ...form, imageAlt: event.target.value })}
                placeholder="Описание фото"
              />
            </label>
          </div>
          <div className="wp-box">
            <h2>Видео</h2>
            <label>
              Ссылка или embed-код (Facebook, Instagram, YouTube)
              <textarea
                rows={3}
                value={form.videoUrl ?? ''}
                onChange={(event) => setForm({ ...form, videoUrl: event.target.value })}
                placeholder={'https://www.facebook.com/reel/… или <iframe …>'}
              />
            </label>
            <p className="muted">
              Если заполнено — видео показывается вверху статьи вместо обложки, обложку можно не
              загружать.
            </p>
          </div>
          <div className="wp-box">
            <h2>Свойства</h2>
            <label>
              Рубрика
              <select
                value={form.category ?? ''}
                onChange={(event) => setForm({ ...form, category: event.target.value })}
              >
                <option value="">—</option>
                {NEWS_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat] ?? cat}
                  </option>
                ))}
                {form.category && !isNewsCategory(form.category) ? (
                  <option value={form.category}>{form.category}</option>
                ) : null}
              </select>
            </label>
            <label>
              Источник / Facebook
              <input
                value={form.sourceUrl ?? ''}
                onChange={(event) => setForm({ ...form, sourceUrl: event.target.value })}
                placeholder="https://"
              />
            </label>
          </div>
          <div className="wp-box">
            <h2>SEO</h2>
            <label>
              SEO title
              <input
                value={form.seoTitle ?? ''}
                onChange={(event) => setForm({ ...form, seoTitle: event.target.value })}
                placeholder="По умолчанию — заголовок"
              />
            </label>
            <label>
              SEO description
              <textarea
                rows={3}
                value={form.seoDesc ?? ''}
                onChange={(event) => setForm({ ...form, seoDesc: event.target.value })}
                placeholder="По умолчанию — анонс"
              />
            </label>
          </div>
        </aside>
      </form>
    </>
  )
}
