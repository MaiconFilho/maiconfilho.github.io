import { ChevronDown, Globe } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router'
import { localizedPath } from '../../app/localePaths'
import { defaultLanguage, getLanguage, languages } from '../../i18n/resources'

export function LanguageSelect() {
  const { t, i18n } = useTranslation()
  const { pathname, search, hash } = useLocation()
  const navigate = useNavigate()
  const language = getLanguage(i18n.resolvedLanguage) ?? defaultLanguage

  return (
    <div className="locale-select site-control">
      <Globe className="locale-select__globe" size={16} aria-hidden="true" />
      <select
        aria-label={t('shell.language')}
        value={language}
        title={languages[language].label}
        onChange={(event) => {
          const nextLanguage = getLanguage(event.target.value)
          if (!nextLanguage) return
          const params = new URLSearchParams(search)
          params.set('lang', nextLanguage)
          void navigate({
            pathname: localizedPath(pathname, nextLanguage),
            search: `?${params}`,
            hash,
          }, { replace: true, preventScrollReset: true })
        }}
      >
        {Object.entries(languages).map(([code, locale]) => (
          <option value={code} key={code} lang={locale.tag}>{code.toUpperCase()}</option>
        ))}
      </select>
      <ChevronDown className="locale-select__arrow" size={13} aria-hidden="true" />
    </div>
  )
}
