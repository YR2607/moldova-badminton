import { Link } from 'react-router-dom'
import PageHero from '../components/PageHero'
import PageShell from '../components/PageShell'
import { useI18n } from '../i18n/useI18n'
import { usePageMeta } from '../seo'

export default function NotFound() {
  const { t } = useI18n()
  usePageMeta({ title: t.notFound.title, description: t.notFound.lede })

  return (
    <PageShell>
      <PageHero kicker="404" title={t.notFound.title} lede={t.notFound.lede} crumbs={[{ label: '404' }]} />
      <div className="page-body">
        <Link className="cta primary" to="/">
          {t.notFound.home}
        </Link>
      </div>
    </PageShell>
  )
}
