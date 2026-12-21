import { ArrowRight, Quote } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { paths } from '../app/paths'
import { InternalHeading } from '../components/portfolio/InternalHeading'
import { SiteLink } from '../components/site/SiteLink'
import { testimonials } from '../data/portfolio'
import { defaultLanguage, getLanguage } from '../i18n/resources'
import { NotFoundPage } from './NotFoundPage'

export default function RecommendationsPage() {
  const { t, i18n } = useTranslation()
  if (testimonials.length === 0) return <NotFoundPage />

  const language = getLanguage(i18n.resolvedLanguage) ?? defaultLanguage

  return (
    <div className="internal-page recommendations-page">
      <div className="internal-hero">
        <InternalHeading
          title={t('internal.recommendations.title')}
          label={t('internal.recommendations.label')}
          description={t('internal.recommendations.intro')}
        />
      </div>
      {testimonials.length > 1 && (
        <nav className="career-sections" aria-label={t('internal.recommendations.contents')}>
          {testimonials.map(({ slug, name }) => (
            <SiteLink key={slug} to={`${paths.recommendations}#${slug}`}>{name} <ArrowRight size={15} aria-hidden="true" /></SiteLink>
          ))}
        </nav>
      )}
      <div className="recommendation-letters">
        {testimonials.map(({ slug, name, initials, company, content }) => (
          <article className="home-panel recommendation-letter" key={slug} id={slug} aria-labelledby={`letter-${slug}`} tabIndex={-1}>
            <header>
              <span className="testimonial-card__initials" aria-hidden="true">{initials}</span>
              <div>
                <h2 id={`letter-${slug}`}>{name}</h2>
                <p>{content[language].role} · {company}</p>
              </div>
              <Quote size={23} aria-hidden="true" />
            </header>
            <blockquote className="internal-copy">
              {content[language].letter.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            </blockquote>
          </article>
        ))}
      </div>
    </div>
  )
}
