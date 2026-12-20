import { Navigate, NavLink, useParams } from 'react-router-dom'
import MediaImage from '../components/MediaImage'
import PageHero from '../components/PageHero'
import PageShell from '../components/PageShell'
import StatusChip from '../components/StatusChip'
import Subnav from '../components/Subnav'
import { useSite } from '../content/useSite'
import { formatPhone, isCancelledName, tournamentDates, tournamentStatus } from '../data/site'
import { useI18n } from '../i18n/useI18n'
import { usePageMeta } from '../seo'

export default function Tournament() {
  const { id } = useParams()
  const { locale, t } = useI18n()
  const { site, loading } = useSite()
  const c = t.competitions
  const row = site.tournaments.find((item) => item.id === id)
  usePageMeta({ title: row?.name || c.calendarTitle, description: row?.description, image: row?.image })

  if (loading) return null
  if (!row) {
    return <Navigate to="/competitions" replace />
  }

  const status = tournamentStatus(row)
  const links = [
    { href: row.registrationHref, label: c.register, show: status !== 'completed' && !isCancelledName(row.name) },
    { href: row.rulesHref, label: c.colRules, show: true },
    { href: row.resultsHref, label: c.colResults, show: true },
  ].filter((link) => link.href && link.show)

  return (
    <PageShell>
      <PageHero
        kicker={c.kicker}
        title={row.name}
        crumbs={[
          { to: '/competitions', label: t.nav.competitions },
          { label: row.name },
        ]}
        meta={
          <>
            <StatusChip status={status} name={row.name} />{' '}
            <time dateTime={row.dateStart}>{tournamentDates(row, locale)}</time>
            {row.place ? <span> · {row.place}</span> : null}
          </>
        }
      />

      <Subnav label={c.subnavLabel}>
        <NavLink to="/competitions" end>
          {t.nav.calendar}
        </NavLink>
        <NavLink to="/competitions/results">{t.nav.results}</NavLink>
      </Subnav>

      <div className="page-body page-body-wide">
        <div className="tournament-layout">
          <div className="tournament-main">
            {row.image ? (
              <MediaImage
                src={row.image}
                alt={row.name}
                ratio="wide"
                eager
                className="article-media"
              />
            ) : null}
            {row.description ? (
              <div className="prose">
                {row.description.split(/\n{2,}/).map((part) => (
                  <p key={part.slice(0, 40)}>{part}</p>
                ))}
              </div>
            ) : null}
          </div>
          <aside className="tournament-facts">
            <p className="tournament-facts-title">{c.details}</p>
            <dl>
              <div>
                <dt>{c.colDates}</dt>
                <dd>{tournamentDates(row, locale)}</dd>
              </div>
              {row.place ? (
                <div>
                  <dt>{c.venue}</dt>
                  <dd>{row.place}</dd>
                </div>
              ) : null}
              {row.contactName || row.contactPhone ? (
                <div>
                  <dt>{c.contacts}</dt>
                  <dd>
                    {[row.contactName, row.contactPhone ? formatPhone(row.contactPhone) : '']
                      .filter(Boolean)
                      .join(' · ')}
                  </dd>
                </div>
              ) : null}
            </dl>
            {links.length > 0 ? (
              <div className="tournament-facts-links">
                {links.map((link) => (
                  <a
                    key={link.href}
                    className="cta subtle"
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {link.label} ↗
                  </a>
                ))}
              </div>
            ) : null}
          </aside>
        </div>
      </div>
    </PageShell>
  )
}
