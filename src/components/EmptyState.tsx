import type { ReactNode } from 'react'

type Props = {
  title: string
  children: ReactNode
}

export default function EmptyState({ title, children }: Props) {
  return (
    <div className="empty-state" role="status">
      <span className="empty-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4.5" width="18" height="16.5" rx="2.5" />
          <path d="M3 9.5h18M8 2.5v4M16 2.5v4" />
          <path d="M8.5 14.5l2.3 2.3 4.7-4.8" />
        </svg>
      </span>
      <strong>{title}</strong>
      {children}
    </div>
  )
}
