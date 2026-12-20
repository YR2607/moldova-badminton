import { isCancelledName, type TournamentStatus } from '../data/site'
import { useI18n } from '../i18n/useI18n'

export default function StatusChip({ status, name }: { status: TournamentStatus; name?: string }) {
  const { t } = useI18n()
  const shown = isCancelledName(name) ? 'cancelled' : status
  return <span className={`status-chip status-${shown}`}>{t.status[shown]}</span>
}
