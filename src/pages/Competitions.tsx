import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import CompetitionCard from '../components/CompetitionCard'
import EmptyState from '../components/EmptyState'
import PageHero from '../components/PageHero'
import PageShell from '../components/PageShell'
import Subnav from '../components/Subnav'
import { useSite } from '../content/useSite'
import {
  externalEventStatus,
  pastTournaments,
  sortedExternalEvents,
  tournamentDates,
  tournamentStatus,
  upcomingTournaments,
} from '../data/site'
import { useI18n } from '../i18n/useI18n'
import { usePageMeta } from '../seo'
import StatusChip from '../components/StatusChip'
import { Link } from 'react-router-dom'

function fmtRange(start: string, end: string | undefined, locale: string): string {
  const fmt = (iso: string) => {
    const d = new Date(`${iso}T00:00:00`)
    if (Number.isNaN(d.getTime())) return iso
    return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' }).format(d)
  }
  return end && end !== start ? `${fmt(start)} – ${fmt(end)}` : fmt(start)
}

export default function Competitions() {
  const { locale, t } = useI18n()
  const { site } = useSite()
  const c = t.competitions
  usePageMeta({ title: c.calendarTitle, description: c.calendarLede })
  const rows = upcomingTournaments(site.tournaments)
  const past = pastTournaments(site.tournaments).slice(0, 6)
  const intlAll = sortedExternalEvents(site.externalEvents)
  const intlFuture = intlAll.filter((row) => externalEventStatus(row) !== 'completed')
  const intlPast = intlAll
    .filter((row) => externalEventStatus(row) === 'completed')
    .sort((a, b) => (b.dateStart || '').localeCompare(a.dateStart || ''))
  const [intlExpanded, setIntlExpanded] = useState(false)
  const intlEvents = intlExpanded
    ? [...intlFuture, ...intlPast]
    : [...intlFuture, ...intlPast.slice(0, 8)]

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

        {intlEvents.length > 0 ? (
          <section className="past-block intl-block" aria-labelledby="intl-title">
            <h2 id="intl-title">{c.intlTitle}</h2>
            <p className="muted intl-lede">
              {c.intlLede}{' '}
              <a href="https://badmintoneurope.com/web/corporate/calendar" target="_blank" rel="noreferrer">
                Badminton Europe
              </a>
              {' · '}
              <a href="https://corporate.bwfbadminton.com/events/calendar/2027/all/0/-1/" target="_blank" rel="noreferrer">
                BWF
              </a>
            </p>
            <ul className="result-rows">
              {intlEvents.map((row) => {
                const status = externalEventStatus(row)
                const inner = (
                  <>
                    <span className={`evt-src evt-src-${row.source}`}>{row.source.toUpperCase()}</span>
                    <div>
                      <strong>{row.name}</strong>
                      <span className="muted">
                        {fmtRange(row.dateStart, row.dateEnd, locale)}
                        {row.place ? ` · ${row.place}` : ''}
                        {row.level ? ` · ${row.level}` : ''}
                      </span>
                    </div>
                    {status !== 'completed' ? <StatusChip status={status} /> : <span />}
                  </>
                )
                return (
                  <li key={row.id} className={status === 'completed' ? 'intl-past' : undefined}>
                    {row.url ? (
                      <a className="intl-row" href={row.url} target="_blank" rel="noreferrer">
                        {inner}
                      </a>
                    ) : (
                      <div className="intl-row">{inner}</div>
                    )}
                  </li>
                )
              })}
            </ul>
            {!intlExpanded && intlPast.length > 8 ? (
              <button type="button" className="intl-more" onClick={() => setIntlExpanded(true)}>
                {c.intlMore} ({intlPast.length - 8})
              </button>
            ) : null}
          </section>
        ) : null}
      </div>
    </PageShell>
  )
}
