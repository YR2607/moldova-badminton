import { Link } from 'react-router-dom'
import MediaImage from './MediaImage'
import StatusChip from './StatusChip'
import { isCancelledName, tournamentDates, tournamentStatus, type SiteTournament } from '../data/site'
import { useI18n } from '../i18n/useI18n'

export default function CompetitionCard({ row }: { row: SiteTournament }) {
  const { locale, t } = useI18n()
  const status = tournamentStatus(row)

  const parse = (iso?: string) => {
    if (!iso) return null
    const d = new Date(`${iso.slice(0, 10)}T00:00:00`)
    return Number.isNaN(d.getTime()) ? null : d
  }
  const start = parse(row.dateStart)
  const end = parse(row.dateEnd)
  const dateDay = start
    ? end && end.getTime() !== start.getTime()
      ? `${start.getDate()}–${end.getDate()}`
      : `${start.getDate()}`
    : ''
  const dateMon = start
    ? `${new Intl.DateTimeFormat(locale, { month: 'short' }).format(start).replace('.', '')}${
        start.getFullYear() !== new Date().getFullYear() ? ` ${start.getFullYear()}` : ''
      }`
    : ''

  return (
    <article className={`comp-card comp-card-${status}`}>
      <Link to={`/competitions/${row.id}`} className="comp-card-link">
        <div className="comp-media">
          <MediaImage src={row.image} alt={row.name} ratio="wide" />
          {start ? (
            <div className="comp-date" aria-hidden="true">
              <b>{dateDay}</b>
              <span>{dateMon}</span>
            </div>
          ) : null}
          <StatusChip status={status} name={row.name} />
        </div>
        <div className="comp-card-body">
          <h3>{row.name}</h3>
          <p className="comp-meta">
            <time dateTime={row.dateStart}>{tournamentDates(row, locale)}</time>
            {row.place ? ` · ${row.place}` : ''}
          </p>
          <span className="news-card-more">{t.competitions.details}</span>
        </div>
      </Link>
      {row.registrationHref && status !== 'completed' && !isCancelledName(row.name) ? (
        <a className="cta subtle comp-card-cta" href={row.registrationHref} target="_blank" rel="noreferrer">
          {t.competitions.register}
        </a>
      ) : null}
    </article>
  )
}
