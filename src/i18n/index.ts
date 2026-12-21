import i18n from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { initReactI18next } from 'react-i18next'
import { pathLanguage, pathWithoutBase } from '../app/localePaths'
import { translationOptions } from './options'
import { getLocaleTag } from './resources'

function syncDocumentLanguage(language: string) {
  document.documentElement.lang = getLocaleTag(i18n.resolvedLanguage ?? language)
}

i18n.on('languageChanged', syncDocumentLanguage)

const detector = new LanguageDetector()
detector.addDetector({
  name: 'sitePath',
  lookup: () => pathLanguage(pathWithoutBase(window.location.pathname, import.meta.env.BASE_URL)),
})

export { i18n }

export const ready = i18n
  .use(detector)
  .use(initReactI18next)
  .init({
    ...translationOptions,
    detection: {
      order: ['querystring', 'sitePath', 'localStorage', 'navigator'],
      lookupQuerystring: 'lang',
      lookupLocalStorage: 'maicon-portfolio-language',
      caches: ['localStorage'],
      convertDetectedLanguage: (code) => code.toLowerCase().split(/[-_]/)[0] ?? code,
    },
  })
