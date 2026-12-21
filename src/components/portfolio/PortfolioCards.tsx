import { ArrowUpRight, BookOpen, Box, ChartNoAxesCombined, Code2, ExternalLink, LayoutPanelTop } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { generatePath } from 'react-router'
import { paths } from '../../app/paths'
import type { Course, Project } from '../../data/portfolio'
import { projectGalleries } from '../../data/projectGalleries'
import { getProjectCopy } from '../../i18n/projectCopy'
import { SectionLink, Tags } from '../home/HomeSection'

const projectIcons = { sites: LayoutPanelTop, systems: Box, data: ChartNoAxesCombined, academic: Code2 }

export function ProjectBadges({ project }: { project: Project }) {
  const { t } = useTranslation()
  return (
    <div className="project-statuses">
      {project.statuses.map((status) => (
        <span key={status} className={`home-pill home-pill--${status}`}>{t(`home.projects.status.${status}`)}</span>
      ))}
    </div>
  )
}

export function ProjectCard({ project }: { project: Project }) {
  const { t, i18n } = useTranslation()
  const { slug, featured, categories, stack, site, code } = project
  const { title, summary, tags } = getProjectCopy(i18n, project)
  const url = site || code
  const Icon = projectIcons[categories[0] ?? 'systems']
  const cover = projectGalleries[slug][0]
  return (
    <article className={`home-panel project-card${featured ? ' project-card--featured' : ''}`}>
      {cover && (
        <div className="project-card__visual" data-section-art>
          <img
            className="section-art__layer"
            src={`${import.meta.env.BASE_URL}projetos/${slug}/${cover.file}`}
            width={cover.width}
            height={cover.height}
            alt=""
            loading="lazy"
            decoding="async"
          />
        </div>
      )}
      <div className="project-card__body">
        <div className="project-card__meta">
          <p className="project-card__categories">
            <Icon size={16} aria-hidden="true" />
            <span>{categories.map((category) => t(`home.projects.categories.${category}`)).join(' · ')}</span>
          </p>
          <ProjectBadges project={project} />
        </div>
        <h3>{title}</h3>
        <p className="home-card__description">{summary}</p>
        <Tags items={[...stack, ...tags]} />
        <div className="home-card__actions">
          <SectionLink to={generatePath(paths.project, { slug })}>{t('home.projects.details')}</SectionLink>
          {url && (
            <a className="foundation__action" href={url} target="_blank" rel="noreferrer">
              <ExternalLink size={15} aria-hidden="true" /> {t(site ? 'home.projects.visit' : 'home.projects.code')}
            </a>
          )}
        </div>
      </div>
    </article>
  )
}

export function CourseCard({ course, heading: Heading = 'h3' }: { course: Course; heading?: 'h3' | 'h4' }) {
  const { t } = useTranslation(['translation', 'career'])
  const { id, institution, from, year, hours, certificate } = course
  const period = from && year ? `${from}–${year}` : year
  return (
    <article className="home-panel course-card">
      <p className="course-card__meta"><BookOpen size={18} aria-hidden="true" />{institution}{period && ` · ${period}`}</p>
      <Heading>{t(`career:courses.${id}.title`)}</Heading>
      <p className="home-card__description">{t(`career:courses.${id}.text`)}</p>
      <div className="course-card__tags">
        {hours !== undefined && <span className="home-pill">{t('home.education.hours', { count: hours })}</span>}
        <Tags items={t(`career:courses.${id}.tags`, { returnObjects: true })} />
      </div>
      {certificate && (
        <a className="section-link" href={certificate} target="_blank" rel="noreferrer">
          {t('home.credentials.certificate')} <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      )}
    </article>
  )
}
