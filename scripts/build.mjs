import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'vite'

const root = fileURLToPath(new URL('../', import.meta.url))
const output = join(root, 'dist')
const serverDir = await mkdtemp(join(root, '.prerender-'))

try {
  await build({ root })
  await build({
    root,
    build: {
      ssr: 'src/entry-server.tsx',
      outDir: serverDir,
      copyPublicDir: false,
      rolldownOptions: { output: { entryFileNames: 'entry-server.mjs' } },
    },
  })

  const renderer = await import(pathToFileURL(join(serverDir, 'entry-server.mjs')).href)
  const template = await readFile(join(output, 'index.html'), 'utf8')
  const year = new Date().getFullYear()

  async function writePage(path, language, destination) {
    const page = await renderer.renderPage(path, language)
    const pathname = `${renderer.basePath.slice(0, -1)}${path}`
    const html = template
      .replace(/<html lang="[^"]*">/, () => `<html lang="${page.lang}">`)
      .replace(/<title>[^<]*<\/title>/, () => page.head)
      .replace('<div id="root"></div>', () => (
        `<div id="root" data-static-lang="${page.lang}" data-static-path="${pathname}" data-static-year="${year}">${page.markup}</div>`
      ))
    await mkdir(dirname(destination), { recursive: true })
    await writeFile(destination, html)
  }

  for (const { path, language } of renderer.staticLocations) {
    const destination = resolve(output, '.' + path, 'index.html')
    const inside = relative(output, destination)
    if (inside.startsWith('..')) throw new Error(`Invalid page path: ${path}`)
    await writePage(path, language, destination)
  }

  await writePage('/404/', 'pt', join(output, '404.html'))
  await writeFile(join(output, 'sitemap.xml'), renderer.siteMap())
  await writeFile(join(output, 'robots.txt'), renderer.robotsFile())
  await writeFile(join(output, '.nojekyll'), '')
  console.log(`Generated ${renderer.staticLocations.length} localized pages, 404.html, sitemap.xml, and robots.txt.`)
} finally {
  if (dirname(serverDir) === resolve(root) && relative(root, serverDir).startsWith('.prerender-')) {
    await rm(serverDir, { recursive: true, force: true })
  }
}
