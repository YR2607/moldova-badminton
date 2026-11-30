import { NavLink } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import PageHero from '../components/PageHero'
import PageShell from '../components/PageShell'
import Subnav from '../components/Subnav'
import { useSite } from '../content/useSite'
import { pickLocalized, tournamentDates } from '../data/site'
import { useI18n } from '../i18n/useI18n'
import { usePageMeta } from '../seo'

export default function CompetitionRules() {
  const { locale, t } = useI18n()
  const { site } = useSite()
  const c = t.competitions
  usePageMeta({ title: c.rulesTitle, description: c.rulesLede })
  const general = site.generalRules.filter((doc) => doc.href)
  const rows = site.tournaments.filter((row) => row.rulesHref)

  return (
    <PageShell>
      <PageHero
        kicker={c.kicker}
        title={c.rulesTitle}
        lede={c.rulesLede}
        crumbs={[{ to: '/competitions', label: t.nav.competitions }, { label: c.rulesTitle }]}
      />

      <Subnav label={c.subnavLabel}>
        <NavLink to="/competitions" end>
          {t.nav.calendar}
        </NavLink>
        <NavLink to="/competitions/rules">{t.nav.rules}</NavLink>
        <NavLink to="/competitions/results">{t.nav.results}</NavLink>
      </Subnav>

      <div className="page-body page-body-wide">
        {general.length === 0 && rows.length === 0 ? (
          <EmptyState title={c.rulesEmptyTitle}>{c.rulesEmptyBody}</EmptyState>
        ) : (
          <>
            {general.length > 0 ? (
              <>
                <h2 className="list-heading">{c.generalRules}</h2>
                <ul className="result-rows">
                  {general.map((doc) => (
                    <li key={doc.id}>
                      <div>
                        <strong>
                          <a href={doc.href} target="_blank" rel="noreferrer">
                            {pickLocalized(doc.title, locale)}
                          </a>
                        </strong>
                      </div>
                      <a className="doc-open" href={doc.href} target="_blank" rel="noreferrer" aria-label={t.documents.open}>
                        ↗
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
            {rows.length > 0 ? (
              <>
                <h2 className="list-heading">{c.tournamentRules}</h2>
                <ul className="result-rows">
                  {rows.map((row) => (
                    <li key={row.id}>
                      <div>
                        <strong>
                          <a href={row.rulesHref} target="_blank" rel="noreferrer">
                            {row.name}
                          </a>
                        </strong>
                        <span className="muted">{tournamentDates(row, locale)}</span>
                      </div>
                      <a className="doc-open" href={row.rulesHref} target="_blank" rel="noreferrer" aria-label={t.documents.open}>
                        ↗
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </>
        )}
      </div>
    </PageShell>
  )
}
