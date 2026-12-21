import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { homeSections, paths } from '../../app/paths'
import { complementaryCourses, courses, projectFilterCategories, publishedProjects } from '../../data/portfolio'
import { getLocaleTag } from '../../i18n/resources'
import { AnimatedCount } from './AnimatedCount'
import { GroupedCarousel } from './GroupedCarousel'
import { HomeSection, SectionLink } from './HomeSection'
import { CourseCard, ProjectCard } from '../portfolio/PortfolioCards'
import { EducationCards } from '../portfolio/ResumeContent'

const availableProjects = publishedProjects.map((project) => ({ ...project, id: project.slug }))
const projectFilters = ['all', ...projectFilterCategories] as const
const totalHours = complementaryCourses.reduce((total, course) => total + course.hours, 0)

export function ProjectsSection() {
  const { t } = useTranslation()
  const [filter, setFilter] = useState<(typeof projectFilters)[number]>('all')
  const visible = filter === 'all' ? availableProjects : availableProjects.filter(({ categories }) => categories.includes(filter))
  const label = t('home.projects.title')

  return (
    <HomeSection id={homeSections.projects} className="home-projects" label={t('home.projects.label')} title={label} intro={t('home.projects.intro')}>
      <div className="project-filters" role="group" aria-label={t('home.projects.filters')}>
        {projectFilters.map((key) => (
          <button
            key={key}
            type="button"
            className="project-filters__button"
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
          >
            {t(`home.projects.categories.${key}`)}
          </button>
        ))}
      </div>
      {visible.length > 0 ? (
        <GroupedCarousel key={filter} items={visible} label={label} renderItem={(project) => <ProjectCard project={project} />} />
      ) : (
        <p className="home-panel home-empty" role="status">{t('home.projects.empty')}</p>
      )}
      <div className="home-section__link"><SectionLink to={paths.library}>{t('home.projects.library')}</SectionLink></div>
    </HomeSection>
  )
}

export function EducationSection({ motion }: { motion: number }) {
  const { t, i18n } = useTranslation()
  const locale = getLocaleTag(i18n.resolvedLanguage)
  const courseTitle = t('home.credentials.title')

  return (
    <HomeSection id={homeSections.education} label={t('home.education.label')} title={t('home.education.title')} intro={t('home.education.intro')}>
      <EducationCards />

      <section className="home-credentials" aria-labelledby="credentials-heading">
        <div className="home-credentials__header">
          <div>
            <h3 id="credentials-heading">{courseTitle}</h3>
            <p>{t('home.credentials.intro')}</p>
          </div>
          <dl className="home-credentials__stats">
            <div>
              <dt>{t('home.credentials.courses')}</dt>
              <dd><AnimatedCount total={complementaryCourses.length} locale={locale} duration={800 * motion} /></dd>
            </div>
            <div>
              <dt>{t('home.credentials.hours')}</dt>
              <dd><AnimatedCount total={totalHours} locale={locale} duration={1000 * motion} /></dd>
            </div>
          </dl>
        </div>
        <GroupedCarousel items={courses} label={courseTitle} renderItem={(course) => <CourseCard course={course} heading="h4" />} />
      </section>
    </HomeSection>
  )
}
