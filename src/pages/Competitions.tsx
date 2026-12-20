import { useState } from 'react'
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

function monthLabel(key: string, locale: string, short = false): string {
  const d = new Date(`${key}-01T00:00:00`)
  if (Number.isNaN(d.getTime())) return key
  const label = new Intl.DateTimeFormat(locale, {
    month: short ? 'short' : 'long',
    year: short ? '2-digit' : 'numeric',
  }).format(d)
  return label.charAt(0).toUpperCase() + label.slice(1)
}

function IntlRow({ row, locale }: { row: SiteExternalEvent; locale: string }) {
  const status = externalEventStatus(row)
  const inner = (
    <>
      <div>
        <strong>{row.name}</strong>
        <span className="muted">
          {fmtRange(row.dateStart, row.dateEnd, locale)}
          {row.place ? ` · ${row.place}` : ''}
          {row.level ? ` · ${row.level}` : ''}
        </span>
      </div>
      <StatusChip status={status} name={row.name} />
    </>
  )
  return (
    <li>
      {row.url ? (
        <a className={`intl-row intl-row-${row.source}`} href={row.url} target="_blank" rel="noreferrer">
          {inner}
        </a>
      ) : (
        <div className={`intl-row intl-row-${row.source}`}>{inner}</div>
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

  const [activeMonth, setActiveMonth] = useState<string>('')
  const currentKey = activeMonth && months.some((m) => m.key === activeMonth) ? activeMonth : (months[0]?.key ?? '')
  const current = months.find((m) => m.key === currentKey)
  const currentIndex = months.findIndex((m) => m.key === currentKey)
  const becEvents = (current?.events ?? []).filter((row) => row.source === 'bec')
  const bwfEvents = (current?.events ?? []).filter((row) => row.source === 'bwf')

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

            <div className="intl-monthnav" role="tablist" aria-label={c.intlTitle}>
              <button
                type="button"
                className="intl-nav-arrow"
                disabled={currentIndex <= 0}
                onClick={() => setActiveMonth(months[currentIndex - 1]?.key ?? '')}
                aria-label="←"
              >
                ←
              </button>
              <div className="intl-months">
                {months.map((month) => (
                  <button
                    key={month.key}
                    type="button"
                    role="tab"
                    aria-selected={month.key === currentKey}
                    className={`intl-month-pill${month.key === currentKey ? ' is-active' : ''}`}
                    onClick={() => setActiveMonth(month.key)}
                  >
                    {monthLabel(month.key, locale, true)}
                    <span className="intl-month-count">{month.events.length}</span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="intl-nav-arrow"
                disabled={currentIndex >= months.length - 1}
                onClick={() => setActiveMonth(months[currentIndex + 1]?.key ?? '')}
                aria-label="→"
              >
                →
              </button>
            </div>

            {current ? (
              <div className="intl-month-view">
                <h3 className="intl-month-title">{monthLabel(current.key, locale)}</h3>

                {becEvents.length > 0 ? (
                  <div className="intl-group">
                    <h4 className="intl-group-title intl-group-bec">
                      <span className="intl-group-dot" aria-hidden="true" />
                      Badminton Europe
                      <span className="intl-group-count">{becEvents.length}</span>
                    </h4>
                    <ul className="result-rows">
                      {becEvents.map((row) => (
                        <IntlRow key={row.id} row={row} locale={locale} />
                      ))}
                    </ul>
                  </div>
                ) : null}

                {bwfEvents.length > 0 ? (
                  <div className="intl-group">
                    <h4 className="intl-group-title intl-group-bwf">
                      <span className="intl-group-dot" aria-hidden="true" />
                      BWF — {c.intlBwfSuffix}
                      <span className="intl-group-count">{bwfEvents.length}</span>
                    </h4>
                    <ul className="result-rows">
                      {bwfEvents.map((row) => (
                        <IntlRow key={row.id} row={row} locale={locale} />
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            ) : null}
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
                  <StatusChip status={tournamentStatus(row)} name={row.name} />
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
