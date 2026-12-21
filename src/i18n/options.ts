import type { InitOptions } from 'i18next'
import { defaultLanguage, languages, resources } from './resources'

export const translationOptions = {
  resources,
  ns: ['translation', 'projects', 'career'],
  defaultNS: 'translation',
  supportedLngs: Object.keys(languages),
  fallbackLng: defaultLanguage,
  load: 'languageOnly',
  interpolation: { escapeValue: false },
} satisfies InitOptions
