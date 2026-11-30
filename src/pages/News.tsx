import { useMemo, useState } from 'react'
import EmptyState from '../components/EmptyState'
import NewsCard from '../components/NewsCard'
import PageHero from '../components/PageHero'
import PageShell from '../components/PageShell'
import { useSite } from '../content/useSite'
import { NEWS_CATEGORIES, publishedNews } from '../data/site'
import { useI18n } from '../i18n/useI18n'
import { usePageMeta } from '../seo'

export default function News() {
  const { t } = useI18n()
  const { site } = useSite()
  const [category, setCategory] = useState<string>('')
  usePageMeta({ title: t.news.listTitle, description: t.news.listLede })

  const all = publishedNews(site.news)
  const usedCategories = useMemo(
    () => NEWS_CATEGORIES.filter((cat) => all.some((item) => item.category === cat)),
    [all],
  )
  const news = category ? all.filter((item) => item.category === category) : all
  const [first, ...rest] = news
  const facebook = site.contact.social.facebook

  return (
    <PageShell>
      <PageHero
        kicker={t.news.kicker}
        title={t.news.listTitle}
        lede={t.news.listLede}
        crumbs={[{ label: t.nav.news }]}
      />

      <div className="page-body page-body-wide">
        {usedCategories.length > 0 ? (
          <div className="filters" role="group" aria-label={t.news.filterAll}>
            <button
              type="button"
              className={category === '' ? 'active' : undefined}
              onClick={() => setCategory('')}
            >
              {t.news.filterAll}
            </button>
            {usedCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={category === cat ? 'active' : undefined}
                onClick={() => setCategory(cat)}
              >
                {t.newsCategories[cat]}
              </button>
            ))}
          </div>
        ) : null}

        {news.length === 0 ? (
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
            {first ? <NewsCard item={first} variant="featured" /> : null}
            <div className="news-grid">
              {rest.map((item) => (
                <NewsCard key={item.id} item={item} />
              ))}
            </div>
          </>
        )}
      </div>
    </PageShell>
  )
}
