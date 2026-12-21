import { AppWindow, Check, PanelsTopLeft, Workflow } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { homeSections, paths } from '../../app/paths'
import { ExperienceTimeline } from '../portfolio/ResumeContent'
import { HomeSection, SectionLink } from './HomeSection'

const services = [
  { id: 'landing', icon: PanelsTopLeft },
  { id: 'sites', icon: AppWindow },
  { id: 'systems', icon: Workflow },
] as const

export function AboutSection() {
  const { t } = useTranslation()
  return (
    <HomeSection
      id={homeSections.about}
      label={t('home.about.label')}
      title={t('home.about.title')}
      intro={t('home.about.intro')}
      className="home-about"
    >
      <div className="home-about__body">
        <p>{t('home.about.body')}</p>
        <SectionLink to={paths.career}>{t('home.about.link')}</SectionLink>
      </div>
    </HomeSection>
  )
}

export function ServicesSection() {
  const { t } = useTranslation()
  return (
    <HomeSection id={homeSections.services} label={t('home.services.label')} title={t('home.services.title')} intro={t('home.services.intro')}>
      <div className="home-services">
        {services.map(({ id, icon: Icon }) => (
          <article key={id} className="home-panel home-service">
            <div className="home-service__heading">
              <Icon size={22} aria-hidden="true" />
              <h3>{t(`home.services.${id}.title`)}</h3>
            </div>
            <p>{t(`home.services.${id}.text`)}</p>
            <ul className="home-service__included" role="list">
              {t(`home.services.${id}.included`, { returnObjects: true }).map((item) => (
                <li key={item}><Check size={16} aria-hidden="true" /><span>{item}</span></li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </HomeSection>
  )
}

export function ExperienceSection() {
  const { t } = useTranslation()
  return (
    <HomeSection id={homeSections.experience} label={t('home.experience.label')} title={t('home.experience.title')} intro={t('home.experience.intro')}>
      <ExperienceTimeline />
      <div className="home-section__link"><SectionLink to={paths.career}>{t('home.experience.link')}</SectionLink></div>
    </HomeSection>
  )
}
