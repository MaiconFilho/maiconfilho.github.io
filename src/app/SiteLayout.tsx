import { SlidersHorizontal } from 'lucide-react'
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Outlet, useLocation, useNavigate } from 'react-router'
import { AccessibilityPanel } from '../components/preferences/AccessibilityPanel'
import { LabPanel } from '../components/preferences/LabPanel'
import { SiteFooter } from '../components/site/SiteFooter'
import { SiteHeader } from '../components/site/SiteHeader'
import { getLanguage } from '../i18n/resources'
import { SiteHead } from '../seo/SiteHead'
import { applyPreferences, readPreferences, savePreferences } from './preferences'
import type { LabPreferences } from './preferences'
import { focusFragment } from './fragment'
import { localizedPath, pathLanguage, routePath } from './localePaths'
import { useSectionDepth } from './useSectionDepth'

const Constellation = lazy(() => import('../components/site/Constellation'))

type ActivePanel = 'menu' | 'lab' | 'accessibility' | null
export type SiteOutletContext = Pick<LabPreferences, 'sculpture' | 'motion'>

function RouteFocus() {
  const { pathname, hash } = useLocation()
  const lastDestination = useRef({ pathname, hash })

  useEffect(() => {
    const previous = lastDestination.current
    lastDestination.current = { pathname, hash }
    const sameRoute = routePath(previous.pathname) === routePath(pathname)
    if (sameRoute && previous.hash === hash && previous.pathname !== pathname) return
    if (hash) {
      focusFragment(hash)
      return
    }
    if (sameRoute && !previous.hash) return
    window.scrollTo({ top: 0 })
    document.getElementById('page-content')?.focus({ preventScroll: true })
  }, [pathname, hash])

  return null
}

export function SiteLayout() {
  const { t, i18n } = useTranslation()
  const { pathname, search, hash } = useLocation()
  const navigate = useNavigate()
  const [panel, setPanel] = useState<ActivePanel>(null)
  const [preferences, setPreferences] = useState(readPreferences)
  const { lab, accessibility } = preferences
  useSectionDepth(lab.depth && lab.motion > 0 && !accessibility.pauseMotion, pathname)

  useLayoutEffect(() => {
    applyPreferences(preferences)
    savePreferences(preferences)
  }, [preferences])

  useEffect(() => {
    const params = new URLSearchParams(search)
    const requested = getLanguage(params.get('lang'))
    const selected = requested ?? pathLanguage(pathname)
    if (selected && selected !== i18n.resolvedLanguage) void i18n.changeLanguage(selected)
    if (requested) {
      params.delete('lang')
      void navigate({
        pathname: localizedPath(pathname, requested),
        search: params.size ? `?${params}` : '',
        hash,
      }, { replace: true, preventScrollReset: true })
    }
  }, [i18n, navigate, pathname, search, hash])

  const dismiss = () => setPanel(null)

  return (
    <div id="site-top" className="site-shell" tabIndex={-1}>
      <SiteHead />
      <a href="#page-content" className="skip-link">{t('shell.skip')}</a>
      {lab.constellation && (
        <Suspense fallback={null}>
          {import.meta.env.SSR ? <canvas aria-hidden="true" className="site-constellation" /> : <Constellation />}
        </Suspense>
      )}
      <SiteHeader menuOpen={panel === 'menu'} onOpenMenu={() => setPanel('menu')} onDismiss={dismiss} />
      <main id="page-content" className="site-main" tabIndex={-1}>
        <Suspense fallback={<p className="internal-loading" role="status">{t('internal.loading')}</p>}>
          <Outlet context={{
            sculpture: lab.sculpture,
            motion: accessibility.pauseMotion ? 0 : lab.motion / 100,
          } satisfies SiteOutletContext} />
          <RouteFocus />
        </Suspense>
      </main>
      <SiteFooter />
      <button
        type="button"
        className="tool-trigger tool-trigger--lab"
        aria-label={`LAB · ${t('lab.title')}`}
        aria-controls="lab-panel"
        aria-haspopup="dialog"
        aria-expanded={panel === 'lab'}
        onClick={() => setPanel('lab')}
      >
        <SlidersHorizontal size={17} aria-hidden="true" /> LAB
      </button>
      <button
        type="button"
        className="tool-trigger tool-trigger--access"
        aria-label={`Aa · ${t('accessibility.title')}`}
        aria-controls="accessibility-panel"
        aria-haspopup="dialog"
        aria-expanded={panel === 'accessibility'}
        onClick={() => setPanel('accessibility')}
      >
        Aa
      </button>
      <LabPanel
        open={panel === 'lab'}
        onDismiss={dismiss}
        lab={lab}
        onChange={(patch) => setPreferences((current) => ({ ...current, lab: { ...current.lab, ...patch } }))}
      />
      <AccessibilityPanel
        open={panel === 'accessibility'}
        onDismiss={dismiss}
        settings={accessibility}
        onChange={(patch) => setPreferences((current) => ({ ...current, accessibility: { ...current.accessibility, ...patch } }))}
      />
    </div>
  )
}
