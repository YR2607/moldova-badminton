import PageHero from '../components/PageHero'
import PageShell from '../components/PageShell'
import { useSite } from '../content/useSite'
import { formatPhone, socialEntries } from '../data/site'
import { useI18n } from '../i18n/useI18n'
import { usePageMeta } from '../seo'

export default function Contact() {
  const { t } = useI18n()
  const { site } = useSite()
  const c = t.contact
  usePageMeta({ title: c.title, description: c.lede })
  const socials = socialEntries(site.contact.social)
  const personPhones = new Set(site.contact.people.map((person) => person.phone).filter(Boolean))
  const phones = site.contact.phones.filter((phone) => !personPhones.has(phone))

  return (
    <PageShell>
      <PageHero
        kicker={c.kicker}
        title={c.title}
        lede={c.lede}
        crumbs={[{ label: t.nav.contact }]}
      />

      <div className="page-body">
        <div className="contact-cards">
          {site.contact.email ? (
            <div className="contact-card">
              <h2>{c.email}</h2>
              <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
            </div>
          ) : null}
          {phones.map((phone) => (
            <div className="contact-card" key={phone}>
              <h2>{c.phone}</h2>
              <a href={`tel:${phone}`}>{formatPhone(phone)}</a>
            </div>
          ))}
          {site.contact.people.map((person) => (
            <div className="contact-card" key={person.id}>
              <h2>{person.name || c.name}</h2>
              {person.phone ? (
                <a href={`tel:${person.phone}`}>{formatPhone(person.phone)}</a>
              ) : (
                <span>—</span>
              )}
            </div>
          ))}
          {socials.length > 0 ? (
            <div className="contact-card">
              <h2>{c.social}</h2>
              <ul className="social-list">
                {socials.map((item) => (
                  <li key={item.key}>
                    <a href={item.href} target="_blank" rel="noreferrer">
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </PageShell>
  )
}
