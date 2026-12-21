import i18next from 'i18next'
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { I18nextProvider } from 'react-i18next'
import { StaticRouter } from 'react-router'
import { AppRoutes } from './app/AppRoutes'
import { translationOptions } from './i18n/options'
import type { Language } from './i18n/resources'
import CareerPage from './pages/CareerPage'
import LibraryPage from './pages/LibraryPage'
import ProjectPage from './pages/ProjectPage'
import RecommendationsPage from './pages/RecommendationsPage'
import { getPageMetadata, renderMetadata } from './seo/metadata'

export { robotsFile, siteMap, staticLocations } from './seo/metadata'
export const basePath = import.meta.env.BASE_URL
const pages = { CareerPage, LibraryPage, ProjectPage, RecommendationsPage }

export async function renderPage(path: string, language: Language) {
  const translation = i18next.createInstance()
  await translation.init({ ...translationOptions, lng: language })
  const base = import.meta.env.BASE_URL
  const location = `${base.slice(0, -1)}${path}`

  const markup = renderToString(
    <StrictMode>
      <I18nextProvider i18n={translation}>
        <StaticRouter basename={base} location={location}>
          <AppRoutes components={pages} />
        </StaticRouter>
      </I18nextProvider>
    </StrictMode>,
  )

  const metadata = getPageMetadata(path, translation)
  return { markup, lang: metadata.lang, head: renderMetadata(metadata) }
}
