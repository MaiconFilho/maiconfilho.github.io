import { ArrowRight, Menu } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { parsePath, useLocation } from 'react-router'
import { routePath } from '../../app/localePaths'
import { homeLink, paths } from '../../app/paths'
import { profile, testimonials } from '../../data/portfolio'
import { BrandMark } from '../monogram/BrandMark'
import { LanguageSelect } from './LanguageSelect'
import { PanelDialog } from './PanelDialog'
import { SiteLink } from './SiteLink'

const desktopNavigation = [
  { label: 'home', to: homeLink('home') },
  { label: 'library', to: paths.library },
  { label: 'career', to: paths.career },
  ...(testimonials.length > 0 ? [{ label: 'recommendations', to: paths.recommendations } as const] : []),
] as const

const menuNavigation = [
  { label: 'home', to: homeLink('home') },
  { label: 'services', to: homeLink('services') },
  { label: 'about', to: homeLink('about') },
  { label: 'experience', to: homeLink('experience') },
  { label: 'projects', to: homeLink('projects') },
  { label: 'education', to: homeLink('education') },
  { label: 'contact', to: homeLink('contact') },
  { label: 'library', to: paths.library },
  { label: 'career', to: paths.career },
  ...(testimonials.length > 0 ? [{ label: 'recommendations', to: paths.recommendations } as const] : []),
] as const

interface SiteHeaderProps {
  menuOpen: boolean
  onOpenMenu: () => void
  onDismiss: () => void
}

export function SiteHeader({ menuOpen, onOpenMenu, onDismiss }: SiteHeaderProps) {
  const { t } = useTranslation()
  const { pathname, hash } = useLocation()

  function currentFor(to: string) {
    const destination = parsePath(to)
    const currentPath = routePath(pathname)
    if (currentPath !== destination.pathname) return undefined
    if (destination.hash === hash) return 'location'
    const isHome = to === homeLink('home') && (!hash || hash === '#site-top' || hash === '#page-content')
    return isHome || !destination.hash ? 'page' : undefined
  }

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <SiteLink className="site-brand" to={homeLink('home')} aria-label={`${profile.displayName} · ${t('shell.pages.home')}`}>
          <BrandMark />
        </SiteLink>
        <nav className="site-header__nav" aria-label={t('nav.label')}>
          {desktopNavigation.map(({ label, to }) => (
            <SiteLink key={label} to={to} aria-current={currentFor(to)}>{t(`shell.pages.${label}`)}</SiteLink>
          ))}
        </nav>
        <div className="site-header__actions">
          <LanguageSelect />
          <button
            type="button"
            className="site-control site-menu-trigger"
            aria-controls="site-menu"
            aria-expanded={menuOpen}
            aria-haspopup="dialog"
            onClick={onOpenMenu}
          >
            <Menu size={17} aria-hidden="true" />
            <span>{t('shell.menu')}</span>
          </button>
        </div>
      </div>
      <PanelDialog
        id="site-menu"
        open={menuOpen}
        onDismiss={onDismiss}
        title={t('shell.menu')}
        placement="header"
      >
        <nav className="menu-navigation" aria-label={t('nav.label')}>
          {menuNavigation.map(({ label, to }) => (
            <SiteLink key={label} to={to} aria-current={currentFor(to)} onClick={onDismiss}>
              {t(`shell.pages.${label}`)}
              <ArrowRight size={17} aria-hidden="true" />
            </SiteLink>
          ))}
        </nav>
      </PanelDialog>
    </header>
  )
}
