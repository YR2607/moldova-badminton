import type { TournamentStatus } from '../data/site'
import { useI18n } from '../i18n/useI18n'

export default function StatusChip({ status }: { status: TournamentStatus }) {
  const { t } = useI18n()
  return <span className={`status-chip status-${status}`}>{t.status[status]}</span>
}
