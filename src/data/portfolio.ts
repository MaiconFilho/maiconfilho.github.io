export const profile = {
  displayName: 'Maicon Filho',
  fullName: 'Maicon Antonio Calegari Filho',
  location: 'Chapecó, SC',
  email: 'maiconantoniofilho@gmail.com',
  whatsapp: {
    number: '5549989258466',
    display: '(49) 98925-8466',
  },
  github: 'https://github.com/MaiconFilho',
  linkedin: 'https://www.linkedin.com/in/maicon-filho',
  instagram: 'https://www.instagram.com/maicon_f1lho_/',
  stack: ['C# .NET Core', 'SQL Server', 'GeneXus', 'React'],
} as const

export const currentJob = {
  id: 'infogen',
  employer: 'Infogen Sistemas',
  start: 2024,
  end: null,
  location: profile.location,
  stack: ['GeneXus', 'C# .NET Core', 'SQL Server', 'Git'],
} as const

export const experiences = [
  currentJob,
  { id: 'uceff', employer: 'UCEFF Faculdades', start: 2023, end: 2023, location: profile.location, stack: ['HTML'] },
  { id: 'brf', employer: 'BRF S.A. (Brasil Foods)', start: 2021, end: 2022, location: profile.location, stack: [] },
] as const

const projectCategories = ['sites', 'systems', 'data', 'academic'] as const
export type ProjectCategory = (typeof projectCategories)[number]
export const projectFilterCategories = ['systems', 'data'] as const satisfies readonly ProjectCategory[]
type ProjectStatus = 'public' | 'private' | 'development'

interface ProjectFacts {
  interactionCards: number
  generalSummaries: number
  schemaTables: number
  schemaFields: number
}

interface ProjectMetadata {
  slug: string
  categories: readonly ProjectCategory[]
  statuses: readonly ProjectStatus[]
  published: boolean
  stack: readonly string[]
  facts?: ProjectFacts
  site?: string
  code?: string
  featured?: boolean
}

const projectList = [
  {
    slug: 'interamed',
    categories: ['systems', 'data'],
    statuses: ['public'],
    published: true,
    featured: true,
    site: 'https://interamed-web.vercel.app/',
    code: 'https://github.com/MaiconFilho/TCCII',
    facts: {
      interactionCards: 4512,
      generalSummaries: 286,
      schemaTables: 5,
      schemaFields: 60,
    },
    stack: ['Next.js 16', 'React 19', 'TypeScript', 'Tailwind CSS 4', 'shadcn/ui', 'Python', 'FastAPI', 'PostgreSQL', 'Supabase', 'Selenium', 'OCR', 'Vercel'],
  },
  {
    slug: 'agente-preditivo-credito',
    categories: ['data'],
    statuses: ['public'],
    published: true,
    code: 'https://github.com/MaiconFilho/Predictive-Agent-Specialist',
    stack: ['Python', 'FastAPI', 'Streamlit', 'MLP', 'Naive Bayes', 'Google Gemini'],
  },
  {
    slug: 'agendamento-quadras',
    categories: ['systems'],
    statuses: ['public'],
    published: true,
    code: 'https://github.com/MaiconFilho/Agendamento_Quadras',
    stack: ['PHP', 'CodeIgniter 4', 'PostgreSQL'],
  },
  {
    slug: 'login-php-poo',
    categories: ['academic'],
    statuses: ['public'],
    published: true,
    code: 'https://github.com/MaiconFilho/prog3-a1-poo-MaiconFilho',
    stack: ['PHP'],
  },
  {
    slug: 'checksmart',
    categories: ['systems'],
    statuses: ['private', 'development'],
    published: false,
    stack: [],
  },
  {
    slug: 'landing-page-barbearia',
    categories: ['sites'],
    statuses: ['development'],
    published: false,
    site: '',
    stack: [],
  },
  {
    slug: 'site-institucional-clinica',
    categories: ['sites'],
    statuses: ['development'],
    published: false,
    site: '',
    stack: [],
  },
] as const satisfies readonly ProjectMetadata[]

export type ProjectSlug = (typeof projectList)[number]['slug']
export type Project = ProjectMetadata & { slug: ProjectSlug }

export interface ProjectCopy {
  title: string
  summary: string
  overview?: string
  scope?: string
  tags: readonly string[]
  features: readonly string[]
  decisions: readonly { label: string; text: string }[]
  technologies: readonly { label: string; text: string }[]
}

export const projects: readonly Project[] = projectList
export const publishedProjects = projects.filter(({ published }) => published)

interface CourseMetadata {
  id: string
  institution: string
  hours?: number
  year?: number
  from?: number
  certificate?: string
}

export const degree = {
  id: 'degree',
  from: 2023,
  to: 2026,
  institution: 'Universidade do Oeste de Santa Catarina (Unoesc)',
  campus: 'Unoesc Chapecó',
  location: profile.location,
  hours: null,
  completedMonth: '2026-12',
} as const

const brisa = { id: 'brisa', institution: 'Unoesc Chapecó', year: 2024, hours: 540 } as const

export const complementaryCourses = [
  brisa,
  { id: 'web', institution: 'Unoesc Chapecó', hours: 340 },
  { id: 'pcp', institution: 'SENAI Chapecó', hours: 800 },
  { id: 'informatics', institution: 'Cebrac Chapecó', hours: 124 },
] as const satisfies readonly CourseMetadata[]

const courseList = [
  { id: degree.id, institution: degree.campus, from: degree.from, year: degree.to },
  ...complementaryCourses,
] as const satisfies readonly CourseMetadata[]

type CourseId = (typeof courseList)[number]['id']
export type Course = CourseMetadata & { id: CourseId }
export const courses: readonly Course[] = courseList

export const education = [
  degree,
  {
    id: 'residency',
    from: brisa.year,
    to: brisa.year,
    institution: brisa.institution,
    location: profile.location,
    hours: brisa.hours,
  },
] as const

export const highSchool = {
  id: 'highSchool',
  from: 2020,
  to: 2022,
  institution: 'E.E.B. Bom Pastor',
  location: profile.location,
  hours: null,
} as const

interface Testimonial {
  slug: string
  name: string
  initials: string
  company: string
  content: Record<'pt' | 'en' | 'es', { quote: string; role: string; letter: readonly string[] }>
}

export const testimonials: readonly Testimonial[] = []
