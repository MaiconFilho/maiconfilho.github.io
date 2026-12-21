import { ArrowRight, BriefcaseBusiness, ChartNoAxesCombined, Code2, Database, Download, GitBranch, Laptop, Mail, MapPin, Server, Wrench } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { paths } from '../app/paths'
import { Tags } from '../components/home/HomeSection'
import { InternalHeading } from '../components/portfolio/InternalHeading'
import { CourseCard } from '../components/portfolio/PortfolioCards'
import { EducationCards, ExperienceTimeline } from '../components/portfolio/ResumeContent'
import { SiteLink } from '../components/site/SiteLink'
import { courses, currentJob, profile } from '../data/portfolio'
import { resumeFiles } from '../data/resumes'
import { defaultLanguage, getLanguage, getLocaleTag } from '../i18n/resources'

declare const __AVAILABLE_RESUMES__: readonly string[]

const skills = [
  { id: 'development', icon: Code2 },
  { id: 'frontend', icon: Laptop },
  { id: 'backend', icon: Server },
  { id: 'database', icon: Database },
  { id: 'data', icon: ChartNoAxesCombined },
  { id: 'tools', icon: Wrench },
] as const

const sections = [
  { title: 'summary', id: 'resumo' },
  { title: 'skills', id: 'competencias' },
  { title: 'experience', id: 'experiencia' },
  { title: 'education', id: 'formacao' },
  { title: 'courses', id: 'cursos' },
] as const

export default function CareerPage() {
  const { t, i18n } = useTranslation(['translation', 'career'])
  const language = getLanguage(i18n.resolvedLanguage) ?? defaultLanguage
  const resumeLanguage = language === 'en' && __AVAILABLE_RESUMES__.includes(language) ? language : 'pt'
  const resume = __AVAILABLE_RESUMES__.includes(resumeLanguage) ? resumeFiles[resumeLanguage] : null

  return (
    <div className="internal-page career-page">
      <div className="internal-hero career-hero">
        <InternalHeading title={profile.fullName} label={t('internal.career.label')}>
          <p className="career-hero__role">{t(`career:experience.${currentJob.id}.role`)} <span>·</span> {currentJob.employer}</p>
          <p className="career-hero__location"><MapPin size={17} aria-hidden="true" /> {profile.location} · {t('country')}</p>
          <Tags items={profile.stack} />
          <div className="internal-actions">
            {resume && (
              <a className="foundation__action foundation__action--primary" href={`${import.meta.env.BASE_URL}${resume}`} hrefLang={getLocaleTag(resumeLanguage)} download>
                <Download size={17} aria-hidden="true" />
                {t(resumeLanguage === language ? 'internal.career.download' : 'internal.career.downloadPortuguese')}
              </a>
            )}
            <a className="foundation__action" href={`mailto:${profile.email}`}><Mail size={17} aria-hidden="true" /> {t('home.contact.email')}</a>
            <a className="foundation__action" href={profile.linkedin} target="_blank" rel="noreferrer"><BriefcaseBusiness size={17} aria-hidden="true" /> LinkedIn</a>
            <a className="foundation__action" href={profile.github} target="_blank" rel="noreferrer"><GitBranch size={17} aria-hidden="true" /> GitHub</a>
          </div>
        </InternalHeading>
      </div>

      <nav className="career-sections" aria-label={t('internal.career.sections')}>
        {sections.map(({ title, id }) => (
          <SiteLink key={id} to={`${paths.career}#${id}`}>
            {t(`internal.career.${title}`)} <ArrowRight size={15} aria-hidden="true" />
          </SiteLink>
        ))}
      </nav>

      <section className="internal-section" id="resumo" aria-labelledby="career-summary" tabIndex={-1}>
        <h2 id="career-summary">{t('internal.career.summary')}</h2>
        <div className="home-panel internal-copy"><p>{t('career:summary')}</p></div>
      </section>

      <section className="internal-section" id="competencias" aria-labelledby="career-skills" tabIndex={-1}>
        <h2 id="career-skills">{t('internal.career.skills')}</h2>
        <div className="career-skills">
          {skills.map(({ id, icon: Icon }) => (
            <article className="home-panel career-skill" key={id}>
              <Icon size={21} aria-hidden="true" />
              <h3>{t(`career:skills.${id}.title`)}</h3>
              <Tags items={t(`career:skills.${id}.items`, { returnObjects: true })} />
            </article>
          ))}
        </div>
      </section>

      <section className="internal-section" id="experiencia" aria-labelledby="career-experience" tabIndex={-1}>
        <h2 id="career-experience">{t('internal.career.experience')}</h2>
        <ExperienceTimeline />
      </section>

      <section className="internal-section" id="formacao" aria-labelledby="career-education" tabIndex={-1}>
        <h2 id="career-education">{t('internal.career.education')}</h2>
        <EducationCards includeHighSchool />
      </section>

      <section className="internal-section" id="cursos" aria-labelledby="career-courses" tabIndex={-1}>
        <h2 id="career-courses">{t('internal.career.courses')}</h2>
        <div className="internal-grid">{courses.map((course) => <CourseCard key={course.id} course={course} />)}</div>
      </section>
    </div>
  )
}
