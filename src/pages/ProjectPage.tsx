import { ArrowLeft, Check, Code2, ExternalLink } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams, useSearchParams } from 'react-router'
import { paths } from '../app/paths'
import { Tags } from '../components/home/HomeSection'
import { InternalHeading } from '../components/portfolio/InternalHeading'
import { ProjectBadges } from '../components/portfolio/PortfolioCards'
import { ProjectCover, ProjectGallery, ProjectLightbox } from '../components/portfolio/ProjectGallery'
import { SiteLink } from '../components/site/SiteLink'
import { publishedProjects } from '../data/portfolio'
import type { Project } from '../data/portfolio'
import { projectGalleries } from '../data/projectGalleries'
import { getProjectCopy } from '../i18n/projectCopy'
import { NotFoundPage } from './NotFoundPage'

const tabs = [
  { id: 'overview', value: 'visao-geral' },
  { id: 'images', value: 'imagens' },
  { id: 'technical', value: 'tecnico' },
] as const

type Tab = (typeof tabs)[number]

function ProjectContent({ project }: { project: Project }) {
  const { t, i18n } = useTranslation()
  const [search, setSearch] = useSearchParams()
  const [imageIndex, setImageIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const tabId = useId()
  const dialogId = useId()
  const buttons = useRef<Partial<Record<Tab['id'], HTMLButtonElement | null>>>({})

  const { slug, categories, site, code, stack } = project
  const copy = getProjectCopy(i18n, project)
  const { title, summary } = copy
  const images = projectGalleries[slug]
  const cover = images[0]
  const gallery = { project, title, images, active: imageIndex, onChange: changeImage }
  const availableTabs = tabs.filter(({ id }) => (
    id === 'overview'
    || (id === 'images' && images.length > 0)
    || (id === 'technical' && (copy.decisions.length > 0 || copy.technologies.length > 0))
  ))
  const tab = availableTabs.find(({ value }) => value === search.get('tab')) ?? tabs[0]

  function changeImage(index: number) {
    setImageIndex(Math.max(0, Math.min(images.length - 1, index)))
  }

  function select(next: Tab) {
    if (next.id === tab.id) return
    const query = new URLSearchParams(search)
    if (next.id === 'overview') query.delete('tab')
    else query.set('tab', next.value)
    setSearch(query, { preventScrollReset: true })
  }

  function onTabKey(event: KeyboardEvent<HTMLButtonElement>, current: Tab) {
    const index = availableTabs.indexOf(current)
    const key = event.key
    const next = key === 'Home'
      ? availableTabs[0]
      : key === 'End'
        ? availableTabs[availableTabs.length - 1]
        : key === 'ArrowLeft' || key === 'ArrowRight'
          ? availableTabs[(index + (key === 'ArrowLeft' ? -1 : 1) + availableTabs.length) % availableTabs.length]
          : undefined

    if (!next) return
    event.preventDefault()
    select(next)
    buttons.current[next.id]?.focus()
  }

  return (
    <article className="internal-page project-page">
      <SiteLink className="internal-back" to={paths.library}>
        <ArrowLeft size={17} aria-hidden="true" /> {t('internal.project.back')}
      </SiteLink>
      <div className="internal-hero project-page__hero">
        <InternalHeading title={title} label={categories.map((category) => t(`home.projects.categories.${category}`)).join(' · ')} description={summary}>
          <div className="project-page__tags">
            <ProjectBadges project={project} />
            <Tags items={[...stack, ...copy.tags]} />
          </div>
          <div className="internal-actions">
            {site && (
              <a className="foundation__action foundation__action--primary" href={site} target="_blank" rel="noreferrer">
                <ExternalLink size={17} aria-hidden="true" /> {t('home.projects.visit')}
              </a>
            )}
            {code && (
              <a className="foundation__action" href={code} target="_blank" rel="noreferrer">
                <Code2 size={17} aria-hidden="true" /> {t('home.projects.code')}
              </a>
            )}
          </div>
        </InternalHeading>
        {cover && (
          <ProjectCover
            project={project}
            title={title}
            image={cover}
            dialogId={dialogId}
            onOpen={() => {
              changeImage(0)
              setLightboxOpen(true)
            }}
          />
        )}
      </div>
      <div className="project-tabs">
        <div className="project-tabs__list" role="tablist" aria-label={t('internal.project.tabsLabel')}>
          {availableTabs.map((item) => (
            <button
              key={item.id}
              ref={(node) => { buttons.current[item.id] = node }}
              className="project-tabs__button"
              type="button"
              role="tab"
              id={`${tabId}-${item.id}`}
              aria-selected={tab.id === item.id}
              aria-controls={`${tabId}-panel-${item.id}`}
              tabIndex={tab.id === item.id ? 0 : -1}
              onClick={() => select(item)}
              onKeyDown={(event) => onTabKey(event, item)}
            >
              {t(`internal.project.tabs.${item.id}`)}
            </button>
          ))}
        </div>
        {availableTabs.map(({ id }) => (
          <section
            key={id}
            className="project-tabs__panel"
            id={`${tabId}-panel-${id}`}
            aria-labelledby={`${tabId}-${id}`}
            role="tabpanel"
            tabIndex={0}
            hidden={id !== tab.id}
          >
            {id === tab.id && id === 'overview' && (
              <div className="project-overview">
                <div className="home-panel internal-copy">
                  <h2>{t('internal.project.tabs.overview')}</h2>
                  <p>{copy.overview ?? summary}</p>
                  {copy.scope && (
                    <aside className="project-overview__scope">
                      <h3>{t('internal.project.scope')}</h3>
                      <p>{copy.scope}</p>
                    </aside>
                  )}
                </div>
                {copy.features.length > 0 && (
                  <div className="home-panel">
                    <h2>{t('internal.project.features')}</h2>
                    <ul className="project-features" role="list">
                      {copy.features.map((feature) => (
                        <li key={feature}><Check size={17} aria-hidden="true" /><span>{feature}</span></li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
            {id === tab.id && id === 'images' && (
              <ProjectGallery {...gallery} dialogId={dialogId} onOpen={() => setLightboxOpen(true)} />
            )}
            {id === tab.id && id === 'technical' && (
              <div className="project-technical">
                {copy.decisions.length > 0 && (
                  <section>
                    <h2>{t('internal.project.architecture')}</h2>
                    <dl className="project-technical__decisions">
                      {copy.decisions.map(({ label, text }) => (
                        <div className="home-panel" key={label}><dt>{label}</dt><dd>{text}</dd></div>
                      ))}
                    </dl>
                  </section>
                )}
                {copy.technologies.length > 0 && (
                  <section className="home-panel project-technical__stack">
                    <h2>{t('internal.project.technologies')}</h2>
                    <dl>
                      {copy.technologies.map(({ label, text }) => (
                        <div key={label}><dt>{label}</dt><dd>{text}</dd></div>
                      ))}
                    </dl>
                  </section>
                )}
              </div>
            )}
          </section>
        ))}
      </div>
      <ProjectLightbox {...gallery} id={dialogId} open={lightboxOpen} onDismiss={() => setLightboxOpen(false)} />
    </article>
  )
}

export default function ProjectPage() {
  const { slug } = useParams()
  const project = publishedProjects.find((item) => item.slug === slug)
  return project ? <ProjectContent key={project.slug} project={project} /> : <NotFoundPage />
}
