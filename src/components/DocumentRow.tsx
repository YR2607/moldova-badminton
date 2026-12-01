import { Link } from 'react-router-dom'
import {
  documentFilePath,
  documentPagePath,
  pickLocalized,
  type SiteDocument,
} from '../data/site'
import { useI18n } from '../i18n/useI18n'

export default function DocumentRow({ doc }: { doc: SiteDocument }) {
  const { locale, t } = useI18n()
  const title = pickLocalized(doc.title, locale)
  const citation = pickLocalized(doc.citation, locale)
  const openHref = documentFilePath(doc.id)
  const downloadHref = documentFilePath(doc.id, true)

  return (
    <article className="doc-row">
      <div className="doc-row-copy">
        <h3>
          <Link to={documentPagePath(doc.id)}>{title}</Link>
        </h3>
        {citation ? <p className="doc-cite">{citation}</p> : null}
        <p className="doc-link-meta">
          <a href={openHref} target="_blank" rel="noreferrer">
            {openHref}
          </a>
        </p>
      </div>
      <div className="doc-row-actions">
        <a className="cta ghost doc-action" href={openHref} target="_blank" rel="noreferrer">
          {t.documents.open}
        </a>
        <a className="cta primary doc-action" href={downloadHref}>
          {t.documents.download}
        </a>
      </div>
    </article>
  )
}
