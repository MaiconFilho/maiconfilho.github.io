import { useEffect, useRef, useSyncExternalStore } from 'react'
import { useTranslation } from 'react-i18next'
import { useOutletContext } from 'react-router'
import type { SiteOutletContext } from '../app/SiteLayout'
import { ContactSection, TestimonialsSection } from '../components/home/HomeContact'
import { HomeHero } from '../components/home/HomeHero'
import { EducationSection, ProjectsSection } from '../components/home/HomePortfolio'
import { AboutSection, ExperienceSection, ServicesSection } from '../components/home/HomeWork'
import { profile } from '../data/portfolio'

const motionMedia = '(prefers-reduced-motion: reduce)'

function subscribeToMotion(update: () => void) {
  const media = window.matchMedia(motionMedia)
  media.addEventListener('change', update)
  return () => media.removeEventListener('change', update)
}

export function HomePage() {
  const { t } = useTranslation()
  const { sculpture, motion: configuredMotion } = useOutletContext<SiteOutletContext>()
  const reducedMotion = useSyncExternalStore(subscribeToMotion, () => window.matchMedia(motionMedia).matches, () => true)
  const motion = reducedMotion ? 0 : configuredMotion
  const home = useRef<HTMLDivElement>(null)
  const whatsapp = `https://wa.me/${profile.whatsapp.number}?text=${encodeURIComponent(t('home.hero.whatsappMessage'))}`

  useEffect(() => {
    if (motion === 0 || !home.current) return
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue
        target.setAttribute('data-revealed', '')
        observer.unobserve(target)
      }
    }, { rootMargin: '0px 0px -6% 0px' })
    for (const section of home.current.querySelectorAll('[data-reveal]:not([data-revealed])')) observer.observe(section)
    return () => observer.disconnect()
  }, [motion])

  return (
    <div className="home-page" ref={home}>
      <HomeHero whatsapp={whatsapp} sculpture={sculpture} animated={motion > 0} />
      <div className="home-sections">
        <AboutSection />
        <ServicesSection />
        <ExperienceSection />
        <ProjectsSection />
        <EducationSection motion={motion} />
        <TestimonialsSection />
        <ContactSection whatsapp={whatsapp} />
      </div>
    </div>
  )
}
