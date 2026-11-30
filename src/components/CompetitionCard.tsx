import { Link } from 'react-router-dom'
import MediaImage from './MediaImage'
import StatusChip from './StatusChip'
import { tournamentDates, tournamentStatus, type SiteTournament } from '../data/site'
import { useI18n } from '../i18n/useI18n'

export default function CompetitionCard({ row }: { row: SiteTournament }) {
  const { locale, t } = useI18n()
  const status = tournamentStatus(row)

  return (
    <article className="comp-card">
      <Link to={`/competitions/${row.id}`} className="comp-card-link">
        <MediaImage src={row.image} alt={row.name} ratio="wide" />
        <div className="comp-card-body">
          <div className="comp-card-top">
            <StatusChip status={status} />
            <time dateTime={row.dateStart}>{tournamentDates(row, locale)}</time>
          </div>
          <h3>{row.name}</h3>
          {row.place ? <p className="comp-place">{row.place}</p> : null}
          <span className="news-card-more">{t.competitions.details}</span>
        </div>
      </Link>
      {row.registrationHref && status !== 'completed' ? (
        <a className="cta subtle comp-card-cta" href={row.registrationHref} target="_blank" rel="noreferrer">
          {t.competitions.register}
        </a>
      ) : null}
    </article>
  )
}
