import DocumentRow from '../components/DocumentRow'
import EmptyState from '../components/EmptyState'
import PageHero from '../components/PageHero'
import PageShell from '../components/PageShell'
import { useSite } from '../content/useSite'
import { useI18n } from '../i18n/useI18n'
import { usePageMeta } from '../seo'

export default function Documents() {
  const { t } = useI18n()
  const { site } = useSite()
  usePageMeta({ title: t.documents.title, description: t.documents.lede })

  return (
    <PageShell>
      <PageHero
        kicker={t.documents.kicker}
        title={t.documents.title}
        lede={t.documents.lede}
        crumbs={[{ label: t.nav.documents }]}
      />

      <div className="page-body page-body-wide">
        {site.documents.length === 0 ? (
          <EmptyState title={t.documents.title}>{t.documents.lede}</EmptyState>
        ) : (
          <div className="doc-stack">
            {site.documents.map((doc) => (
              <DocumentRow key={doc.id} doc={doc} />
            ))}
          </div>
        )}
      </div>
    </PageShell>
  )
}
