import { Navigate, NavLink, useParams } from 'react-router-dom'
import MediaImage from '../components/MediaImage'
import PageHero from '../components/PageHero'
import PageShell from '../components/PageShell'
import StatusChip from '../components/StatusChip'
import Subnav from '../components/Subnav'
import { useSite } from '../content/useSite'
import { formatPhone, tournamentDates, tournamentStatus } from '../data/site'
import { useI18n } from '../i18n/useI18n'
import { usePageMeta } from '../seo'

export default function Tournament() {
  const { id } = useParams()
  const { locale, t } = useI18n()
  const { site } = useSite()
  const c = t.competitions
  const row = site.tournaments.find((item) => item.id === id)
  usePageMeta({ title: row?.name || c.calendarTitle, description: row?.description, image: row?.image })

  if (!row) {
    return <Navigate to="/competitions" replace />
  }

  const status = tournamentStatus(row)
  const links = [
    { href: row.registrationHref, label: c.register, show: status !== 'completed' },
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
            <StatusChip status={status} />{' '}
            <time dateTime={row.dateStart}>{tournamentDates(row, locale)}</time>
            {row.place ? <span> · {row.place}</span> : null}
          </>
        }
      />

      <Subnav label={c.subnavLabel}>
        <NavLink to="/competitions" end>
          {t.nav.calendar}
        </NavLink>
        <NavLink to="/competitions/rules">{t.nav.rules}</NavLink>
        <NavLink to="/competitions/results">{t.nav.results}</NavLink>
      </Subnav>

      <div className="page-body article-body">
        {row.image ? (
          <MediaImage src={row.image} alt={row.name} ratio="wide" eager className="article-media" />
        ) : null}
        <div className="prose">
          {row.description
            ? row.description.split(/\n{2,}/).map((part) => <p key={part.slice(0, 40)}>{part}</p>)
            : null}
          {row.contactName || row.contactPhone ? (
            <p>
              {c.contacts}:{' '}
              {[row.contactName, row.contactPhone ? formatPhone(row.contactPhone) : '']
                .filter(Boolean)
                .join(' · ')}
            </p>
          ) : null}
        </div>
        {links.length > 0 ? (
          <div className="cta-row">
            {links.map((link) => (
              <a key={link.href} className="cta subtle" href={link.href} target="_blank" rel="noreferrer">
                {link.label} ↗
              </a>
            ))}
          </div>
        ) : null}
      </div>
    </PageShell>
  )
}
