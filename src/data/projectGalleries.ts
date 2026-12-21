import type { Language } from '../i18n/resources'
import type { Project } from './portfolio'

export interface ProjectImage {
  file: string
  width: number
  height: number
  placeholder: boolean
  description?: Partial<Record<Language, string>>
}

const provisionalGallery: readonly ProjectImage[] = ['cover.webp', '01.webp', '02.webp'].map((file) => ({
  file,
  width: 1200,
  height: 720,
  placeholder: true,
}))

const draftCover = provisionalGallery.slice(0, 1)

export const projectGalleries: Record<Project['slug'], readonly ProjectImage[]> = {
  interamed: provisionalGallery,
  'agente-preditivo-credito': provisionalGallery,
  'agendamento-quadras': provisionalGallery,
  'login-php-poo': provisionalGallery,
  checksmart: draftCover,
  'landing-page-barbearia': draftCover,
  'site-institucional-clinica': draftCover,
}
