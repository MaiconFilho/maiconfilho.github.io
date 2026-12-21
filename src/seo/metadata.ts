import type { i18n } from 'i18next'
import { localizedPath, routePath } from '../app/localePaths'
import { paths } from '../app/paths'
import { currentJob, degree, profile, publishedProjects, testimonials } from '../data/portfolio'
import { getProjectCopy } from '../i18n/projectCopy'
import { defaultLanguage, getLanguage, languages, resources } from '../i18n/resources'
import type { Language } from '../i18n/resources'

declare const __SITE_URL__: string

const locales = Object.keys(languages) as Language[]
const openGraphLocales = { pt: 'pt_BR', en: 'en_US', es: 'es_ES' } as const
const summaryImage = { width: 1200, height: 630 } as const
const site = new URL(__SITE_URL__)

interface Tag {
  tag: 'meta' | 'link' | 'script'
  attributes: Record<string, string>
  text?: string
}

export interface PageMetadata {
  lang: string
  title: string
  tags: Tag[]
}

function absolute(page: string) {
  return new URL(page.replace(/^\//, ''), site).href
}

function projectPath(slug: string) {
  return paths.project.replace(':slug', slug)
}

export const indexableRoutes = [
  paths.home,
  paths.library,
  paths.career,
  ...publishedProjects.map(({ slug }) => projectPath(slug)),
  ...(testimonials.length ? [paths.recommendations] : []),
]

export const staticLocations = indexableRoutes.flatMap((page) => locales.map((language) => ({
  path: localizedPath(page, language),
  language,
})))

function alternates(path: string) {
  return [
    ...locales.map((language) => ({
      hreflang: languages[language].tag,
      href: absolute(localizedPath(path, language)),
    })),
    { hreflang: 'x-default', href: absolute(localizedPath(path, defaultLanguage)) },
  ]
}

function jsonLd(language: Language) {
  const personId = `${site.href}#maicon-filho`
  const role = resources[language].career.experience[currentJob.id].role
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': personId,
        name: profile.fullName,
        alternateName: profile.displayName,
        url: site.href,
        jobTitle: role,
        worksFor: { '@type': 'Organization', name: currentJob.employer },
        alumniOf: {
          '@type': 'CollegeOrUniversity',
          name: degree.institution,
          alternateName: degree.campus,
        },
        sameAs: [profile.github, profile.linkedin, profile.instagram],
      },
      {
        '@type': 'WebSite',
        '@id': `${site.href}#website`,
        url: site.href,
        name: profile.displayName,
        publisher: { '@id': personId },
        inLanguage: locales.map((locale) => languages[locale].tag),
      },
    ],
  }).replace(/</g, '\\u003c')
}

export function getPageMetadata(pathname: string, translation: i18n): PageMetadata {
  const language = getLanguage(translation.resolvedLanguage) ?? defaultLanguage
  const copy = resources[language].translation
  const path = routePath(pathname)
  const project = publishedProjects.find(({ slug }) => projectPath(slug) === path)
  const projectCopy = project && getProjectCopy(translation, project)
  const known = indexableRoutes.includes(path)

  const page = path === paths.home ? { title: copy.seo.homeTitle, description: copy.pages.home.description }
    : path === paths.library ? copy.pages.library
      : path === paths.career ? { ...copy.pages.career, title: `${copy.pages.career.title} · ${profile.fullName}` }
        : path === paths.recommendations && known ? copy.pages.recommendations
          : projectCopy ? { title: projectCopy.title, description: projectCopy.summary }
            : copy.pages.notFound

  const title = path === paths.career ? page.title
    : path === paths.home ? `${profile.displayName} | ${page.title}`
      : `${page.title} | ${profile.displayName}`
  const lang = languages[language].tag
  const tags: Tag[] = [
    { tag: 'meta', attributes: { name: 'description', content: page.description } },
    { tag: 'meta', attributes: { name: 'theme-color', content: '#0b1215' } },
  ]

  if (!known) {
    tags.push({ tag: 'meta', attributes: { name: 'robots', content: 'noindex,follow' } })
    return { lang, title, tags }
  }

  const url = absolute(localizedPath(path, language))
  const image = absolute(`/og/portfolio-${language}.jpg`)
  const og = {
    'og:type': 'website',
    'og:site_name': profile.displayName,
    'og:title': title,
    'og:description': page.description,
    'og:url': url,
    'og:locale': openGraphLocales[language],
    'og:image': image,
    'og:image:type': 'image/jpeg',
    'og:image:width': String(summaryImage.width),
    'og:image:height': String(summaryImage.height),
    'og:image:alt': copy.seo.imageAlt,
  }
  const twitter = {
    'twitter:card': 'summary_large_image',
    'twitter:title': title,
    'twitter:description': page.description,
    'twitter:image': image,
    'twitter:image:alt': copy.seo.imageAlt,
  }

  tags.push(
    { tag: 'link', attributes: { rel: 'canonical', href: url } },
    ...alternates(path).map((item): Tag => ({ tag: 'link', attributes: { rel: 'alternate', ...item } })),
    ...Object.entries(og).map(([property, content]): Tag => ({ tag: 'meta', attributes: { property, content } })),
    ...locales.filter((locale) => locale !== language).map((locale): Tag => ({
      tag: 'meta',
      attributes: { property: 'og:locale:alternate', content: openGraphLocales[locale] },
    })),
    ...Object.entries(twitter).map(([name, content]): Tag => ({ tag: 'meta', attributes: { name, content } })),
    { tag: 'script', attributes: { type: 'application/ld+json' }, text: jsonLd(language) },
  )

  return { lang, title, tags }
}

function escapeMarkup(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

export function renderMetadata({ title, tags }: PageMetadata) {
  return [
    `<title>${escapeMarkup(title)}</title>`,
    ...tags.map(({ tag, attributes, text }) => {
      const attrs = Object.entries(attributes).map(([name, value]) => `${name}="${escapeMarkup(value)}"`).join(' ')
      return tag === 'script'
        ? `<script data-site-meta ${attrs}>${text ?? ''}</script>`
        : `<${tag} data-site-meta ${attrs}>`
    }),
  ].join('\n    ')
}

export function siteMap() {
  const items = staticLocations.map(({ path }) => {
    const localized = alternates(routePath(path)).map(({ hreflang, href }) => (
      `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${escapeMarkup(href)}" />`
    ))
    return ['  <url>', `    <loc>${escapeMarkup(absolute(path))}</loc>`, ...localized, '  </url>'].join('\n')
  })

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...items,
    '</urlset>',
    '',
  ].join('\n')
}

export function robotsFile() {
  return `User-agent: *\nAllow: /\nSitemap: ${absolute('/sitemap.xml')}\n`
}
