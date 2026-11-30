import { Link, NavLink } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import PageHero from '../components/PageHero'
import PageShell from '../components/PageShell'
import StatusChip from '../components/StatusChip'
import Subnav from '../components/Subnav'
import { useSite } from '../content/useSite'
import { tournamentDates, tournamentStatus } from '../data/site'
import { useI18n } from '../i18n/useI18n'
import { usePageMeta } from '../seo'

export default function CompetitionResults() {
  const { locale, t } = useI18n()
  const { site } = useSite()
  const c = t.competitions
  usePageMeta({ title: c.resultsTitle, description: c.resultsLede })
  const rows = site.tournaments.filter((row) => row.resultsHref)

  return (
    <PageShell>
      <PageHero
        kicker={c.kicker}
        title={c.resultsTitle}
        lede={c.resultsLede}
        crumbs={[{ to: '/competitions', label: t.nav.competitions }, { label: c.resultsTitle }]}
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
          <EmptyState title={c.resultsEmptyTitle}>{c.resultsEmptyBody}</EmptyState>
        ) : (
          <ul className="result-rows">
            {rows.map((row) => (
              <li key={row.id}>
                <StatusChip status={tournamentStatus(row)} />
                <div>
                  <strong>
                    <a href={row.resultsHref} target="_blank" rel="noreferrer">
                      {row.name}
                    </a>
                  </strong>
                  <span className="muted">{tournamentDates(row, locale)}</span>
                </div>
                <Link className="doc-open" to={`/competitions/${row.id}`} aria-label={c.details}>
                  →
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </PageShell>
  )
}
