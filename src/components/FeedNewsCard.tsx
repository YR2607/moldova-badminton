import { Link } from 'react-router-dom'
import MediaImage from './MediaImage'
import { formatPostDate } from '../data/site'
import { parseVideoEmbed } from '../data/videoEmbed'
import type { FeedItem } from '../data/externalNews'
import { useI18n } from '../i18n/useI18n'

function youtubeThumb(embedSrc: string): string | undefined {
  const match = embedSrc.match(/youtube\.com\/embed\/([\w-]+)/)
  return match ? `https://i.ytimg.com/vi/${match[1]}/hqdefault.jpg` : undefined
}

type Props = {
  item: FeedItem
  variant?: 'standard' | 'featured' | 'compact' | 'row'
}

export default function FeedNewsCard({ item, variant = 'standard' }: Props) {
  const { locale, t } = useI18n()
  const categoryLabel =
    item.source === 'federation' && item.category in t.newsCategories
      ? t.newsCategories[item.category as keyof typeof t.newsCategories]
      : item.category in t.newsFeedGroups
        ? t.newsFeedGroups[item.category as keyof typeof t.newsFeedGroups]
        : item.category
  const sourceLabel = t.newsSources[item.source]
  const dateIso = item.date.length > 10 ? item.date.slice(0, 10) : item.date

  const videoEmbed = item.videoUrl ? parseVideoEmbed(item.videoUrl) : null
  const preview = item.external?.preview
  const width = variant === 'row' ? 192 : variant === 'featured' ? 960 : 640
  const thumb = preview ? `${preview}/${width}.webp` : item.image || (videoEmbed ? youtubeThumb(videoEmbed.src) : undefined)

  const body = (
    <>
      {videoEmbed ? (
        <div
          className="news-card-media media media-wide news-card-playing"
          onClickCapture={(event) => {
            event.preventDefault()
            event.stopPropagation()
          }}
        >
          <iframe
            src={videoEmbed.src}
            title={item.title}
            loading="lazy"
            allowFullScreen
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
          />
        </div>
      ) : (
        <div className="news-card-media">
          <MediaImage
            src={thumb}
            alt={item.imageAlt || item.title}
            ratio="wide"
            eager={variant === 'featured'}
          />
        </div>
      )}
      <div className="news-card-body">
        <div className="news-card-meta">
          <span className={`news-source news-source-${item.source}`}>{sourceLabel}</span>
          {categoryLabel ? <span className="news-cat">{categoryLabel}</span> : null}
          <time dateTime={dateIso}>{formatPostDate(dateIso, locale)}</time>
        </div>
        <h3>{item.title}</h3>
        {variant !== 'compact' && variant !== 'row' && item.excerpt ? <p>{item.excerpt}</p> : null}
        <span className="news-card-more">
          {item.externalUrl ? t.news.openOriginal : t.common.readMore}
        </span>
      </div>
    </>
  )

  return (
    <article className={`news-card news-card-${variant}`}>
      {item.href ? (
        <Link to={item.href} className="news-card-link">
          {body}
        </Link>
      ) : item.externalUrl ? (
        <a
          href={item.externalUrl}
          className="news-card-link"
          target="_blank"
          rel="noreferrer noopener"
        >
          {body}
        </a>
      ) : (
        <div className="news-card-link">{body}</div>
      )}
    </article>
  )
}
