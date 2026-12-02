import { Link } from 'react-router-dom'
import MediaImage from '../components/MediaImage'
import PageHero from '../components/PageHero'
import PageShell from '../components/PageShell'
import { useSite } from '../content/useSite'
import { newsParagraphs, pickLocalized, socialEntries } from '../data/site'
import { useI18n } from '../i18n/useI18n'
import { usePageMeta } from '../seo'

const INTL = [
  { abbr: 'BWF', name: 'Badminton World Federation', href: 'https://bwfbadminton.com', logo: '/bwf-logo.svg' },
  { abbr: 'BEC', name: 'Badminton Europe', href: 'https://badmintoneurope.com', logo: '/bec-logo.jpg' },
]

export default function About() {
  const { locale, t } = useI18n()
  const { site } = useSite()
  const about = site.about
  usePageMeta({ title: pickLocalized(about.title, locale), description: pickLocalized(about.lede, locale) })
  const intro = newsParagraphs(pickLocalized(about.intro, locale) || about.intro.ro)
  const socials = socialEntries(site.contact.social)

  return (
    <PageShell>
      <PageHero
        kicker={t.about.kicker}
        title={pickLocalized(about.title, locale)}
        lede={pickLocalized(about.lede, locale)}
        crumbs={[{ label: t.nav.about }]}
      />

      <div className="page-body page-body-wide">
        <div className="prose">
          {intro.map((paragraph) => (
            <p key={paragraph.slice(0, 48)}>{paragraph}</p>
          ))}
        </div>

        {about.activities.length > 0 ? (
          <section aria-labelledby="about-activities">
            <h2 className="list-heading" id="about-activities">
              {pickLocalized(about.activitiesTitle, locale)}
            </h2>
            <ul className="dev-list">
              {about.activities.map((item) => (
                <li key={item.id}>{pickLocalized(item.text, locale)}</li>
              ))}
            </ul>
          </section>
        ) : null}

        <section aria-labelledby="about-intl">
          <h2 className="list-heading" id="about-intl">
            {t.about.intlTitle}
          </h2>
          <p className="prose-p intl-lede">{t.about.intlBody}</p>
          <div className="intl-grid">
            {INTL.map((org) => (
              <a key={org.abbr} className="intl-card intl-card-wide" href={org.href} target="_blank" rel="noreferrer">
                <span className="intl-logo" aria-hidden="true">
                  <img src={org.logo} alt="" loading="lazy" />
                </span>
                <span className="intl-text">
                  <strong>{org.abbr}</strong>
                  <span>{org.name}</span>
                  <small>{org.abbr === 'BWF' ? t.about.bwfDesc : t.about.becDesc}</small>
                </span>
              </a>
            ))}
          </div>
        </section>

        <section aria-labelledby="about-leadership">
          <h2 className="list-heading" id="about-leadership">
            {pickLocalized(about.leadershipTitle, locale)}
          </h2>
          {about.leadership.length === 0 ? (
            <p className="placeholder">{t.about.leadershipBody}</p>
          ) : (
            <div className="athlete-grid">
              {about.leadership.map((person) => (
                <article className="athlete-card" key={person.id}>
                  <MediaImage src={person.photo} alt={person.name} ratio="square" />
                  <div className="athlete-card-body">
                    <h3>{person.name}</h3>
                    {pickLocalized(person.role, locale) ? (
                      <ul>
                        <li>{pickLocalized(person.role, locale)}</li>
                      </ul>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <div className="prose">
          <h2 className="list-heading">{t.about.docsTitle}</h2>
          <p>
            {t.about.docsBodyBefore} <Link to="/documents">{t.about.docsLink}</Link>
          </p>
          {socials.length > 0 ? (
            <p>
              {t.contact.social}:{' '}
              {socials.map((item, index) => (
                <span key={item.key}>
                  {index > 0 ? ' · ' : null}
                  <a href={item.href} target="_blank" rel="noreferrer">
                    {item.label}
                  </a>
                </span>
              ))}
            </p>
          ) : null}
        </div>
      </div>
    </PageShell>
  )
}
