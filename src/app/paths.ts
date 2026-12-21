export const paths = {
  home: '/',
  library: '/biblioteca',
  career: '/carreira',
  recommendations: '/recomendacoes',
  project: '/projetos/:slug',
} as const

export const homeSections = {
  home: 'inicio',
  services: 'servicos',
  about: 'sobre',
  experience: 'experiencia',
  projects: 'projetos',
  education: 'formacao',
  contact: 'contato',
} as const

export function homeLink(section: keyof typeof homeSections) {
  return `${paths.home}#${homeSections[section]}`
}
