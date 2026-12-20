// Google Tag Manager, loaded after the page is idle so it never competes with
// first paint. The admin area is never tracked.
const GTM_ID = 'GTM-PGLQFCQX'

type DataLayerWindow = Window & { dataLayer?: Record<string, unknown>[] }

let started = false

function dataLayer() {
  const w = window as DataLayerWindow
  w.dataLayer = w.dataLayer || []
  return w.dataLayer
}

function load() {
  if (started) return
  started = true
  dataLayer().push({ 'gtm.start': Date.now(), event: 'gtm.js' })
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`
  document.head.appendChild(script)
}

export function initAnalytics() {
  if (!import.meta.env.PROD || window.location.pathname.startsWith('/admin')) return
  const start = () => {
    if ('requestIdleCallback' in window) window.requestIdleCallback(load, { timeout: 4000 })
    else setTimeout(load, 2000)
  }
  if (document.readyState === 'complete') start()
  else window.addEventListener('load', start, { once: true })
}

/** Virtual page view for client-side navigation (the first load is tracked by GTM itself). */
export function trackPageView(path: string, first: boolean) {
  if (!import.meta.env.PROD || path.startsWith('/admin') || first) return
  dataLayer().push({
    event: 'spa_page_view',
    page_path: path,
    page_location: window.location.href,
    page_title: document.title,
  })
}
