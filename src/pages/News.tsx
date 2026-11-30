import { useMemo, useState } from 'react'
import EmptyState from '../components/EmptyState'
import FeedNewsCard from '../components/FeedNewsCard'
import PageHero from '../components/PageHero'
import PageShell from '../components/PageShell'
import { useSite } from '../content/useSite'
import { NEWS_CATEGORIES, publishedNews } from '../data/site'
import {
  DEFAULT_EXTERNAL_SETTINGS,
  mergeFeeds,
  useExternalNews,
  type FeedItem,
} from '../data/externalNews'
import { useI18n } from '../i18n/useI18n'
import { usePageMeta } from '../seo'

const PAGE_SIZE = 12

type FilterId = string

function matchesFilter(item: FeedItem, filter: FilterId): boolean {
  if (filter === '') return true
  if (filter === 'federation') return item.source === 'federation'
  if (filter === 'altius') return item.source === 'altius' && item.category !== 'event'
  if (filter === 'world') return item.category === 'world'
  if (filter === 'event') return item.category === 'event'
  return item.source === 'federation' && item.category === filter
}

export default function News() {
  const { locale, t } = useI18n()
  const { site } = useSite()
  const { feed } = useExternalNews()
  const [filter, setFilter] = useState<FilterId>('')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  usePageMeta({ title: t.news.listTitle, description: t.news.listLede })

  const settings = { ...DEFAULT_EXTERNAL_SETTINGS, ...site.externalNews }
  const local = publishedNews(site.news)
  const merged = useMemo(
    () => mergeFeeds(local, feed?.items ?? [], locale, settings),
    [local, feed, locale, settings],
  )

  const localCategories = useMemo(
    () => NEWS_CATEGORIES.filter((cat) => merged.some((i) => i.source === 'federation' && i.category === cat)),
    [merged],
  )
  const hasFederation = merged.some((i) => i.source === 'federation')
  const hasAltius = merged.some((i) => i.source === 'altius' && i.category !== 'event')
  const hasWorld = merged.some((i) => i.category === 'world')
  const hasEvents = merged.some((i) => i.category === 'event')

  const q = query.trim().toLowerCase()
  const filtered = merged.filter((item) => {
    if (!matchesFilter(item, filter)) return false
    if (!q) return true
    const haystack = [item.title, item.excerpt, t.newsSources[item.source], item.category]
      .join(' ')
      .toLowerCase()
    return haystack.includes(q)
  })

  const visible = filtered.slice(0, page * PAGE_SIZE)
  const [first, ...rest] = visible
  const hasMore = filtered.length > visible.length
  const facebook = site.contact.social.facebook
  const feedDown = feed !== null && feed.stale === true

  function applyFilter(next: FilterId) {
    setFilter(next)
    setPage(1)
  }

  return (
    <PageShell>
      <PageHero
        kicker={t.news.kicker}
        title={t.news.listTitle}
        lede={t.news.listLede}
        crumbs={[{ label: t.nav.news }]}
      />

      <div className="page-body page-body-wide">
        <div className="news-toolbar">
          <div className="filters" role="group" aria-label={t.news.filterAll}>
            <button
              type="button"
              className={filter === '' ? 'active' : undefined}
              onClick={() => applyFilter('')}
            >
              {t.news.filterAll}
            </button>
            {hasFederation ? (
              <button
                type="button"
                className={filter === 'federation' ? 'active' : undefined}
                onClick={() => applyFilter('federation')}
              >
                {t.newsFeedGroups.federation}
              </button>
            ) : null}
            {localCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={filter === cat ? 'active' : undefined}
                onClick={() => applyFilter(cat)}
              >
                {t.newsCategories[cat]}
              </button>
            ))}
            {hasAltius ? (
              <button
                type="button"
                className={filter === 'altius' ? 'active' : undefined}
                onClick={() => applyFilter('altius')}
              >
                {t.newsFeedGroups.altius}
              </button>
            ) : null}
            {hasWorld ? (
              <button
                type="button"
                className={filter === 'world' ? 'active' : undefined}
                onClick={() => applyFilter('world')}
              >
                {t.newsFeedGroups.world}
              </button>
            ) : null}
            {hasEvents ? (
              <button
                type="button"
                className={filter === 'event' ? 'active' : undefined}
                onClick={() => applyFilter('event')}
              >
                {t.newsFeedGroups.event}
              </button>
            ) : null}
          </div>
          <input
            className="news-search"
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setPage(1)
            }}
            placeholder={t.news.searchPlaceholder}
            aria-label={t.news.searchPlaceholder}
          />
        </div>

        {feedDown ? <p className="notice">{t.news.externalUnavailable}</p> : null}

        {visible.length === 0 ? (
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
          <>
            {first ? <FeedNewsCard item={first} variant="featured" /> : null}
            <div className="news-grid">
              {rest.map((item) => (
                <FeedNewsCard key={item.key} item={item} />
              ))}
            </div>
            {hasMore ? (
              <button
                className="cta subtle news-load-more"
                type="button"
                onClick={() => setPage((p) => p + 1)}
              >
                {t.news.loadMore}
              </button>
            ) : null}
          </>
        )}
      </div>
    </PageShell>
  )
}
