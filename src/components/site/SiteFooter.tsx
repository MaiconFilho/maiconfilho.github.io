import { ArrowUp } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { profile } from '../../data/portfolio'

export function SiteFooter() {
  const { t } = useTranslation()
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <small>{t('shell.copyright', { year: new Date().getFullYear(), name: profile.displayName })}</small>
        <a className="site-footer__top" href="#site-top">
          {t('shell.backToTop')} <ArrowUp size={15} aria-hidden="true" />
        </a>
      </div>
    </footer>
  )
}
