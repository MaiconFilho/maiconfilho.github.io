import '@fontsource-variable/geist'
import './styles/global.css'

import { lazy, StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { I18nextProvider } from 'react-i18next'
import { BrowserRouter } from 'react-router'
import { AppRoutes } from './app/AppRoutes'
import type { RoutePages } from './app/AppRoutes'
import { defaultAccessibility, defaultLab, readPreferences } from './app/preferences'
import { i18n, ready } from './i18n'
import { getLocaleTag } from './i18n/resources'

const pages: RoutePages = {
  LibraryPage: lazy(() => import('./pages/LibraryPage')),
  CareerPage: lazy(() => import('./pages/CareerPage')),
  ProjectPage: lazy(() => import('./pages/ProjectPage')),
  RecommendationsPage: lazy(() => import('./pages/RecommendationsPage')),
}

const root = document.getElementById('root')

if (!root) {
  throw new Error('Missing React root element')
}

void ready.then(() => {
  const app = (
    <StrictMode>
      <I18nextProvider i18n={i18n}>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <AppRoutes components={pages} />
        </BrowserRouter>
      </I18nextProvider>
    </StrictMode>
  )
  const defaultPreferences = { lab: defaultLab, accessibility: defaultAccessibility }
  const canHydrate = root.dataset.staticPath === window.location.pathname
    && root.dataset.staticLang === getLocaleTag(i18n.resolvedLanguage)
    && root.dataset.staticYear === String(new Date().getFullYear())
    && window.location.search.length === 0
    && JSON.stringify(readPreferences()) === JSON.stringify(defaultPreferences)

  if (canHydrate) hydrateRoot(root, app)
  else createRoot(root).render(app)
})
