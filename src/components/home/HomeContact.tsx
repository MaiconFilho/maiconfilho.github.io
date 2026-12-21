import { ArrowUpRight, BriefcaseBusiness, Mail, MessageCircle, Quote } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { homeSections, paths } from '../../app/paths'
import { profile, testimonials } from '../../data/portfolio'
import { defaultLanguage, getLanguage } from '../../i18n/resources'
import { GroupedCarousel } from './GroupedCarousel'
import { HomeSection, SectionLink } from './HomeSection'

const letters = testimonials.map((testimonial) => ({ ...testimonial, id: testimonial.slug }))

export function TestimonialsSection() {
  const { t, i18n } = useTranslation()
  if (letters.length === 0) return null
  const language = getLanguage(i18n.resolvedLanguage) ?? defaultLanguage
  const title = t('home.testimonials.title')
  return (
    <HomeSection id="depoimentos" label={t('home.testimonials.label')} title={title} intro={t('home.testimonials.intro')}>
      <GroupedCarousel
        items={letters}
        label={title}
        testimonial
        renderItem={({ slug, name, initials, company, content }) => (
          <article className="home-panel testimonial-card">
            <span className="testimonial-card__company"><Quote size={22} aria-hidden="true" />{company}</span>
            <blockquote>{content[language].quote}</blockquote>
            <div className="testimonial-card__author">
              <span className="testimonial-card__initials" aria-hidden="true">{initials}</span>
              <div><p>{name}</p><p>{content[language].role}</p></div>
            </div>
            <SectionLink to={`${paths.recommendations}#${slug}`}>{t('home.testimonials.link')}</SectionLink>
          </article>
        )}
      />
    </HomeSection>
  )
}

export function ContactSection({ whatsapp }: { whatsapp: string }) {
  const { t } = useTranslation()
  return (
    <HomeSection
      id={homeSections.contact}
      className="home-contact"
      label={t('home.contact.label')}
      title={t('home.contact.title')}
      intro={t('home.contact.intro')}
    >
      <div className="home-contact__actions">
        <a className="foundation__action foundation__action--primary" href={whatsapp} title={profile.whatsapp.display} target="_blank" rel="noreferrer">
          <MessageCircle size={18} aria-hidden="true" /> WhatsApp <ArrowUpRight size={16} aria-hidden="true" />
        </a>
        <a className="foundation__action" href={`mailto:${profile.email}`}>
          <Mail size={17} aria-hidden="true" /> {t('home.contact.email')}
        </a>
        <a className="foundation__action" href={profile.linkedin} target="_blank" rel="noreferrer">
          <BriefcaseBusiness size={17} aria-hidden="true" /> LinkedIn <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
    </HomeSection>
  )
}
