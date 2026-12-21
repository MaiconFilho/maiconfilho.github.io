import type { ReactNode } from 'react'

interface InternalHeadingProps {
  title: string
  label?: string
  description?: string
  children?: ReactNode
}

export function InternalHeading({ title, label, description, children }: InternalHeadingProps) {
  return (
    <header className="internal-heading">
      {label && <p className="home-kicker">{label}</p>}
      <h1>{title}</h1>
      {description && <p className="internal-heading__intro">{description}</p>}
      {children}
    </header>
  )
}
