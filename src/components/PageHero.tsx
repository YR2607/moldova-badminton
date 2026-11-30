import type { ReactNode } from 'react'
import Breadcrumbs from './Breadcrumbs'

type Props = {
  kicker: string
  title: string
  lede?: string
  meta?: ReactNode
  crumbs?: { to?: string; label: string }[]
}

export default function PageHero({ kicker, title, lede, meta, crumbs }: Props) {
  return (
    <header className="page-hero">
      <div className="page-hero-inner">
        {crumbs ? <Breadcrumbs items={crumbs} /> : null}
        <p className="kicker">{kicker}</p>
        <h1>{title}</h1>
        {lede ? <p className="lede">{lede}</p> : null}
        {meta ? <div className="page-hero-meta">{meta}</div> : null}
      </div>
    </header>
  )
}
