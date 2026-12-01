import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { I18nContext } from './context'
import {
  DEFAULT_LOCALE,
  LOCALE_STORAGE_KEY,
  isLocale,
  type Locale,
} from './locale'
import { messages } from './messages'

function readInitialLocale(): Locale {
  try {
    const param = new URLSearchParams(window.location.search).get('lang')
    if (isLocale(param)) return param
  } catch {
    /* ignore */
  }
  try {
    const stored = localStorage.getItem(LOCALE_STORAGE_KEY)
    if (isLocale(stored)) return stored
  } catch {
    /* ignore */
  }
  return DEFAULT_LOCALE
}

function syncUrlLang(next: Locale) {
  try {
    const url = new URL(window.location.href)
    if (next === DEFAULT_LOCALE) {
      url.searchParams.delete('lang')
    } else {
      url.searchParams.set('lang', next)
    }
    window.history.replaceState(null, '', url.toString())
  } catch {
    /* ignore */
  }
}

type Props = {
  children: ReactNode
}

export default function I18nProvider({ children }: Props) {
  const [locale, setLocaleState] = useState<Locale>(readInitialLocale)

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next)
    syncUrlLang(next)
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, next)
    } catch {
      /* ignore */
    }
  }, [])

  useEffect(() => {
    document.documentElement.lang = locale
    document.title = messages[locale].meta.title
    const meta = document.querySelector('meta[name="description"]')
    if (meta) meta.setAttribute('content', messages[locale].meta.description)
  }, [locale])

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      t: messages[locale],
    }),
    [locale, setLocale],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
