import { useI18n } from '../i18n/useI18n'

type Props = {
  src?: string
  alt?: string
  ratio?: 'wide' | 'card' | 'square'
  eager?: boolean
  className?: string
}

export default function MediaImage({ src, alt = '', ratio = 'wide', eager, className = '' }: Props) {
  const { t } = useI18n()
  const cls = `media media-${ratio} ${className}`.trim()
  if (!src) {
    return (
      <div className={`${cls} media-ph`} aria-hidden="true">
        <span>{t.common.photoLater}</span>
      </div>
    )
  }
  return (
    <div className={cls}>
      <img fetchPriority={eager ? 'high' : 'auto'} src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />
    </div>
  )
}
