import AthleteCard from '../components/AthleteCard'
import EmptyState from '../components/EmptyState'
import PageHero from '../components/PageHero'
import PageShell from '../components/PageShell'
import { useSite } from '../content/useSite'
import { documentFilePath, teamGroups } from '../data/site'
import { useI18n } from '../i18n/useI18n'
import { usePageMeta } from '../seo'

const RANK_CLASS: Record<string, string> = {
  MS: 'rank-ms',
  CMS: 'rank-cms',
  I: 'rank-1',
  II: 'rank-2',
}

function RankBadge({ rank }: { rank?: string }) {
  if (!rank) return null
  return <span className={`rank-badge ${RANK_CLASS[rank] ?? 'rank-other'}`}>{rank}</span>
}

export default function Team() {
  const { t } = useI18n()
  const { site } = useSite()
  usePageMeta({ title: t.team.title, description: t.team.lede })
  const groups = teamGroups(site.team)
  const roster = site.teamRoster
  const rosterDoc = site.documents.find((doc) => doc.tag === 'team-roster' && doc.href)

  if (roster) {
    const total = roster.groups.reduce((sum, group) => sum + group.athletes.length, 0)
    return (
      <PageShell>
        <PageHero
          kicker={t.team.kicker}
          title={`${t.team.title} ${roster.year}`}
          lede={t.team.lede}
          crumbs={[{ label: t.nav.team }]}
        />

        <div className="page-body page-body-wide">
          <div className="roster-head">
            <h2 className="list-heading">
              {t.team.roster.title}
              <span className="muted"> · {total} {t.team.membersLabel}</span>
            </h2>
            <details className="roster-legend">
              <summary>{t.team.roster.legend}</summary>
              <ul>
                <li>
                  <RankBadge rank="MS" /> {t.team.roster.ranks.ms}
                </li>
                <li>
                  <RankBadge rank="CMS" /> {t.team.roster.ranks.cms}
                </li>
                <li>
                  <RankBadge rank="I" /> {t.team.roster.ranks.cat1}
                </li>
                <li>
                  <RankBadge rank="II" /> {t.team.roster.ranks.cat2}
                </li>
              </ul>
            </details>
          </div>

          {roster.groups.map((group) => (
            <section className="roster-group" key={group.key}>
              <h3 className="roster-group-title">
                {t.team.roster.groups[group.key as keyof typeof t.team.roster.groups] ?? group.key}
                <span className="roster-count">{group.athletes.length}</span>
              </h3>
              <ul className="roster-rows">
                {group.athletes.map((athlete, index) => (
                  <li className="roster-row" key={`${group.key}-${index}`}>
                    <span className="roster-num">{index + 1}</span>
                    <div className="roster-main">
                      <strong>{athlete.name}</strong>
                      <span className="muted roster-meta">
                        {[
                          athlete.birth,
                          athlete.event
                            ? t.team.roster.events[
                                athlete.event as keyof typeof t.team.roster.events
                              ] ?? athlete.event
                            : null,
                          athlete.club,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    </div>
                    <RankBadge rank={athlete.rank} />
                    {athlete.coach ? (
                      <span className="roster-coach" title={t.team.coach}>
                        {athlete.coach}
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ))}

          {rosterDoc ? (
            <section className="roster-doc">
              <h3 className="roster-group-title">{t.team.roster.officialDoc}</h3>
              <div className="roster-pdf">
                <iframe
                  src={documentFilePath(rosterDoc.id)}
                  title={t.team.roster.officialDoc}
                  loading="lazy"
                />
              </div>
              <a
                className="doc-open roster-pdf-link"
                href={documentFilePath(rosterDoc.id)}
                target="_blank"
                rel="noreferrer"
              >
                {t.team.roster.openPdf} →
              </a>
            </section>
          ) : null}
        </div>
      </PageShell>
    )
  }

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
