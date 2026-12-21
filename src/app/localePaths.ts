import type { Language } from '../i18n/resources'

export const localizedPrefixes = ['en', 'es'] as const

export function routePath(pathname: string) {
  const remainder = pathname.replace(/^\/(?:en|es)(?=\/|$)/, '').replace(/\/+$/, '')
  return remainder || '/'
}

export function pathLanguage(pathname: string) {
  const leading = pathname.split('/')[1]
  return localizedPrefixes.find((language) => leading === language)
}

export function localizedPath(pathname: string, language: Language) {
  const path = routePath(pathname)
  const prefix = language === 'pt' ? '' : `/${language}`
  return `${prefix}${path === '/' ? '/' : `${path}/`}`
}

export function pathWithoutBase(pathname: string, base: string) {
  if (base === '/' || !pathname.startsWith(base)) return pathname
  return `/${pathname.slice(base.length)}`
}
