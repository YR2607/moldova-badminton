import { documentFilePath, pickLocalized, type SiteDocument } from '../data/site'
import { useI18n } from '../i18n/useI18n'

export default function DocumentRow({ doc }: { doc: SiteDocument }) {
  const { locale, t } = useI18n()
  const title = pickLocalized(doc.title, locale)
  const citation = pickLocalized(doc.citation, locale)
  const openHref = documentFilePath(doc.id)

  return (
    <article className="doc-row">
      <div className="doc-row-copy">
        <h3>
          <a href={openHref} target="_blank" rel="noreferrer">
            {title}
          </a>
        </h3>
        {citation ? <p className="doc-cite">{citation}</p> : null}
      </div>
      <div className="doc-row-actions">
        <a className="cta ghost doc-action" href={openHref} target="_blank" rel="noreferrer">
          {t.documents.open}
        </a>
      </div>
    </article>
  )
}
