import { Link } from 'react-router-dom'
import ClubCard from '../components/ClubCard'
import CompetitionCard from '../components/CompetitionCard'
import EmptyState from '../components/EmptyState'
import FeedNewsCard from '../components/FeedNewsCard'
import Section from '../components/Section'
import StatusChip from '../components/StatusChip'
import { useSite } from '../content/useSite'
import {
  pickLocalized,
  publishedNews,
  teamGroups,
  tournamentDates,
  tournamentStatus,
  upcomingTournaments,
} from '../data/site'
import {
  DEFAULT_EXTERNAL_SETTINGS,
  interleaveBySource,
  mergeFeeds,
  useExternalNews,
} from '../data/externalNews'
import { useI18n } from '../i18n/useI18n'
import { usePageMeta } from '../seo'

const INTL = [
  {
    key: 'bwf',
    abbr: 'BWF',
    name: 'Badminton World Federation',
    href: 'https://bwfbadminton.com',
  },
  {
    key: 'bec',
    abbr: 'BEC',
    name: 'Badminton Europe',
    href: 'https://badmintoneurope.com',
  },
]

export default function Home() {
  const { locale, t } = useI18n()
  const { site } = useSite()
  usePageMeta({ title: t.brand.full, description: t.meta.description })

  const { feed } = useExternalNews()
  const settings = { ...DEFAULT_EXTERNAL_SETTINGS, ...site.externalNews }
  const localNews = publishedNews(site.news)
  const mergedNews = settings.showOnHome
    ? mergeFeeds(localNews, feed?.items ?? [], locale, settings)
    : mergeFeeds(localNews, [], locale, settings)
  const featured =
    mergedNews.find((item) => item.source === 'federation' && item.featured) ?? mergedNews[0]
  const mixed = interleaveBySource(
    mergedNews.filter((item) => item.key !== featured?.key),
    settings.maxHomeItems,
  )
  const secondary = mixed.slice(0, featured ? 2 : 3)
  const compact = mixed.slice(featured ? 2 : 3, featured ? 5 : 6)
  const worldItems = settings.showOnHome
    ? mergedNews.filter((item) => item.category === 'world').slice(0, 3)
    : []
  const upcoming = upcomingTournaments(site.tournaments).slice(0, 3)
  const results = site.tournaments.filter((row) => row.resultsHref).slice(0, 4)
  const groups = teamGroups(site.team)
  const facebook = site.contact.social.facebook

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-inner">
          <div className="hero-copy">
            <p className="hero-badge">
              <span className="hero-badge-dot" aria-hidden="true" />
              {t.home.heroBadge}
            </p>
            <h1 id="hero-title">
              Badminton <em>Moldova</em>
            </h1>
            <p className="lede">{t.home.lede}</p>
            <div className="cta-row">
              <Link className="cta primary" to="/competitions">
                {t.home.ctaCalendar}
              </Link>
              <Link className="cta ghost" to="/team">
                {t.home.ctaTeam}
              </Link>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <img src="/federation-mark-hi.png" alt="" width={1024} height={670} />
          </div>
        </div>
        <div className="hero-stripes" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      </section>

      <Section
        title={t.home.newsTitle}
        description={t.home.newsDesc}
        action={
          <Link className="section-link" to="/news">
            {t.home.newsLink}
          </Link>
        }
      >
        {mergedNews.length === 0 ? (
          <EmptyState title={t.news.emptyTitle}>
            {t.news.emptyBody}
            {facebook ? (
              <>
                {' '}
                <a href={facebook} target="_blank" rel="noreferrer">
                  {t.news.openFacebook}
                </a>
              </>
            ) : null}
          </EmptyState>
        ) : (
          <div className="news-feature">
            <div className="news-feature-main">
              {featured ? <FeedNewsCard item={featured} variant="featured" /> : null}
            </div>
            <div className="news-feature-side">
              {secondary.map((item) => (
                <FeedNewsCard key={item.key} item={item} />
              ))}
              {compact.length > 0 ? (
                <ul className="news-compact">
                  {compact.map((item) => (
                    <FeedNewsCard key={item.key} item={item} variant="compact" />
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        )}
      </Section>

      {worldItems.length > 0 ? (
        <Section
          title={t.newsFeedGroups.world}
          action={
            <Link className="section-link" to="/news">
              {t.home.newsLink}
            </Link>
          }
        >
          <div className="news-grid">
            {worldItems.map((item) => (
              <FeedNewsCard key={item.key} item={item} />
            ))}
          </div>
        </Section>
      ) : null}

      <Section
        title={t.home.upcomingTitle}
        description={t.home.upcomingDesc}
        action={
          <Link className="section-link" to="/competitions">
            {t.home.upcomingLink}
          </Link>
        }
        className="section-alt"
      >
        {upcoming.length === 0 ? (
          <EmptyState title={t.home.calendarEmptyTitle}>{t.home.calendarEmptyBody}</EmptyState>
        ) : (
          <div className="comp-grid">
            {upcoming.map((row) => (
              <CompetitionCard key={row.id} row={row} />
            ))}
          </div>
        )}
      </Section>

      <Section
        title={t.home.teamTitle}
        description={t.home.teamDesc}
        action={
          <Link className="section-link" to="/team">
            {t.home.teamLink}
          </Link>
        }
      >
        {groups.length === 0 ? (
          <div className="team-empty">
            <p>{t.team.intro}</p>
            <ul className="team-cats">
              {(['u13', 'u15', 'u17', 'senior'] as const).map((cat) => (
                <li key={cat}>{t.team.categories[cat]}</li>
              ))}
            </ul>
          </div>
        ) : (
          <ul className="team-cats">
            {groups.map((group) => (
              <li key={group.category}>
                <Link to="/team">
                  <strong>{t.team.categories[group.category]}</strong>
                  <span>
                    {group.members.length} {t.team.membersLabel}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section
        title={t.home.resultsTitle}
        description={t.home.resultsDesc}
        action={
          <Link className="section-link" to="/competitions/results">
            {t.home.resultsLink}
          </Link>
        }
        className="section-alt"
      >
        {results.length === 0 ? (
          <EmptyState title={t.competitions.resultsEmptyTitle}>
            {t.competitions.resultsEmptyBody}
          </EmptyState>
        ) : (
          <ul className="result-rows">
            {results.map((row) => (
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
                <Link className="doc-open" to={`/competitions/${row.id}`} aria-label={t.common.details}>
                  →
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section
        title={t.home.clubsTitle}
        description={t.home.clubsDesc}
        action={
          <Link className="section-link" to="/clubs">
            {t.home.clubsLink}
          </Link>
        }
      >
        {site.clubs.length === 0 ? (
          <EmptyState title={t.clubs.emptyTitle}>{t.clubs.emptyBody}</EmptyState>
        ) : (
          <div className="club-grid">
            {site.clubs.slice(0, 4).map((club) => (
              <ClubCard key={club.id} club={club} />
            ))}
          </div>
        )}
      </Section>

      <Section title={t.home.devTitle} description={t.home.devDesc} className="section-alt">
        <ul className="dev-list">
          {site.about.activities.map((item) => (
            <li key={item.id}>{pickLocalized(item.text, locale)}</li>
          ))}
        </ul>
        <p className="section-followup">
          <Link className="cta subtle" to="/about">
            {t.nav.about}
          </Link>
        </p>
      </Section>

      <Section title={t.home.intlTitle} description={t.home.intlDesc}>
        <div className="intl-grid">
          {INTL.map((org) => (
            <a key={org.key} className="intl-card" href={org.href} target="_blank" rel="noreferrer">
              <strong>{org.abbr}</strong>
              <span>{org.name}</span>
            </a>
          ))}
        </div>
      </Section>

      <Section title={t.home.memberTitle} description={t.home.memberDesc} className="section-alt">
        <ol className="steps">
          {t.membershipSteps.map((step) => (
            <li key={step.n}>
              <span className="step-n">
                {t.home.stepLabel} {step.n}
              </span>
              <strong>{step.title}</strong>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
        <p className="section-followup">
          <Link className="cta primary" to="/contact">
            {t.home.ctaContact}
          </Link>
        </p>
      </Section>
    </>
  )
}
