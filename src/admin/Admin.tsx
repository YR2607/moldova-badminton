import { useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useSite } from '../content/useSite'
import type { SiteClub, SiteData } from '../data/site'
import { newId } from '../data/site'
import './Admin.css'
import AboutTab from './AboutTab'
import { SaveError } from '../content/SaveError'
import { confirmDelete } from './confirmDelete'
import CompetitionsTab from './CompetitionsTab'
import ContactTab from './ContactTab'
import DocumentsTab from './DocumentsTab'
import ExternalTab from './ExternalTab'
import IntlEventsTab from './IntlEventsTab'
import NewsTab from './NewsTab'
import SeoTab from './SeoTab'
import TeamTab from './TeamTab'

const TAB_GROUPS = [
  {
    label: 'Контент',
    items: [
      { id: 'news', label: 'Новости' },
      { id: 'external', label: 'Внешние источники' },
      { id: 'competitions', label: 'Соревнования' },
      { id: 'intl', label: 'Международные' },
      { id: 'team', label: 'Сборная' },
      { id: 'clubs', label: 'Клубы' },
      { id: 'documents', label: 'Документы' },
    ],
  },
  {
    label: 'Сайт',
    items: [
      { id: 'about', label: 'О федерации' },
      { id: 'contact', label: 'Контакт' },
      { id: 'seo', label: 'SEO' },
    ],
  },
] as const

type TabId = (typeof TAB_GROUPS)[number]['items'][number]['id']

export default function Admin() {
  const { site, save, reload, loading, failed, isAdmin, version } = useSite()
  const [tab, setTab] = useState<TabId>('news')
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const [user, setUser] = useState('')
  const [loginPassword, setLoginPassword] = useState('')

  async function handleLogin(event: FormEvent) {
    event.preventDefault()
    setError('')
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user, password: loginPassword }),
    })
    if (!response.ok) {
      setError(
        response.status === 429
          ? 'Слишком много попыток. Подождите 15 минут.'
          : 'Неверный логин или пароль',
      )
      return
    }
    setLoginPassword('')
    await reload()
  }

  async function persist(next: SiteData) {
    setError('')
    setOk('')
    try {
      await save(next)
      setOk('Сохранено')
    } catch (err) {
      const status = err instanceof SaveError ? err.status : 0
      setError(
        status === 409
          ? 'Не сохранено: данные уже изменились (другая вкладка). Скопируйте свой текст и обновите страницу.'
          : status === 401
            ? 'Сессия истекла. Войдите снова в другой вкладке и сохраните ещё раз.'
            : 'Не удалось сохранить',
      )
      // Keep the form filled: callers reset it only after a successful save.
      throw err
    }
  }

  async function logout() {
    await fetch('/api/logout', { method: 'POST' })
    setUser('')
    await reload()
  }

  if (loading || failed) {
    return (
      <div className="admin">
        <div className="admin-login">
          <h1>Админка MBF</h1>
          {failed ? (
            <>
              <p className="admin-error">Не удалось загрузить данные сайта. Редактирование отключено.</p>
              <button className="cta primary" type="button" onClick={() => void reload()}>
                Повторить
              </button>
            </>
          ) : (
            <p>Загрузка…</p>
          )}
        </div>
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <div className="admin">
        <form className="admin-login" onSubmit={handleLogin}>
          <img className="admin-login-logo" src="/federation-mark-hi.png" alt="" width={160} height={105} />
          <h1>Админка MBF</h1>
          <label>
            Логин
            <input
              value={user}
              onChange={(event) => setUser(event.target.value)}
              autoComplete="username"
              autoFocus
            />
          </label>
          <label>
            Пароль
            <input
              type="password"
              value={loginPassword}
              onChange={(event) => setLoginPassword(event.target.value)}
              autoComplete="current-password"
            />
          </label>
          {error ? <p className="admin-error">{error}</p> : null}
          <button className="cta primary" type="submit">
            Войти
          </button>
        </form>
      </div>
    )
  }

  return (
    <div className="admin">
      <header className="admin-top">
        <strong className="admin-brand">
          <img src="/federation-mark-hi.png" alt="" width={28} height={28} />
          Админка MBF
        </strong>
        <span>
          <Link to="/">На сайт</Link>
          {' · '}
          <button type="button" onClick={() => void logout()}>
            Выйти
          </button>
        </span>
      </header>
      <div className="admin-shell">
        <nav className="admin-nav">
          {TAB_GROUPS.map((group) => (
            <div className="admin-nav-group" key={group.label}>
              <p className="admin-nav-label">{group.label}</p>
              {group.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={tab === item.id ? 'active' : undefined}
                  onClick={() => {
                    setTab(item.id)
                    setOk('')
                    setError('')
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <main key={version} className={`admin-main${tab === 'news' ? ' admin-main-wide' : ''}`}>
          {error ? <p className="admin-error">{error}</p> : null}
          {ok ? <p className="admin-ok">{ok}</p> : null}
          {tab === 'about' ? <AboutTab site={site} onSave={persist} /> : null}
          {tab === 'contact' ? <ContactTab site={site} onSave={persist} /> : null}
          {tab === 'documents' ? (
            <DocumentsTab site={site} onSave={persist} />
          ) : null}
          {tab === 'news' ? <NewsTab site={site} onSave={persist} /> : null}
          {tab === 'external' ? <ExternalTab site={site} onSave={persist} /> : null}
          {tab === 'clubs' ? <ClubsTab site={site} onSave={persist} /> : null}
          {tab === 'competitions' ? (
            <CompetitionsTab site={site} onSave={persist} />
          ) : null}
          {tab === 'intl' ? <IntlEventsTab site={site} onSave={persist} /> : null}
          {tab === 'team' ? <TeamTab site={site} onSave={persist} /> : null}
          {tab === 'seo' ? <SeoTab /> : null}
        </main>
      </div>
    </div>
  )
}

function ClubsTab({
  site,
  onSave,
}: {
  site: SiteData
  onSave: (site: SiteData) => Promise<void>
}) {
  const empty = useMemo<SiteClub>(
    () => ({ id: '', name: '', city: '', hall: '', contact: '' }),
    [],
  )
  const [form, setForm] = useState<SiteClub>(empty)

  function submit(event: FormEvent) {
    event.preventDefault()
    const item: SiteClub = { ...form, id: form.id || newId() }
    const clubs = form.id
      ? site.clubs.map((club) => (club.id === form.id ? item : club))
      : [item, ...site.clubs]
    void onSave({ ...site, clubs }).then(() => setForm(empty))
  }

  return (
    <>
      <h1>Клубы</h1>
      <form className="admin-form" onSubmit={submit}>
        <label>
          Название
          <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
        </label>
        <label>
          Город
          <input value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} />
        </label>
        <label>
          Зал
          <input value={form.hall} onChange={(event) => setForm({ ...form, hall: event.target.value })} />
        </label>
        <label>
          Контакт
          <input
            value={form.contact}
            onChange={(event) => setForm({ ...form, contact: event.target.value })}
          />
        </label>
        <div className="admin-actions">
          <button className="cta primary" type="submit">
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
            <th>Клуб</th>
            <th>Город</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {site.clubs.map((club) => (
            <tr key={club.id}>
              <td>{club.name}</td>
              <td>{club.city}</td>
              <td>
                <button type="button" onClick={() => setForm(club)}>
                  Изменить
                </button>
                <button
                  type="button"
                  onClick={() =>
                    confirmDelete(club.name) &&
                    void onSave({
                      ...site,
                      clubs: site.clubs.filter((item) => item.id !== club.id),
                    })
                  }
                >
                  Удалить
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
