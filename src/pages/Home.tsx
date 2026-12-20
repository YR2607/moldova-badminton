import { Link } from 'react-router-dom'
import ClubCard from '../components/ClubCard'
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
  tournamentStatus } from '../data/site'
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
    logo: '/bwf-logo.svg',
  },
  {
    key: 'bec',
    abbr: 'BEC',
    name: 'Badminton Europe',
    href: 'https://badmintoneurope.com',
    logo: '/bec-logo.webp',
  },
]

export default function Home() {
  const { locale, t } = useI18n()
  const { site } = useSite()
  usePageMeta({ title: t.brand.full, description: t.meta.description })

  const { feed, loading: feedLoading } = useExternalNews()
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
  const rail = mixed.slice(0, 6)
  const shownKeys = new Set([featured, ...rail].filter(Boolean).map((item) => item!.key))
  const worldItems = settings.showOnHome
    ? mergedNews
        .filter((item) => item.category === 'world' && !shownKeys.has(item.key))
        .slice(0, 3)
    : []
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
          <picture className="hero-art" aria-hidden="true">
            <source media="(max-width: 859px)" srcSet="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=" />
            <source srcSet="/hero-small.webp 1x, /hero.webp 2x" />
            <img src="/hero.webp" fetchPriority="high" alt="" width={1024} height={670} />
          </picture>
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
        {feedLoading && settings.showOnHome && !mergedNews.length ? (
          <div aria-busy="true" className="news-loading" />
        ) : mergedNews.length === 0 ? (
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
              {rail.map((item) => (
                <FeedNewsCard key={item.key} item={item} variant="row" />
              ))}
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
        title={t.home.teamTitle}
        description={t.home.teamDesc}
        action={
          <Link className="section-link" to="/team">
            {t.home.teamLink}
          </Link>
        }
      >
        {site.teamRoster ? (
          <Link className="team-banner" to="/team">
            <span className="team-banner-flag" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="team-banner-body">
              <strong>
                {t.team.title} {site.teamRoster.year}
              </strong>
              <span className="team-banner-count">
                {site.teamRoster.groups.reduce((sum, g) => sum + g.athletes.length, 0)}{' '}
                {t.team.membersLabel} · {site.teamRoster.groups.length} {t.home.teamGroupsLabel}
              </span>
              <span className="team-banner-chips">
                {site.teamRoster.groups.map((g) => (
                  <span key={g.key}>
                    {t.team.roster.groups[g.key as keyof typeof t.team.roster.groups] ?? g.key}
                  </span>
                ))}
              </span>
            </span>
            <span className="team-banner-arrow" aria-hidden="true">
              →
            </span>
          </Link>
        ) : groups.length === 0 ? (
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
          <ul className="result-cards">
            {results.map((row) => (
              <li className="result-card" key={row.id}>
                <span className="result-card-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor">
                    <path d="M5 3h14v2h3v3a5 5 0 0 1-5 5h-.42A6 6 0 0 1 13 16.92V19h4v2H7v-2h4v-2.08A6 6 0 0 1 7.42 13H7a5 5 0 0 1-5-5V5h3V3zm0 4H4v1a3 3 0 0 0 3 3V7zm14 0h-1v4a3 3 0 0 0 3-3V7h-2z" />
                  </svg>
                </span>
                <div className="result-card-body">
                  <strong>
                    <a href={row.resultsHref} target="_blank" rel="noreferrer">
                      {row.name}
                    </a>
                  </strong>
                  <span className="result-card-meta">
                    <StatusChip status={tournamentStatus(row)} name={row.name} />
                    <span className="muted">{tournamentDates(row, locale)}</span>
                  </span>
                </div>
                <Link className="result-card-arrow" to={`/competitions/${row.id}`} aria-label={t.common.details}>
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
              <span className="intl-logo" aria-hidden="true">
                <img src={org.logo} width={org.key === 'bwf' ? 180 : 200} height={org.key === 'bwf' ? 146 : 265} alt="" loading="lazy" />
              </span>
              <span className="intl-text">
                <strong>{org.abbr}</strong>
                <span>{org.name}</span>
                <small>{t.home[`${org.key}Role` as keyof typeof t.home]}</small>
              </span>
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
