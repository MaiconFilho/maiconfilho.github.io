import { ArrowRight, BriefcaseBusiness, Camera, Code2, GitBranch, GraduationCap, Grid2X2, Layers3, MessageCircle } from 'lucide-react'
import { lazy, Suspense, useEffect, useState } from 'react'
import type { PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { homeLink, homeSections } from '../../app/paths'
import { profile } from '../../data/portfolio'
import { BrandMark } from '../monogram/BrandMark'
import { SiteLink } from '../site/SiteLink'

const ParticleMonogram = lazy(() => import('../monogram/ParticleMonogram'))
const highlights = [
  { id: 'production', icon: Code2 },
  { id: 'delivery', icon: Layers3 },
  { id: 'degree', icon: GraduationCap },
] as const

function trackDepth(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse' || !document.documentElement.hasAttribute('data-section-depth')) return
  const surface = event.currentTarget
  const bounds = surface.getBoundingClientRect()
  const vertical = (event.clientY - bounds.top) / bounds.height - 0.5
  const horizontal = (event.clientX - bounds.left) / bounds.width - 0.5
  surface.style.setProperty('--pointer-x', `${horizontal * 32}px`)
  surface.style.setProperty('--pointer-y', `${vertical * 24}px`)
}

function resetDepth(event: PointerEvent<HTMLElement>) {
  event.currentTarget.style.removeProperty('--pointer-x')
  event.currentTarget.style.removeProperty('--pointer-y')
}

function RoleCycle({ roles, animated }: { roles: string[]; animated: boolean }) {
  const [state, setState] = useState({ role: 0, length: roles[0]?.length ?? 0, erasing: true })
  const role = roles[state.role] ?? ''
  const length = Math.min(state.length, role.length)

  useEffect(() => {
    if (!animated || roles.length < 2) return
    const finished = state.erasing ? length === role.length : length === 0
    const delay = finished ? (state.erasing ? 2400 : 230) : (state.erasing ? 26 : 48)
    const timer = window.setTimeout(() => {
      if (state.erasing && length === 0) {
        setState({ role: (state.role + 1) % roles.length, length: 0, erasing: false })
      } else if (!state.erasing && length + 1 >= role.length) {
        setState({ ...state, length: role.length, erasing: true })
      } else {
        setState({ ...state, length: length + (state.erasing ? -1 : 1) })
      }
    }, delay)
    return () => window.clearTimeout(timer)
  }, [animated, state, role.length, length, roles.length])

  return (
    <p className="hero-roles">
      <span className="sr-only">{roles.join('. ')}</span>
      {roles.map((text) => <span key={text} className="hero-roles__measure" aria-hidden="true">{text}</span>)}
      <span className="hero-roles__line" aria-hidden="true">
        {animated ? role.slice(0, length) : roles[0]}
        {animated && <span className="hero-roles__cursor" />}
      </span>
    </p>
  )
}

interface HomeHeroProps {
  whatsapp: string
  sculpture: boolean
  animated: boolean
}

export function HomeHero({ whatsapp, sculpture, animated }: HomeHeroProps) {
  const { t, i18n } = useTranslation()
  const socials = [
    { label: 'GitHub', to: profile.github, icon: GitBranch },
    { label: 'LinkedIn', to: profile.linkedin, icon: BriefcaseBusiness },
    { label: 'Instagram', to: profile.instagram, icon: Camera },
    { label: 'WhatsApp', to: whatsapp, icon: MessageCircle },
  ]
  const roles = t('home.hero.roles', { returnObjects: true })

  return (
    <>
      <section
        id={homeSections.home}
        className="home-hero"
        aria-labelledby="hero-name"
        tabIndex={-1}
        onPointerMove={trackDepth}
        onPointerLeave={resetDepth}
      >
        <div className="home-hero__body">
          <p className="home-kicker">{profile.location} · {t('country')}</p>
          <h1 className="foundation__title" id="hero-name">{profile.displayName}</h1>
          <RoleCycle key={i18n.resolvedLanguage} roles={roles} animated={animated} />
          <p className="foundation__description">{t('pages.home.description')}</p>

          <div className="home-hero__actions">
            <a className="foundation__action foundation__action--primary" href={whatsapp} title={profile.whatsapp.display} target="_blank" rel="noreferrer">
              <MessageCircle size={18} aria-hidden="true" /> {t('home.hero.quote')}
            </a>
            <SiteLink className="foundation__action" to={homeLink('projects')}>
              <Grid2X2 size={17} aria-hidden="true" /> {t('home.hero.projects')}
              <ArrowRight size={15} aria-hidden="true" />
            </SiteLink>
          </div>

          <nav className="hero-socials" aria-label={t('home.hero.social')}>
            {socials.map(({ label, to, icon: Icon }) => (
              <a key={label} href={to} target="_blank" rel="noreferrer">
                <Icon size={15} aria-hidden="true" /> {label}
              </a>
            ))}
          </nav>
        </div>
        <div className="home-hero__art" aria-hidden="true" data-section-art>
          <div className="hero-art__stage section-art__layer">
            <span className="hero-art__mark"><BrandMark /></span>
            {sculpture && (
              <Suspense fallback={null}>
                {import.meta.env.SSR
                  ? <canvas className="foundation__monogram" />
                  : <ParticleMonogram />}
              </Suspense>
            )}
          </div>
        </div>
      </section>

      <ul className="home-highlights" role="list" aria-label={t('home.highlights.label')}>
        {highlights.map(({ id, icon: Icon }) => (
          <li key={id}>
            <Icon size={19} aria-hidden="true" />
            <div>
              <p className="home-highlights__title">{t(`home.highlights.${id}.title`)}</p>
              <p>{t(`home.highlights.${id}.text`)}</p>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
