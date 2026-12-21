import { useTranslation } from 'react-i18next'
import { paths } from '../app/paths'
import { SiteLink } from '../components/site/SiteLink'
import { profile } from '../data/portfolio'

export function NotFoundPage() {
  const { t } = useTranslation()
  const title = t('pages.notFound.title')

  return (
    <div className="foundation">
      <article className="foundation__panel">
        <div className="foundation__body">
          <p className="foundation__label">{profile.displayName}</p>
          <h1 className="foundation__title">{title}</h1>
          <p className="foundation__description">{t('pages.notFound.description')}</p>
          <div className="foundation__links">
            <SiteLink className="foundation__action" to={paths.home}>
              <span aria-hidden="true">←</span> {t('nav.home')}
            </SiteLink>
          </div>
        </div>
      </article>
    </div>
  )
}
