import type { SiteClub } from '../data/site'
import { formatPhone } from '../data/site'

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  )
}

const ICONS = {
  city: 'M12 21s-7-5.5-7-11a7 7 0 1 1 14 0c0 5.5-7 11-7 11z M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  hall: 'M3 21h18 M5 21V7l7-4 7 4v14 M9 21v-6h6v6',
  contact: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.8.7a2 2 0 0 1 1.7 2z',
}

export default function ClubCard({ club }: { club: SiteClub }) {
  const isPhone = /^[+()\d][\d\s()-]*$/.test(club.contact || '')
  const initial = club.name.trim().charAt(0).toUpperCase()
  return (
    <article className="club-card">
      <div className="club-card-head">
        <span className="club-tile" aria-hidden="true">{initial}</span>
        <div>
          <h3>{club.name}</h3>
          {club.city ? <span className="club-city">{club.city.trim()}</span> : null}
        </div>
      </div>
      <ul className="club-meta">
        {club.hall ? (
          <li>
            <Icon path={ICONS.hall} />
            <span>{club.hall}</span>
          </li>
        ) : null}
        {club.contact ? (
          <li>
            <Icon path={ICONS.contact} />
            <span>
              {isPhone ? <a href={`tel:${club.contact}`}>{formatPhone(club.contact)}</a> : club.contact}
            </span>
          </li>
        ) : null}
      </ul>
    </article>
  )
}
