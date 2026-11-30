import { NavLink } from 'react-router-dom'
import CompetitionCard from '../components/CompetitionCard'
import EmptyState from '../components/EmptyState'
import PageHero from '../components/PageHero'
import PageShell from '../components/PageShell'
import Subnav from '../components/Subnav'
import { useSite } from '../content/useSite'
import { pastTournaments, tournamentDates, tournamentStatus, upcomingTournaments } from '../data/site'
import { useI18n } from '../i18n/useI18n'
import { usePageMeta } from '../seo'
import StatusChip from '../components/StatusChip'
import { Link } from 'react-router-dom'

export default function Competitions() {
  const { locale, t } = useI18n()
  const { site } = useSite()
  const c = t.competitions
  usePageMeta({ title: c.calendarTitle, description: c.calendarLede })
  const rows = upcomingTournaments(site.tournaments)
  const past = pastTournaments(site.tournaments).slice(0, 6)

  return (
    <PageShell>
      <PageHero
        kicker={c.kicker}
        title={c.calendarTitle}
        lede={c.calendarLede}
        crumbs={[{ label: t.nav.competitions }, { label: c.calendarTitle }]}
      />

      <Subnav label={c.subnavLabel}>
        <NavLink to="/competitions" end>
          {t.nav.calendar}
        </NavLink>
        <NavLink to="/competitions/rules">{t.nav.rules}</NavLink>
        <NavLink to="/competitions/results">{t.nav.results}</NavLink>
      </Subnav>

      <div className="page-body page-body-wide">
        {rows.length === 0 ? (
          <EmptyState title={c.emptyTitle}>{c.emptyBody}</EmptyState>
        ) : (
          <div className="comp-grid">
            {rows.map((row) => (
              <CompetitionCard key={row.id} row={row} />
            ))}
          </div>
        )}

        {past.length > 0 ? (
          <section className="past-block" aria-labelledby="past-title">
            <h2 id="past-title">{c.pastTitle}</h2>
            <ul className="result-rows">
              {past.map((row) => (
                <li key={row.id}>
                  <StatusChip status={tournamentStatus(row)} />
                  <div>
                    <strong>
                      <Link to={`/competitions/${row.id}`}>{row.name}</Link>
                    </strong>
                    <span className="muted">{tournamentDates(row, locale)}</span>
                  </div>
                  {row.resultsHref ? (
                    <a className="doc-open" href={row.resultsHref} target="_blank" rel="noreferrer" aria-label={c.colResults}>
                      ↗
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </PageShell>
  )
}
