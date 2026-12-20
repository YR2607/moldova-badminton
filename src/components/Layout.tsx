import { Suspense, useId, useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { formatPhone, primaryPerson, primaryPhone, socialEntries } from '../data/site'
import { useI18n } from '../i18n/useI18n'
import LangSwitch from './LangSwitch'
import CookieBanner from './CookieBanner'
import { openCookieSettings } from '../analytics'
import { useSite } from '../content/useSite'

const NAV_KEYS = [
  { to: '/', key: 'home' as const },
  { to: '/about', key: 'about' as const },
  { to: '/competitions', key: 'competitions' as const },
  { to: '/news', key: 'news' as const },
  { to: '/clubs', key: 'clubs' as const },
  { to: '/team', key: 'team' as const },
  { to: '/documents', key: 'documents' as const },
  { to: '/contact', key: 'contact' as const },
]

const FOOT_KEYS = NAV_KEYS.filter((item) => item.to !== '/')

const INTL_ORGS = [
  { key: 'bwf', label: 'Badminton World Federation', href: 'https://bwfbadminton.com', logo: '/bwf-logo.svg' },
  { key: 'bec', label: 'Badminton Europe', href: 'https://badmintoneurope.com', logo: '/bec-logo.webp' },
]

const COPYRIGHT_YEAR = new Date().getFullYear()

export default function Layout() {
  const { t } = useI18n()
  const { site, loading, failed } = useSite()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuId = useId()
  const closeMenu = () => setMenuOpen(false)

  const person = primaryPerson(site.contact)
  const phone = primaryPhone(site.contact)
  const socials = socialEntries(site.contact.social)

  return (
    <div className="page">
      <a className="skip" href="#main">
        {t.a11y.skip}
      </a>

      <header className="top">
        <Link to="/" className="brand-link" onClick={closeMenu}>
          <img
            className="brand-logo"
            src="/brand.webp"
            alt=""
            width={192}
            height={126}
          />
          <span className="brand-name">
            {t.brand.line1}
            <span>{t.brand.line2}</span>
          </span>
        </Link>

        <nav className="nav" aria-label={t.a11y.mainNav}>
          {NAV_KEYS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => (isActive ? 'active' : undefined)}
            >
              {t.nav[item.key]}
            </NavLink>
          ))}
        </nav>

        <LangSwitch />

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls={menuId}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="sr-only">{menuOpen ? t.a11y.closeMenu : t.a11y.openMenu}</span>
          <span aria-hidden="true" />
          <span aria-hidden="true" />
        </button>
      </header>

      {menuOpen ? (
        <nav id={menuId} className="mobile-nav" aria-label={t.a11y.mobileNav}>
          {NAV_KEYS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'} onClick={closeMenu}>
              {t.nav[item.key]}
            </NavLink>
          ))}
        </nav>
      ) : null}

      <main id="main" aria-busy={loading}>
        {failed ? (
          <p className="notice" role="alert">
            {t.common.loadError}
          </p>
        ) : null}
        {loading ? null : <Suspense fallback={<div className="news-loading" aria-busy="true" />}><Outlet /></Suspense>}
      </main>

      <footer className="foot">
        <div className="foot-grid">
          <div className="foot-col foot-col-brand">
            <img
              className="foot-logo"
              src="/foot.webp"
              alt={t.brand.full}
              width={192}
              height={126}
            />
            <h2>{t.footer.federation}</h2>
            <p className="muted foot-blurb">{t.footer.blurb}</p>
            <ul className="foot-contact">
              {person?.name ? <li>{person.name}</li> : null}
              {site.contact.email ? (
                <li>
                  <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
                </li>
              ) : null}
              {phone ? (
                <li>
                  <a href={`tel:${phone}`}>{formatPhone(phone)}</a>
                </li>
              ) : null}
            </ul>
          </div>

          <nav className="foot-col" aria-label={t.footer.sections}>
            <h2>{t.footer.sections}</h2>
            <ul className="foot-links">
              {FOOT_KEYS.map((item) => (
                <li key={item.to}>
                  <Link to={item.to}>{t.nav[item.key]}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="foot-col">
            <h2>{t.footer.international}</h2>
            <div className="partners" aria-label={t.a11y.partners}>
              {INTL_ORGS.map((org) => (
                <a
                  key={org.key}
                  className={`partner-card partner-${org.key}`}
                  href={org.href}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="partner-logo" aria-hidden="true">
                    <img src={org.logo} width={org.key === 'bwf' ? 180 : 200} height={org.key === 'bwf' ? 146 : 265} alt="" loading="lazy" />
                  </span>
                  <span className="partner-text">
                    <strong>{org.key.toUpperCase()}</strong>
                    <small>{org.label}</small>
                  </span>
                </a>
              ))}
            </div>
          </div>

          <div className="foot-col">
            <h2>{t.footer.social}</h2>
            {socials.length > 0 ? (
              <ul className="foot-links">
                {socials.map((item) => (
                  <li key={item.key}>
                    <a href={item.href} target="_blank" rel="noreferrer">
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted foot-note">{t.footer.partnersNote}</p>
            )}
          </div>
        </div>
        <div className="foot-bottom">
          <p>
            © {COPYRIGHT_YEAR} {t.brand.full} · {t.brand.abbr}
          </p>
          <p>{t.footer.dataNote}</p>
          <Link className="foot-cookie" to="/privacy">
            {t.footer.privacy}
          </Link>
          <button type="button" className="foot-cookie" onClick={openCookieSettings}>
            {t.cookies.settings}
          </button>
        </div>
      </footer>
      <CookieBanner />
    </div>
  )
}
