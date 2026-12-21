import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router'
import { getPageMetadata } from './metadata'

export function SiteHead() {
  const { i18n } = useTranslation()
  const { pathname } = useLocation()
  const language = i18n.resolvedLanguage

  useEffect(() => {
    const metadata = getPageMetadata(pathname, i18n)
    document.title = metadata.title
    document.documentElement.lang = metadata.lang
    document.head.querySelectorAll('[data-site-meta]').forEach((node) => node.remove())

    for (const { tag, attributes, text } of metadata.tags) {
      const node = document.createElement(tag)
      node.setAttribute('data-site-meta', '')
      Object.entries(attributes).forEach(([name, value]) => node.setAttribute(name, value))
      if (text) node.textContent = text
      document.head.append(node)
    }
  }, [i18n, language, pathname])

  return null
}
