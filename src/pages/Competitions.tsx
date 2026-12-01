import { NavLink, Link } from 'react-router-dom'
import CompetitionCard from '../components/CompetitionCard'
import EmptyState from '../components/EmptyState'
import PageHero from '../components/PageHero'
import PageShell from '../components/PageShell'
import StatusChip from '../components/StatusChip'
import Subnav from '../components/Subnav'
import { useSite } from '../content/useSite'
import {
  externalEventStatus,
  pastTournaments,
  sortedExternalEvents,
  tournamentDates,
  tournamentStatus,
  upcomingTournaments,
  type SiteExternalEvent,
} from '../data/site'
import { useI18n } from '../i18n/useI18n'
import { usePageMeta } from '../seo'

function fmtRange(start: string, end: string | undefined, locale: string): string {
  const fmt = (iso: string) => {
    const d = new Date(`${iso}T00:00:00`)
    if (Number.isNaN(d.getTime())) return iso
    return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' }).format(d)
  }
  return end && end !== start ? `${fmt(start)} – ${fmt(end)}` : fmt(start)
}

function monthKey(iso: string): string {
  return (iso || '').slice(0, 7)
}

function monthLabel(key: string, locale: string): string {
  const d = new Date(`${key}-01T00:00:00`)
  if (Number.isNaN(d.getTime())) return key
  const label = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(d)
  return label.charAt(0).toUpperCase() + label.slice(1)
}

function IntlRow({ row, locale }: { row: SiteExternalEvent; locale: string }) {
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
      <StatusChip status={status} />
    </>
  )
  return (
    <li>
      {row.url ? (
        <a className="intl-row" href={row.url} target="_blank" rel="noreferrer">
          {inner}
        </a>
      ) : (
        <div className="intl-row">{inner}</div>
      )}
    </li>
  )
}

export default function Competitions() {
  const { locale, t } = useI18n()
  const { site } = useSite()
  const c = t.competitions
  usePageMeta({ title: c.calendarTitle, description: c.calendarLede })
  const rows = upcomingTournaments(site.tournaments)
  const past = pastTournaments(site.tournaments).slice(0, 6)

  const intlFuture = sortedExternalEvents(site.externalEvents).filter(
    (row) => externalEventStatus(row) !== 'completed',
  )
  const months: Array<{ key: string; events: SiteExternalEvent[] }> = []
  for (const row of intlFuture) {
    const key = monthKey(row.dateStart)
    const last = months[months.length - 1]
    if (last && last.key === key) last.events.push(row)
    else months.push({ key, events: [row] })
  }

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
        <NavLink to="/competitions/results">{t.nav.results}</NavLink>
      </Subnav>

      <div className="page-body page-body-wide">
        {months.length > 0 ? (
          <section className="intl-block" aria-labelledby="intl-title">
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
            {months.map((month) => (
              <div className="intl-month" key={month.key}>
                <h3 className="intl-month-title">{monthLabel(month.key, locale)}</h3>
                <ul className="result-rows">
                  {month.events.map((row) => (
                    <IntlRow key={row.id} row={row} locale={locale} />
                  ))}
                </ul>
              </div>
            ))}
          </section>
        ) : null}

        <section aria-labelledby="national-title">
          <h2 id="national-title">{c.nationalTitle}</h2>
          {rows.length === 0 ? (
            <EmptyState title={c.emptyTitle}>{c.emptyBody}</EmptyState>
          ) : (
            <div className="comp-grid">
              {rows.map((row) => (
                <CompetitionCard key={row.id} row={row} />
              ))}
            </div>
          )}
        </section>

        {past.length > 0 ? (
          <section className="past-block" aria-labelledby="past-title">
            <h2 id="past-title">{c.pastTitle}</h2>
            <ul className="result-rows">
              {past.map((row) => (
                <li key={row.id}>
                  <StatusChip status={tournamentStatus(row)} />
                  <div>
                    <strong>
                      {row.resultsHref ? (
                        <a href={row.resultsHref} target="_blank" rel="noreferrer">
                          {row.name}
                        </a>
                      ) : (
                        <Link to={`/competitions/${row.id}`}>{row.name}</Link>
                      )}
                    </strong>
                    <span className="muted">{tournamentDates(row, locale)}</span>
                  </div>
                  <Link className="doc-open" to={`/competitions/${row.id}`} aria-label={c.details}>
                    →
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </PageShell>
  )
}
