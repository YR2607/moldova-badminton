// Google Tag Manager, loaded only after the visitor accepts analytics cookies
// (Google Consent Mode v2 defaults are "denied"). Until then nothing from Google
// is requested. The admin area is never tracked.
const GTM_ID = 'GTM-PGLQFCQX'
const STORAGE_KEY = 'mbf_cookie_consent'
export const CONSENT_EVENT = 'mbf:cookie-consent-open'

export type Consent = 'granted' | 'denied'

type DataLayerWindow = Window & { dataLayer?: unknown[] }

let loaded = false

function dataLayer() {
  const w = window as DataLayerWindow
  w.dataLayer = w.dataLayer || []
  return w.dataLayer
}

// Consent Mode commands must be pushed as `arguments` objects, like gtag() does.
function gtag(..._args: unknown[]) {
  // eslint-disable-next-line prefer-rest-params
  dataLayer().push(arguments)
}

export function getConsent(): Consent | null {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    return v === 'granted' || v === 'denied' ? v : null
  } catch {
    return null
  }
}

function isTrackable() {
  return import.meta.env.PROD && !window.location.pathname.startsWith('/admin')
}

function loadGtm() {
  if (loaded) return
  loaded = true
  dataLayer().push({ 'gtm.start': Date.now(), event: 'gtm.js' })
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`
  document.head.appendChild(script)
}

function applyConsent(value: Consent) {
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
  })
  if (value !== 'granted') return
  gtag('consent', 'update', { analytics_storage: 'granted' })
  loadGtm()
}

export function setConsent(value: Consent) {
  try {
    localStorage.setItem(STORAGE_KEY, value)
  } catch {
    /* ignore */
  }
  if (value === 'granted') {
    if (isTrackable()) applyConsent('granted')
  } else if (loaded) {
    gtag('consent', 'update', { analytics_storage: 'denied' })
  }
}

/** Starts analytics on page load if the visitor already accepted earlier. */
export function initAnalytics() {
  if (!isTrackable() || getConsent() !== 'granted') return
  const start = () => {
    if ('requestIdleCallback' in window) window.requestIdleCallback(() => applyConsent('granted'), { timeout: 4000 })
    else setTimeout(() => applyConsent('granted'), 2000)
  }
  if (document.readyState === 'complete') start()
  else window.addEventListener('load', start, { once: true })
}

/** Virtual page view for client-side navigation (the first load is tracked by GTM itself). */
export function trackPageView(path: string, first: boolean) {
  if (!isTrackable() || path.startsWith('/admin') || first || getConsent() !== 'granted') return
  dataLayer().push({
    event: 'spa_page_view',
    page_path: path,
    page_location: window.location.href,
    page_title: document.title,
  })
}

export function openCookieSettings() {
  window.dispatchEvent(new Event(CONSENT_EVENT))
}
