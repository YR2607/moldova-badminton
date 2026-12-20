import { confirmDelete } from './confirmDelete'
import { useState, type FormEvent } from 'react'
import type { Localized, SiteAbout, SiteActivity, SiteData, SiteLeader } from '../data/site'
import { newId } from '../data/site'
import MediaField from './MediaField'

type Props = {
  site: SiteData
  onSave: (site: SiteData) => Promise<void>
}

const LANGS = ['ro', 'ru', 'en'] as const

function TextField({
  label,
  value,
  onChange,
  textarea = false,
}: {
  label: string
  value: Localized
  onChange: (next: Localized) => void
  textarea?: boolean
}) {
  return (
    <div className="admin-locfield">
      <span className="admin-label">{label}</span>
      <div className="admin-locfield-grid">
        {LANGS.map((code) => (
          <label key={code}>
            {code.toUpperCase()}
            {textarea ? (
              <textarea
                value={value[code] ?? ''}
                onChange={(event) => onChange({ ...value, [code]: event.target.value })}
              />
            ) : (
              <input
                value={value[code] ?? ''}
                onChange={(event) => onChange({ ...value, [code]: event.target.value })}
              />
            )}
          </label>
        ))}
      </div>
    </div>
  )
}

const emptyLocalized3 = (): Localized => ({ ro: '', ru: '', en: '' })

const emptyLeader = (): SiteLeader => ({
  id: '',
  name: '',
  role: emptyLocalized3(),
  photo: '',
})

export default function AboutTab({ site, onSave }: Props) {
  const [about, setAbout] = useState<SiteAbout>(site.about)
  const [leader, setLeader] = useState<SiteLeader>(emptyLeader)

  function saveAbout(next: SiteAbout) {
    setAbout(next)
    return onSave({ ...site, about: next })
  }

  function submitTexts(event: FormEvent) {
    event.preventDefault()
    void saveAbout(about)
  }

  function addActivity() {
    const item: SiteActivity = { id: newId(), text: { ro: '', ru: '' } }
    setAbout({ ...about, activities: [...about.activities, item] })
  }

  function submitLeader(event: FormEvent) {
    event.preventDefault()
    const item: SiteLeader = {
      ...leader,
      id: leader.id || newId(),
      name: leader.name.trim(),
      photo: leader.photo || undefined,
    }
    const leadership = leader.id
      ? about.leadership.map((entry) => (entry.id === leader.id ? item : entry))
      : [...about.leadership, item]
    void saveAbout({ ...about, leadership }).then(() => setLeader(emptyLeader()))
  }

  return (
    <>
      <h1>О федерации</h1>
      <form className="admin-form" onSubmit={submitTexts}>
        <TextField
          label="Заголовок"
          value={about.title}
          onChange={(value) => setAbout({ ...about, title: value })}
        />
        <TextField
          label="Кратко"
          textarea
          value={about.lede}
          onChange={(value) => setAbout({ ...about, lede: value })}
        />
        <TextField
          label="Текст страницы"
          textarea
          value={about.intro}
          onChange={(value) => setAbout({ ...about, intro: value })}
        />
        <TextField
          label="Заголовок блока «деятельность»"
          value={about.activitiesTitle}
          onChange={(value) => setAbout({ ...about, activitiesTitle: value })}
        />

        <fieldset className="admin-fieldset">
          <legend>Чем занимаемся</legend>
          {about.activities.map((item, index) => (
            <div className="admin-row admin-row-3" key={item.id}>
              <input
                value={item.text.ro}
                placeholder="RO"
                onChange={(event) =>
                  setAbout({
                    ...about,
                    activities: about.activities.map((row, i) =>
                      i === index
                        ? { ...row, text: { ...row.text, ro: event.target.value } }
                        : row,
                    ),
                  })
                }
              />
              <input
                value={item.text.ru}
                placeholder="RU"
                onChange={(event) =>
                  setAbout({
                    ...about,
                    activities: about.activities.map((row, i) =>
                      i === index
                        ? { ...row, text: { ...row.text, ru: event.target.value } }
                        : row,
                    ),
                  })
                }
              />
              <input
                value={item.text.en ?? ''}
                placeholder="EN"
                onChange={(event) =>
                  setAbout({
                    ...about,
                    activities: about.activities.map((row, i) =>
                      i === index
                        ? { ...row, text: { ...row.text, en: event.target.value } }
                        : row,
                    ),
                  })
                }
              />
              <button
                type="button"
                onClick={() =>
                  setAbout({
                    ...about,
                    activities: about.activities.filter((_, i) => i !== index),
                  })
                }
              >
                Убрать
              </button>
            </div>
          ))}
          <button type="button" onClick={addActivity}>
            + пункт
          </button>
        </fieldset>

        <TextField
          label="Заголовок «руководство»"
          value={about.leadershipTitle}
          onChange={(value) => setAbout({ ...about, leadershipTitle: value })}
        />
        <div className="admin-actions">
          <button className="cta primary" type="submit">
            Сохранить тексты
          </button>
        </div>
      </form>

      <h2 className="admin-sub">Руководство</h2>
      <form className="admin-form" onSubmit={submitLeader}>
        <label>
          Имя
          <input
            value={leader.name}
            onChange={(event) => setLeader({ ...leader, name: event.target.value })}
            required
          />
        </label>
        <TextField
          label="Должность"
          value={leader.role}
          onChange={(value) => setLeader({ ...leader, role: value })}
        />
        <MediaField
          label="Фото"
          value={leader.photo ?? ''}
          onChange={(photo) => setLeader({ ...leader, photo })}
        />
        <div className="admin-actions">
          <button className="cta primary" type="submit">
            {leader.id ? 'Сохранить' : 'Добавить'}
          </button>
          {leader.id ? (
            <button className="cta ghost" type="button" onClick={() => setLeader(emptyLeader())}>
              Отмена
            </button>
          ) : null}
        </div>
      </form>
      <table className="admin-table">
        <thead>
          <tr>
            <th>Имя</th>
            <th>Должность</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {about.leadership.map((item) => (
            <tr key={item.id}>
              <td>{item.name}</td>
              <td>{item.role.ru || item.role.ro}</td>
              <td>
                <button type="button" onClick={() => setLeader({ ...item, photo: item.photo ?? '' })}>
                  Изменить
                </button>
                <button
                  type="button"
                  onClick={() =>
                    confirmDelete(item.name) &&
                    void saveAbout({
                      ...about,
                      leadership: about.leadership.filter((entry) => entry.id !== item.id),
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
