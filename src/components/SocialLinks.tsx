import { socialEntries } from '../data/site'
import { useSite } from '../content/useSite'

export default function SocialLinks({ className = '' }: { className?: string }) {
  const { site } = useSite()
  const socials = socialEntries(site.contact.social)
  if (socials.length === 0) return null
  return (
    <ul className={`social-list ${className}`.trim()}>
      {socials.map((item) => (
        <li key={item.key}>
          <a href={item.href} target="_blank" rel="noreferrer" aria-label={item.label}>
            {item.label}
          </a>
        </li>
      ))}
    </ul>
  )
}
