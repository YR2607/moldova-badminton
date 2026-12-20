import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CONSENT_EVENT, getConsent, setConsent } from '../analytics'
import { useI18n } from '../i18n/useI18n'

export default function CookieBanner() {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    // Shown after mount so it never competes with the first paint.
    const timer = setTimeout(() => setOpen(getConsent() === null), 800)
    const reopen = () => setOpen(true)
    window.addEventListener(CONSENT_EVENT, reopen)
    return () => {
      clearTimeout(timer)
      window.removeEventListener(CONSENT_EVENT, reopen)
    }
  }, [])

  if (!open) return null

  const choose = (value: 'granted' | 'denied') => {
    setConsent(value)
    setOpen(false)
  }

  return (
    <div className="cookie" role="region" aria-label={t.cookies.label}>
      <p className="cookie-text">
        {t.cookies.text} <Link to="/privacy">{t.footer.privacy}</Link>.
      </p>
      <div className="cookie-actions">
        <button type="button" className="cookie-btn" onClick={() => choose('denied')}>
          {t.cookies.decline}
        </button>
        <button type="button" className="cookie-btn cookie-btn-primary" onClick={() => choose('granted')}>
          {t.cookies.accept}
        </button>
      </div>
    </div>
  )
}
