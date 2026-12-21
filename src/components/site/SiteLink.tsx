import { Link, parsePath, useLocation } from 'react-router'
import type { LinkProps } from 'react-router'
import { useTranslation } from 'react-i18next'
import { focusFragment } from '../../app/fragment'
import { localizedPath, pathLanguage } from '../../app/localePaths'
import { defaultLanguage, getLanguage } from '../../i18n/resources'

type SiteLinkProps = Omit<LinkProps, 'to'> & { to: string }

export function SiteLink({ to, onClick, ...props }: SiteLinkProps) {
  const current = useLocation()
  const { i18n } = useTranslation()
  const destination = parsePath(to)
  const language = getLanguage(new URLSearchParams(current.search).get('lang'))
    ?? pathLanguage(current.pathname)
    ?? getLanguage(i18n.resolvedLanguage)
    ?? defaultLanguage
  const pathname = localizedPath(destination.pathname ?? current.pathname, language)
  const search = destination.search ?? ''

  return (
    <Link
      {...props}
      to={{ ...destination, pathname, search }}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
        if (destination.hash && pathname === current.pathname && search === current.search && destination.hash === current.hash) {
          event.preventDefault()
          requestAnimationFrame(() => focusFragment(destination.hash ?? ''))
        }
      }}
    />
  )
}
