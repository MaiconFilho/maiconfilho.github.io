import { ArrowRight } from 'lucide-react'
import { useId } from 'react'
import type { ReactNode } from 'react'
import { SiteLink } from '../site/SiteLink'

interface HomeSectionProps {
  id: string
  label: string
  title: string
  intro: string
  children: ReactNode
  className?: string
}

export function HomeSection({ id, label, title, intro, children, className = '' }: HomeSectionProps) {
  const heading = useId()
  return (
    <section
      id={id}
      className={`home-section ${className}`}
      aria-labelledby={heading}
      tabIndex={-1}
      data-reveal
    >
      <header className="home-section__heading">
        <p className="home-kicker">{label}</p>
        <h2 id={heading} className="home-section__title">{title}</h2>
        <p className="home-section__intro">{intro}</p>
      </header>
      {children}
    </section>
  )
}

export function SectionLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <SiteLink className="section-link" to={to}>
      {children} <ArrowRight size={17} aria-hidden="true" />
    </SiteLink>
  )
}

export function Tags({ items }: { items: readonly string[] }) {
  if (items.length === 0) return null
  return (
    <ul className="home-tags" role="list">
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  )
}
