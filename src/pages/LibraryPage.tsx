import { Search, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import { InternalHeading } from '../components/portfolio/InternalHeading'
import { CourseCard, ProjectCard } from '../components/portfolio/PortfolioCards'
import { courses, projectFilterCategories, publishedProjects } from '../data/portfolio'
import { getProjectCopy } from '../i18n/projectCopy'

const libraryTypes = ['all', 'projects', 'courses'] as const
type LibraryType = (typeof libraryTypes)[number]

const institutions = [...new Set(courses.map(({ institution }) => institution))].sort((left, right) => left.localeCompare(right))

function normalize(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '')
}

export default function LibraryPage() {
  const { t, i18n } = useTranslation(['translation', 'career'])
  const [query, setQuery] = useSearchParams()
  const search = query.get('q') ?? ''
  const category = projectFilterCategories.find((item) => item === query.get('categoria')) ?? ''
  const institution = institutions.find((item) => item === query.get('instituicao')) ?? ''
  const type = libraryTypes.find((item) => item === query.get('tipo')) ?? (category ? 'projects' : institution ? 'courses' : 'all')
  const words = normalize(search).trim().split(/\s+/).filter(Boolean)
  const filtersActive = Boolean(search || category || institution || type !== 'all')

  function matches(...fields: string[]) {
    const content = normalize(fields.join(' '))
    return words.every((word) => content.includes(word))
  }

  function patchQuery(values: Record<string, string>) {
    const next = new URLSearchParams(query)
    for (const [key, value] of Object.entries(values)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    setQuery(next, { replace: true, preventScrollReset: true })
  }

  function filterType(value: LibraryType) {
    patchQuery({
      tipo: value === 'all' ? '' : value,
      categoria: value === 'projects' ? category : '',
      instituicao: value === 'courses' ? institution : '',
    })
  }

  const projectResults = type === 'courses' ? [] : publishedProjects.filter((project) => {
    if (category && !project.categories.includes(category)) return false
    const copy = getProjectCopy(i18n, project)
    return matches(
      copy.title,
      copy.summary,
      ...project.categories.map((value) => t(`home.projects.categories.${value}`)),
      ...project.stack,
      ...copy.tags,
      ...copy.technologies.map(({ label }) => label),
    )
  })
  const courseResults = type === 'projects' ? [] : courses.filter((course) => (
    (!institution || course.institution === institution) &&
    matches(
      t(`career:courses.${course.id}.title`),
      t(`career:courses.${course.id}.text`),
      course.institution,
      String(course.from ?? ''),
      String(course.year ?? ''),
      String(course.hours ?? ''),
      ...t(`career:courses.${course.id}.tags`, { returnObjects: true }),
    )
  ))
  const total = projectResults.length + courseResults.length

  return (
    <div className="internal-page library-page">
      <div className="internal-hero internal-hero--library">
        <InternalHeading title={t('pages.library.title')} description={t('internal.library.intro')} />
        <div className="library-tools">
          <div className="library-tools__search">
            <label htmlFor="library-search">{t('internal.library.search')}</label>
            <div className="library-search">
              <Search size={19} aria-hidden="true" />
              <input
                id="library-search"
                type="search"
                placeholder={t('internal.library.prompt')}
                value={search}
                onChange={(event) => patchQuery({ q: event.target.value })}
              />
              {search && (
                <button type="button" className="site-control library-search__clear" aria-label={t('internal.library.clearSearch')} onClick={() => {
                  patchQuery({ q: '' })
                  document.getElementById('library-search')?.focus()
                }}>
                  <X size={16} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
          <div className="library-tools__filters">
            <div className="project-filters library-tools__types" role="group" aria-label={t('internal.library.types')}>
              {libraryTypes.map((value) => (
                <button
                  key={value}
                  className="project-filters__button"
                  type="button"
                  aria-pressed={value === type}
                  onClick={() => filterType(value)}
                >
                  {t(`internal.library.${value}`)}
                </button>
              ))}
            </div>
            {type !== 'courses' && (
              <label className="library-select">
                <span>{t('internal.library.category')}</span>
                <select value={category} onChange={(event) => patchQuery({
                  categoria: event.target.value,
                  tipo: event.target.value ? 'projects' : type === 'all' ? '' : type,
                  instituicao: '',
                })}>
                  <option value="">{t('home.projects.categories.all')}</option>
                  {projectFilterCategories.map((item) => <option key={item} value={item}>{t(`home.projects.categories.${item}`)}</option>)}
                </select>
              </label>
            )}
            {type === 'courses' && (
              <label className="library-select">
                <span>{t('internal.library.institution')}</span>
                <select value={institution} onChange={(event) => patchQuery({ instituicao: event.target.value })}>
                  <option value="">{t('internal.library.anyInstitution')}</option>
                  {institutions.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>
            )}
          </div>
        </div>
      </div>

      <div className="library-results__summary">
        <p role="status">{t('internal.library.results', { count: total })}</p>
        {filtersActive && (
          <button type="button" className="site-control library-results__reset" onClick={() => patchQuery({ q: '', tipo: '', categoria: '', instituicao: '' })}>
            {t('internal.library.clear')}
          </button>
        )}
      </div>
      {total === 0 && <p className="home-panel home-empty">{t('internal.library.empty')}</p>}
      {projectResults.length > 0 && (
        <section className="internal-section" aria-labelledby="library-projects">
          <h2 id="library-projects">{t('internal.library.projects')}</h2>
          <div className="internal-projects">
            {projectResults.map((project) => <ProjectCard key={project.slug} project={project} />)}
          </div>
        </section>
      )}
      {courseResults.length > 0 && (
        <section className="internal-section" aria-labelledby="library-courses">
          <h2 id="library-courses">{t('internal.library.courses')}</h2>
          <div className="internal-grid">
            {courseResults.map((course) => <CourseCard key={course.id} course={course} />)}
          </div>
        </section>
      )}
    </div>
  )
}
