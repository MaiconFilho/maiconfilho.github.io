import type { ComponentType } from 'react'
import { Route, Routes } from 'react-router'
import { testimonials } from '../data/portfolio'
import { NotFoundPage } from '../pages/NotFoundPage'
import { HomePage } from '../pages/HomePage'
import { localizedPrefixes } from './localePaths'
import { paths } from './paths'
import { SiteLayout } from './SiteLayout'

export interface RoutePages {
  LibraryPage: ComponentType
  CareerPage: ComponentType
  ProjectPage: ComponentType
  RecommendationsPage: ComponentType
}

export function AppRoutes({ components }: { components: RoutePages }) {
  const { LibraryPage, CareerPage, ProjectPage, RecommendationsPage } = components
  const pages = (
    <>
      <Route index element={<HomePage />} />
      <Route path={paths.library.slice(1)} element={<LibraryPage />} />
      <Route path={paths.career.slice(1)} element={<CareerPage />} />
      {testimonials.length > 0 && <Route path={paths.recommendations.slice(1)} element={<RecommendationsPage />} />}
      <Route path={paths.project.slice(1)} element={<ProjectPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </>
  )

  return (
    <Routes>
      <Route element={<SiteLayout />}>
        {pages}
        {localizedPrefixes.map((language) => <Route key={language} path={language}>{pages}</Route>)}
      </Route>
    </Routes>
  )
}
