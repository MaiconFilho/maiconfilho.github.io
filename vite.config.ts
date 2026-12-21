import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import type { Plugin } from 'vite'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resumeFiles } from './src/data/resumes.ts'
import { publishedProjects } from './src/data/portfolio.ts'

const availableResumes = Object.entries(resumeFiles)
  .filter(([, file]) => existsSync(fileURLToPath(new URL(`./public/${file}`, import.meta.url))))
  .map(([language]) => language)

function publicProjectCatalogs(): Plugin {
  const slugs = new Set<string>(publishedProjects.map(({ slug }) => slug))
  return {
    name: 'public-project-catalogs',
    enforce: 'pre',
    apply: 'build',
    transform(source, id) {
      if (!/\/src\/i18n\/locales\/projects\/(pt|en|es)\.json$/.test(id)) return
      const records: Record<string, unknown> = JSON.parse(source)
      return JSON.stringify(Object.fromEntries(Object.entries(records).filter(([slug]) => slugs.has(slug))))
    },
  }
}

export default defineConfig(({ mode }) => {
  const environment = loadEnv(mode, fileURLToPath(new URL('.', import.meta.url)), '')
  const vercelDomain = environment.VERCEL_PROJECT_PRODUCTION_URL
  const defaultUrl = vercelDomain ? `https://${vercelDomain}` : 'https://maiconfilho.github.io'
  const siteUrl = new URL(environment.VITE_SITE_URL || defaultUrl)
  siteUrl.pathname = siteUrl.pathname.replace(/\/*$/, '/')
  siteUrl.search = ''
  siteUrl.hash = ''

  return {
    base: siteUrl.pathname,
    plugins: [publicProjectCatalogs(), react(), tailwindcss()],
    define: {
      __SITE_URL__: JSON.stringify(siteUrl.href),
      __AVAILABLE_RESUMES__: JSON.stringify(availableResumes),
    },
  }
})
