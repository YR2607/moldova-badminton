import { Link } from 'react-router-dom'
import PageHero from '../components/PageHero'
import PageShell from '../components/PageShell'
import { useSite } from '../content/useSite'
import { openCookieSettings } from '../analytics'
import { PRIVACY_UPDATED, privacy } from '../data/privacy'
import { useI18n } from '../i18n/useI18n'
import { usePageMeta } from '../seo'

export default function Privacy() {
  const { t, locale } = useI18n()
  const { site } = useSite()
  const doc = privacy[locale]
  const email = site.contact.email
  usePageMeta({ title: doc.title, description: doc.lede })

  return (
    <PageShell>
      <PageHero
        kicker={doc.kicker}
        title={doc.title}
        lede={doc.lede}
        meta={
          <span>
            {doc.updatedLabel}: <time dateTime={PRIVACY_UPDATED}>{PRIVACY_UPDATED}</time>
          </span>
        }
        crumbs={[{ label: doc.title }]}
      />
      <div className="page-body">
        <div className="prose">
          {doc.sections.map((s) => (
            <section key={s.h} className="prose">
              <h2>{s.h}</h2>
              {s.p?.map((x) => <p key={x}>{x}</p>)}
              {s.li ? <ul>{s.li.map((x) => <li key={x}>{x}</li>)}</ul> : null}
              {s.after?.map((x) => <p key={x}>{x}</p>)}
            </section>
          ))}
          <section className="prose">
            <h2>{doc.contactLabel}</h2>
            <p>
              {email ? <a href={`mailto:${email}`}>{email}</a> : null}
              {email ? ' · ' : null}
              <Link to="/contact">{t.nav.contact}</Link>
            </p>
            <p>
              <button type="button" className="cta" onClick={openCookieSettings}>
                {doc.settingsButton}
              </button>
            </p>
          </section>
        </div>
      </div>
    </PageShell>
  )
}
