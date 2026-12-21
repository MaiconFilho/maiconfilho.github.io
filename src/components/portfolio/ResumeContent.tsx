import { GraduationCap } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { generatePath } from 'react-router'
import { paths } from '../../app/paths'
import { education, experiences, highSchool } from '../../data/portfolio'
import { getLocaleTag } from '../../i18n/resources'
import { SectionLink, Tags } from '../home/HomeSection'

export function ExperienceTimeline() {
  const { t } = useTranslation('career')
  return (
    <ol className="home-timeline" role="list">
      {experiences.map(({ id, employer, start, end, location, stack }) => {
        const period = start === end ? start : `${start} · ${end ?? t('experience.current')}`
        return (
          <li key={id} className="home-timeline__entry">
            <p className="home-timeline__period">{period}</p>
            <article className="home-panel home-timeline__card">
              <h3>{t(`experience.${id}.role`)}</h3>
              <p className="home-timeline__employer">{employer} <span>· {location}</span></p>
              <p className="home-card__description">{t(`experience.${id}.text`)}</p>
              <Tags items={stack} />
            </article>
          </li>
        )
      })}
    </ol>
  )
}

export function EducationCards({ includeHighSchool = false }: { includeHighSchool?: boolean }) {
  const { t, i18n } = useTranslation(['translation', 'career'])
  const records = includeHighSchool ? [...education, highSchool] : education
  const month = new Intl.DateTimeFormat(getLocaleTag(i18n.resolvedLanguage), {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })

  return (
    <div className="home-education__grid">
      {records.map((record) => {
        const { id, from, to, institution, location, hours } = record
        const period = from === to ? from : `${from}–${to}`
        const completion = record.id === 'degree' ? month.format(new Date(`${record.completedMonth}-01T00:00:00Z`)) : ''
        return (
          <article key={id} className="home-panel education-card">
            <div className="education-card__meta">
              <p><GraduationCap size={18} aria-hidden="true" /> {id === 'highSchool' ? period : `${t(`career:education.${id}.type`)} · ${period}`}</p>
              {id !== 'highSchool' && <span className="home-pill home-pill--public">{t('home.education.complete')}</span>}
            </div>
            <h3>{t(`career:education.${id}.title`)}</h3>
            <p className="education-card__institution">{institution} · {location}</p>
            {id !== 'highSchool' && <p className="home-card__description">{t(`career:education.${id}.text`, { completion })}</p>}
            {hours !== null && <span className="home-pill">{t('home.education.hours', { count: hours })}</span>}
            {id === 'degree' && (
              <SectionLink to={generatePath(paths.project, { slug: 'interamed' })}>{t('career:education.degree.link')}</SectionLink>
            )}
          </article>
        )
      })}
    </div>
  )
}
