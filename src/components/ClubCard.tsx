import type { SiteClub } from '../data/site'
import { formatPhone } from '../data/site'
import { useI18n } from '../i18n/useI18n'

export default function ClubCard({ club }: { club: SiteClub }) {
  const { t } = useI18n()
  const isPhone = /^[+()\d][\d\s()-]*$/.test(club.contact || '')
  return (
    <article className="club-card">
      <h3>{club.name}</h3>
      <dl>
        {club.city ? (
          <div>
            <dt>{t.clubs.cityLabel}</dt>
            <dd>{club.city}</dd>
          </div>
        ) : null}
        {club.hall ? (
          <div>
            <dt>{t.clubs.hallLabel}</dt>
            <dd>{club.hall}</dd>
          </div>
        ) : null}
        {club.contact ? (
          <div>
            <dt>{t.clubs.contactLabel}</dt>
            <dd>
              {isPhone ? <a href={`tel:${club.contact}`}>{formatPhone(club.contact)}</a> : club.contact}
            </dd>
          </div>
        ) : null}
      </dl>
    </article>
  )
}
