import { useEffect, useState } from 'react'
import { localizedNews, type SiteNews } from './site'

export type ExternalNewsItem = {
  id: string
  preview?: string
  source: 'altius' | 'bwf'
  sourceType: 'cms_post' | 'club_embed' | 'world_news'
  title: string
  excerpt?: string
  image?: string
  imageAlt?: string
  publishedAt: string
  category: string
  author?: string
  featured: boolean
  originalUrl?: string
  slug?: string
  language: string
}

export type ExternalFeed = {
  ok: boolean
  stale: boolean
  lastError?: string
  fetchedAt?: string
  counts: Record<string, number>
  items: ExternalNewsItem[]
}

export type ExternalNewsSettings = {
  enableAltius: boolean
  enableBwf: boolean
  showOnHome: boolean
  maxHomeItems: number
}

export const DEFAULT_EXTERNAL_SETTINGS: ExternalNewsSettings = {
  enableAltius: true,
  enableBwf: true,
  showOnHome: true,
  maxHomeItems: 6,
}

export type FeedSource = 'federation' | 'altius' | 'bwf'

export type FeedItem = {
  key: string
  source: FeedSource
  local?: SiteNews
  external?: ExternalNewsItem
  title: string
  excerpt: string
  image?: string
  imageAlt?: string
  date: string
  category: string
  featured: boolean
  pinned: boolean
  videoUrl?: string
  /** Internal route for federation articles */
  href?: string
  /** External original link for altius/bwf */
  externalUrl?: string
}

export function localFeedItem(item: SiteNews, locale: string): FeedItem {
  const content = localizedNews(item, locale)
  return {
    key: `local-${item.id}`,
    source: 'federation',
    local: item,
    title: content.title,
    excerpt: content.excerpt,
    image: item.image,
    imageAlt: item.imageAlt,
    date: item.date,
    category: item.category || 'federation',
    featured: item.featured === true,
    pinned: item.pinned === true,
    videoUrl: item.videoUrl,
    href: `/news/${item.slug || item.id}`,
  }
}

function externalCategory(item: ExternalNewsItem): string {
  if (item.source === 'bwf') return 'world'
  if (item.category === 'event') return 'event'
  if (item.category === 'world') return 'world'
  return 'altius'
}

export function externalFeedItem(item: ExternalNewsItem): FeedItem {
  return {
    key: `${item.source}-${item.id}`,
    source: item.source,
    external: item,
    title: item.title,
    excerpt: item.excerpt || '',
    image: item.image,
    imageAlt: item.imageAlt,
    date: item.publishedAt,
    category: externalCategory(item),
    featured: false,
    pinned: false,
    externalUrl: item.originalUrl,
  }
}

export function mergeFeeds(
  local: SiteNews[],
  external: ExternalNewsItem[],
  locale: string,
  settings: ExternalNewsSettings = DEFAULT_EXTERNAL_SETTINGS,
): FeedItem[] {
  const filtered = external.filter(
    (it) =>
      (it.source === 'altius' && settings.enableAltius) ||
      (it.source === 'bwf' && settings.enableBwf),
  )
  const items = [
    ...local.map((it) => localFeedItem(it, locale)),
    ...filtered.map(externalFeedItem),
  ]
  items.sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
    const fed = (it: FeedItem) => (it.source === 'federation' ? 0 : 1)
    if (fed(a) !== fed(b)) return fed(a) - fed(b)
    return b.date.localeCompare(a.date)
  })
  return items
}

/** Round-robin by source so one source never floods a short list. */
export function interleaveBySource(items: FeedItem[], limit: number): FeedItem[] {
  const pinnedItems = items.filter((it) => it.pinned)
  const rest = items.filter((it) => !it.pinned)
  if (pinnedItems.length > 0) {
    return [...pinnedItems, ...interleaveBySource(rest, Math.max(0, limit - pinnedItems.length))].slice(0, limit)
  }
  items = rest
  const groups = new Map<FeedSource, FeedItem[]>()
  for (const it of items) {
    const list = groups.get(it.source) || []
    list.push(it)
    groups.set(it.source, list)
  }
  const queues = [...groups.values()].map((l) => [...l])
  const out: FeedItem[] = []
  let progressed = true
  while (out.length < limit && progressed) {
    progressed = false
    for (const q of queues) {
      const next = q.shift()
      if (next) {
        out.push(next)
        progressed = true
        if (out.length >= limit) break
      }
    }
  }
  return out
}

export type ExternalNewsState = {
  feed: ExternalFeed | null
  loading: boolean
}

export function useExternalNews(): ExternalNewsState {
  const [state, setState] = useState<ExternalNewsState>({ feed: null, loading: true })
  useEffect(() => {
    let alive = true
    fetch('/api/external-news')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((feed: ExternalFeed) => {
        if (alive) setState({ feed, loading: false })
      })
      .catch(() => {
        if (alive) setState({ feed: null, loading: false })
      })
    return () => {
      alive = false
    }
  }, [])
  return state
}
