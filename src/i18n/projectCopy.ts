import type { i18n } from 'i18next'
import type { Project, ProjectCopy } from '../data/portfolio'
import { getLocaleTag } from './resources'

export function getProjectCopy(translation: i18n, project: Project): ProjectCopy {
  const numbers = new Intl.NumberFormat(getLocaleTag(translation.resolvedLanguage))
  const facts = Object.fromEntries(
    Object.entries(project.facts ?? {}).map(([key, value]) => [key, numbers.format(value)]),
  )

  const t = translation.getFixedT(null, 'projects')
  return t(project.slug, { returnObjects: true, ...facts })
}
