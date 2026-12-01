import { useState } from 'react'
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

function autoplaySrc(src: string, provider: string): string {
  const glue = src.includes('?') ? '&' : '?'
  if (provider === 'youtube') return `${src}${glue}autoplay=1`
  if (provider === 'facebook') return `${src}${glue}autoplay=true`
  return src
}

export default function FeedNewsCard({ item, variant = 'standard' }: Props) {
  const { locale, t } = useI18n()
  const [playing, setPlaying] = useState(false)
  const categoryLabel =
    item.source === 'federation' && item.category in t.newsCategories
      ? t.newsCategories[item.category as keyof typeof t.newsCategories]
      : item.category in t.newsFeedGroups
        ? t.newsFeedGroups[item.category as keyof typeof t.newsFeedGroups]
        : item.category
  const sourceLabel = t.newsSources[item.source]
  const dateIso = item.date.length > 10 ? item.date.slice(0, 10) : item.date

  const videoEmbed = item.videoUrl ? parseVideoEmbed(item.videoUrl) : null
  const thumb = item.image || (videoEmbed ? youtubeThumb(videoEmbed.src) : undefined)

  const body = (
    <>
      <div
        className="news-card-media"
        onClickCapture={
          videoEmbed && !playing
            ? (event) => {
                event.preventDefault()
                event.stopPropagation()
                setPlaying(true)
              }
            : undefined
        }
        role={videoEmbed && !playing ? 'button' : undefined}
        aria-label={videoEmbed && !playing ? 'Play video' : undefined}
      >
        {videoEmbed && playing ? (
          <div className="media media-wide news-card-playing">
            <iframe
              src={autoplaySrc(videoEmbed.src, videoEmbed.provider)}
              title={item.title}
              allowFullScreen
              allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
            />
          </div>
        ) : (
          <>
            {videoEmbed && !thumb ? (
              <div className="media media-wide news-card-video-ph" aria-hidden="true" />
            ) : (
              <MediaImage
                src={thumb}
                alt={item.imageAlt || item.title}
                ratio="wide"
                eager={variant === 'featured'}
              />
            )}
            {videoEmbed ? (
              <span className="news-card-play" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                  <path d="M8 5.5v13l11-6.5z" />
                </svg>
              </span>
            ) : null}
          </>
        )}
      </div>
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
