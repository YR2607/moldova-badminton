import { Link, Navigate, useParams } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import PageHero from '../components/PageHero'
import PageShell from '../components/PageShell'
import { useSite } from '../content/useSite'
import { documentFilePath, pickLocalized } from '../data/site'
import { useI18n } from '../i18n/useI18n'
import { usePageMeta } from '../seo'

export default function DocumentDetail() {
  const { id = '' } = useParams()
  const { t, locale } = useI18n()
  const { site } = useSite()
  const doc = site.documents.find((item) => item.id === id)

  const title = doc ? pickLocalized(doc.title, locale) : t.documents.title
  const citation = doc ? pickLocalized(doc.citation, locale) : ''
  usePageMeta({ title, description: citation || t.documents.lede })

  if (!id) return <Navigate to="/documents" replace />
  if (!doc) {
    return (
      <PageShell>
        <PageHero
          kicker={t.documents.kicker}
          title={t.documents.title}
          crumbs={[
            { label: t.nav.documents, to: '/documents' },
            { label: t.documents.missingTitle },
          ]}
        />
        <div className="page-body">
          <EmptyState title={t.documents.missingTitle}>{t.documents.missingBody}</EmptyState>
          <p>
            <Link to="/documents">{t.documents.back}</Link>
          </p>
        </div>
      </PageShell>
    )
  }

  const openHref = documentFilePath(doc.id)
  const downloadHref = documentFilePath(doc.id, true)

  return (
    <PageShell>
      <PageHero
        kicker={t.documents.kicker}
        title={title}
        lede={citation || t.documents.lede}
        crumbs={[
          { label: t.nav.documents, to: '/documents' },
          { label: title },
        ]}
      />
      <div className="page-body">
        <div className="doc-detail">
          <p className="doc-link-meta">
            {t.documents.stableLink}:{' '}
            <a href={openHref} target="_blank" rel="noreferrer">
              {openHref}
            </a>
          </p>
          <div className="cta-row">
            <a className="cta primary" href={openHref} target="_blank" rel="noreferrer">
              {t.documents.open}
            </a>
            <a className="cta ghost" href={downloadHref}>
              {t.documents.download}
            </a>
            <Link className="cta ghost" to="/documents">
              {t.documents.back}
            </Link>
          </div>
        </div>
      </div>
    </PageShell>
  )
}
