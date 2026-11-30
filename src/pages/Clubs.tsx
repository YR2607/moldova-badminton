import { useMemo, useState } from 'react'
import ClubCard from '../components/ClubCard'
import EmptyState from '../components/EmptyState'
import PageHero from '../components/PageHero'
import PageShell from '../components/PageShell'
import { useSite } from '../content/useSite'
import { useI18n } from '../i18n/useI18n'
import { usePageMeta } from '../seo'

export default function Clubs() {
  const { t } = useI18n()
  const { site } = useSite()
  const [city, setCity] = useState('')
  usePageMeta({ title: t.clubs.title, description: t.clubs.lede })

  const cities = useMemo(
    () => [...new Set(site.clubs.map((club) => club.city).filter(Boolean))].sort(),
    [site.clubs],
  )
  const clubs = city ? site.clubs.filter((club) => club.city === city) : site.clubs

  return (
    <PageShell>
      <PageHero
        kicker={t.clubs.kicker}
        title={t.clubs.title}
        lede={t.clubs.lede}
        crumbs={[{ label: t.nav.clubs }]}
      />

      <div className="page-body page-body-wide">
        {cities.length > 1 ? (
          <div className="filters" role="group" aria-label={t.clubs.cityLabel}>
            <button
              type="button"
              className={city === '' ? 'active' : undefined}
              onClick={() => setCity('')}
            >
              {t.clubs.allCities}
            </button>
            {cities.map((name) => (
              <button
                key={name}
                type="button"
                className={city === name ? 'active' : undefined}
                onClick={() => setCity(name)}
              >
                {name}
              </button>
            ))}
          </div>
        ) : null}

        {clubs.length === 0 ? (
          <EmptyState title={t.clubs.emptyTitle}>{t.clubs.emptyBody}</EmptyState>
        ) : (
          <div className="club-grid">
            {clubs.map((club) => (
              <ClubCard key={club.id} club={club} />
            ))}
          </div>
        )}
      </div>
    </PageShell>
  )
}
