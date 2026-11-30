import AthleteCard from '../components/AthleteCard'
import EmptyState from '../components/EmptyState'
import PageHero from '../components/PageHero'
import PageShell from '../components/PageShell'
import { useSite } from '../content/useSite'
import { teamGroups } from '../data/site'
import { useI18n } from '../i18n/useI18n'
import { usePageMeta } from '../seo'

export default function Team() {
  const { t } = useI18n()
  const { site } = useSite()
  usePageMeta({ title: t.team.title, description: t.team.lede })
  const groups = teamGroups(site.team)

  return (
    <PageShell>
      <PageHero
        kicker={t.team.kicker}
        title={t.team.title}
        lede={t.team.lede}
        crumbs={[{ label: t.nav.team }]}
      />

      <div className="page-body page-body-wide">
        {groups.length === 0 ? (
          <>
            <ul className="team-cats">
              {(['u13', 'u15', 'u17', 'senior'] as const).map((cat) => (
                <li key={cat}>{t.team.categories[cat]}</li>
              ))}
            </ul>
            <EmptyState title={t.team.emptyTitle}>{t.team.emptyBody}</EmptyState>
          </>
        ) : (
          groups.map((group) => (
            <section className="team-group" key={group.category}>
              <h2 className="list-heading">
                {t.team.categories[group.category]}
                <span className="muted"> · {group.members.length}</span>
              </h2>
              <div className="athlete-grid">
                {group.members.map((member) => (
                  <AthleteCard key={member.id} member={member} />
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </PageShell>
  )
}
