import MediaImage from './MediaImage'
import { memberName, type SiteTeamMember } from '../data/site'
import { useI18n } from '../i18n/useI18n'

export default function AthleteCard({ member }: { member: SiteTeamMember }) {
  const { t } = useI18n()
  return (
    <article className="athlete-card">
      <MediaImage src={member.photo} alt={memberName(member)} ratio="square" />
      <div className="athlete-card-body">
        <h3>{memberName(member)}</h3>
        <ul>
          {member.rank ? <li>{t.team.rank}: {member.rank}</li> : null}
          {member.club ? <li>{t.team.club}: {member.club}</li> : null}
          {member.coach ? <li>{t.team.coach}: {member.coach}</li> : null}
        </ul>
      </div>
    </article>
  )
}
