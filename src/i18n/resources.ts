import en from './locales/en.json'
import es from './locales/es.json'
import pt from './locales/pt.json'
import homeEn from './locales/home/en.json'
import homeEs from './locales/home/es.json'
import homePt from './locales/home/pt.json'
import internalEn from './locales/internal/en.json'
import internalEs from './locales/internal/es.json'
import internalPt from './locales/internal/pt.json'
import projectEn from './locales/projects/en.json'
import projectEs from './locales/projects/es.json'
import projectPt from './locales/projects/pt.json'
import careerEn from './locales/career/en.json'
import careerEs from './locales/career/es.json'
import careerPt from './locales/career/pt.json'
import type { ProjectCopy, ProjectSlug } from '../data/portfolio'

export const languages = {
  pt: { tag: 'pt-BR', label: 'Português' },
  en: { tag: 'en', label: 'English' },
  es: { tag: 'es', label: 'Español' },
} as const

export type Language = keyof typeof languages

export const defaultLanguage: Language = 'pt'

export function getLanguage(code: string | null | undefined): Language | undefined {
  const base = code?.toLowerCase().split(/[-_]/)[0]
  return base && Object.hasOwn(languages, base) ? base as Language : undefined
}

export function getLocaleTag(code: string | null | undefined) {
  return languages[getLanguage(code) ?? defaultLanguage].tag
}

export type Catalogs = {
  translation: typeof pt & { home: typeof homePt; internal: typeof internalPt }
  projects: Record<ProjectSlug, ProjectCopy>
  career: typeof careerPt
}

export const resources = {
  pt: { translation: { ...pt, home: homePt, internal: internalPt }, projects: projectPt, career: careerPt },
  en: { translation: { ...en, home: homeEn, internal: internalEn }, projects: projectEn, career: careerEn },
  es: { translation: { ...es, home: homeEs, internal: internalEs }, projects: projectEs, career: careerEs },
} satisfies Record<Language, Catalogs>
