import { Link } from 'react-router-dom'
import MediaImage from './MediaImage'
import { formatPostDate, localizedNews, type SiteNews } from '../data/site'
import { useI18n } from '../i18n/useI18n'

type Props = {
  item: SiteNews
  variant?: 'standard' | 'featured' | 'compact'
}

export default function NewsCard({ item, variant = 'standard' }: Props) {
  const { locale, t } = useI18n()
  const content = localizedNews(item, locale)
  const categoryLabel =
    item.category && item.category in t.newsCategories
      ? t.newsCategories[item.category as keyof typeof t.newsCategories]
      : item.category || ''

  return (
    <article className={`news-card news-card-${variant}`}>
      <Link to={`/news/${item.slug || item.id}`} className="news-card-link">
        <MediaImage src={item.image} alt={item.imageAlt || content.title} ratio="wide" eager={variant === 'featured'} />
        <div className="news-card-body">
          <div className="news-card-meta">
            {categoryLabel ? <span className="news-cat">{categoryLabel}</span> : null}
            <time dateTime={item.date}>{formatPostDate(item.date, locale)}</time>
          </div>
          <h3>{content.title}</h3>
          {variant !== 'compact' && content.excerpt ? <p>{content.excerpt}</p> : null}
          <span className="news-card-more">{t.common.readMore}</span>
        </div>
      </Link>
    </article>
  )
}
