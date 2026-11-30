import { pickLocalized, type SiteDocument } from '../data/site'
import { useI18n } from '../i18n/useI18n'

export default function DocumentRow({ doc }: { doc: SiteDocument }) {
  const { locale, t } = useI18n()
  return (
    <article className="doc-row">
      <div>
        <h3>
          <a href={doc.href} target="_blank" rel="noreferrer">
            {pickLocalized(doc.title, locale)}
          </a>
        </h3>
        {pickLocalized(doc.citation, locale) ? (
          <p className="doc-cite">{pickLocalized(doc.citation, locale)}</p>
        ) : null}
      </div>
      <a className="doc-open" href={doc.href} target="_blank" rel="noreferrer" aria-label={t.documents.open}>
        ↗
      </a>
    </article>
  )
}
