import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/useI18n'

type Crumb = { to?: string; label: string }

export default function Breadcrumbs({ items }: { items: Crumb[] }) {
  const { t } = useI18n()
  return (
    <nav className="breadcrumbs" aria-label={t.a11y.breadcrumbs}>
      <ol>
        <li>
          <Link to="/">{t.nav.home}</Link>
        </li>
        {items.map((item, index) => (
          <li key={index} aria-current={index === items.length - 1 ? 'page' : undefined}>
            {item.to && index < items.length - 1 ? (
              <Link to={item.to}>{item.label}</Link>
            ) : (
              <span>{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
