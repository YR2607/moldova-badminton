import { Navigate, useParams } from 'react-router-dom'
import { parseVideoEmbed } from '../data/videoEmbed'
import MediaImage from '../components/MediaImage'
import NewsCard from '../components/NewsCard'
import PageHero from '../components/PageHero'
import PageShell from '../components/PageShell'
import { useSite } from '../content/useSite'
import {
  findNews,
  formatPostDate,
  isHtml,
  localizedNews,
  newsParagraphs,
  publishedNews,
} from '../data/site'
import { sanitizeHtml } from '../data/sanitizeHtml'
import { useI18n } from '../i18n/useI18n'
import { usePageMeta } from '../seo'

export default function NewsArticle() {
  const { slug } = useParams()
  const { locale, t } = useI18n()
  const { site, loading } = useSite()
  const item = findNews(site.news, slug)
  const content = item ? localizedNews(item, locale) : null
  usePageMeta({
    title: item ? (item.seoTitle || content!.title) : t.nav.news,
    description: item ? (item.seoDesc || content!.excerpt) : undefined,
    image: item?.image,
    type: 'article',
  })

  if (loading) return null
  if (!item || item.status === 'draft' || !content) {
    return <Navigate to="/news" replace />
  }

  const videoEmbed = parseVideoEmbed(item.videoUrl)
  const categoryLabel =
    item.category && item.category in t.newsCategories
      ? t.newsCategories[item.category as keyof typeof t.newsCategories]
      : item.category
  const related = publishedNews(site.news)
    .filter((other) => other.id !== item.id)
    .slice(0, 3)

  return (
    <PageShell>
      <PageHero
        kicker={categoryLabel || t.news.kicker}
        title={content.title}
        lede={content.excerpt || undefined}
        crumbs={[{ to: '/news', label: t.nav.news }, { label: content.title }]}
        meta={
          <span>
            {t.news.publishedAt}: <time dateTime={item.date}>{formatPostDate(item.date, locale)}</time>
          </span>
        }
      />

      <div className="page-body article-body">
        {videoEmbed ? (
          <div
            className={`video-embed${videoEmbed.vertical && !videoEmbed.ratio ? ' video-embed-vertical' : ''}`}
            style={
              videoEmbed.ratio
                ? {
                    aspectRatio: String(videoEmbed.ratio),
                    ...(videoEmbed.width ? { maxWidth: videoEmbed.width, marginInline: 'auto' } : {}),
                  }
                : undefined
            }
          >
            <iframe
              src={videoEmbed.src}
              title={content.title}
              loading="lazy"
              allowFullScreen
              allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
            />
          </div>
        ) : item.image ? (
          <MediaImage src={item.image} alt={item.imageAlt || content.title} ratio="wide" eager className="article-media" />
        ) : null}
        <div className="prose">
          {isHtml(content.body) ? (
            <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(content.body) }} />
          ) : (
            newsParagraphs(content.body).map((paragraph) => (
              <p key={paragraph.slice(0, 48)}>{paragraph}</p>
            ))
          )}
          {item.sourceUrl ? (
            <p className="article-source">
              <a href={item.sourceUrl} target="_blank" rel="noreferrer">
                {t.news.sourceLink} ↗
              </a>
            </p>
          ) : null}
        </div>

        {related.length > 0 ? (
          <aside className="related">
            <h2>{t.news.related}</h2>
            <div className="news-grid">
              {related.map((other) => (
                <NewsCard key={other.id} item={other} />
              ))}
            </div>
          </aside>
        ) : null}
      </div>
    </PageShell>
  )
}
