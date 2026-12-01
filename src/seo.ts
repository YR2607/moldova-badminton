import { useEffect } from 'react'
import { useI18n } from './i18n/useI18n'

type MetaOptions = {
  title: string
  description?: string
  image?: string
  type?: 'website' | 'article'
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

export function usePageMeta({ title, description, image, type = 'website' }: MetaOptions) {
  const { locale } = useI18n()
  useEffect(() => {
    const full = title ? `${title} · MBF` : 'Moldavian Badminton Federation'
    document.title = full
    if (description) {
      setMeta('name', 'description', description)
      setMeta('property', 'og:description', description)
      setMeta('name', 'twitter:description', description)
    }
    setMeta('property', 'og:title', full)
    setMeta('name', 'twitter:title', full)
    setMeta('property', 'og:type', type)
    const url = new URL(location.href)
    const canonicalUrl =
      locale === 'ro'
        ? `${url.origin}${url.pathname}`
        : `${url.origin}${url.pathname}?lang=${locale}`
    setMeta('property', 'og:url', canonicalUrl)
    setMeta('property', 'og:site_name', 'Moldavian Badminton Federation')
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.setAttribute('rel', 'canonical')
      document.head.appendChild(canonical)
    }
    canonical.setAttribute('href', canonicalUrl)
    setMeta('name', 'twitter:card', image ? 'summary_large_image' : 'summary')
    if (image) {
      const abs = image.startsWith('http') ? image : `${location.origin}${image}`
      setMeta('property', 'og:image', abs)
      setMeta('name', 'twitter:image', abs)
    }
  }, [title, description, image, type, locale])
}
