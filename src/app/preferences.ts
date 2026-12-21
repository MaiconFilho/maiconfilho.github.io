export const palettes = {
  original: { primary: '#10b981', secondary: '#22d3ee' },
  ocean: { primary: '#3b82f6', secondary: '#38e9e2' },
  ember: { primary: '#f97352', secondary: '#facc62' },
  forest: { primary: '#8acb68', secondary: '#d6e377' },
} satisfies Record<string, { primary: string; secondary: string }>

export const defaultLab = {
  ...palettes.original,
  radius: 28,
  motion: 100,
  sculpture: true,
  microinteractions: true,
  depth: true,
  constellation: true,
}

export const defaultAccessibility = {
  textSize: 100,
  lineHeight: 165,
  letterSpacing: 0,
  readableFont: false,
  highContrast: false,
  highlightLinks: false,
  largeCursor: false,
  strongFocus: false,
  pauseMotion: false,
}

export type LabPreferences = typeof defaultLab
export type AccessibilityPreferences = typeof defaultAccessibility

export interface Preferences {
  lab: LabPreferences
  accessibility: AccessibilityPreferences
}

const storageKey = 'maicon-portfolio-preferences'
const defaults = { lab: defaultLab, accessibility: defaultAccessibility }

function record(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' ? value as Record<string, unknown> : {}
}

function color(value: unknown, fallback: string) {
  return typeof value === 'string' && /^#[\da-f]{6}$/i.test(value) ? value.toLowerCase() : fallback
}

function numberWithin(value: unknown, fallback: number, min: number, max: number) {
  return typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback
}

function flag(value: unknown, fallback: boolean) {
  return typeof value === 'boolean' ? value : fallback
}

export function readPreferences(): Preferences {
  try {
    const saved = record(JSON.parse(localStorage.getItem(storageKey) ?? '{}'))
    const lab = record(saved.lab)
    const access = record(saved.accessibility)

    return {
      lab: {
        primary: color(lab.primary, defaultLab.primary),
        secondary: color(lab.secondary, defaultLab.secondary),
        radius: numberWithin(lab.radius, defaultLab.radius, 0, 48),
        motion: numberWithin(lab.motion, defaultLab.motion, 0, 100),
        sculpture: flag(lab.sculpture, defaultLab.sculpture),
        microinteractions: flag(lab.microinteractions, defaultLab.microinteractions),
        depth: flag(lab.depth, defaultLab.depth),
        constellation: flag(lab.constellation, defaultLab.constellation),
      },
      accessibility: {
        textSize: numberWithin(access.textSize, defaultAccessibility.textSize, 100, 150),
        lineHeight: numberWithin(access.lineHeight, defaultAccessibility.lineHeight, 150, 230),
        letterSpacing: numberWithin(access.letterSpacing, defaultAccessibility.letterSpacing, 0, 12),
        readableFont: flag(access.readableFont, defaultAccessibility.readableFont),
        highContrast: flag(access.highContrast, defaultAccessibility.highContrast),
        highlightLinks: flag(access.highlightLinks, defaultAccessibility.highlightLinks),
        largeCursor: flag(access.largeCursor, defaultAccessibility.largeCursor),
        strongFocus: flag(access.strongFocus, defaultAccessibility.strongFocus),
        pauseMotion: flag(access.pauseMotion, defaultAccessibility.pauseMotion),
      },
    }
  } catch {
    return defaults
  }
}

export function savePreferences(preferences: Preferences) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(preferences))
  } catch {
    // The controls still apply when the browser blocks storage.
  }
}

function isLight(hex: string) {
  const channels = [1, 3, 5].map((start) => {
    const component = Number.parseInt(hex.slice(start, start + 2), 16) / 255
    return component <= 0.04045 ? component / 12.92 : ((component + 0.055) / 1.055) ** 2.4
  })
  const [red = 0, green = 0, blue = 0] = channels
  // Black has greater contrast than white above this luminance.
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue >= Math.sqrt(0.0525) - 0.05
}

export function applyPreferences({ lab, accessibility }: Preferences) {
  const root = document.documentElement
  const lightAccent = isLight(lab.primary)
  const variables = {
    '--accent': lab.primary,
    '--accent-secondary': lab.secondary,
    '--on-accent': lightAccent ? 'var(--black)' : 'var(--white)',
    '--accent-hover-tone': lightAccent ? 'var(--white)' : 'var(--black)',
    '--radius-ui': `${lab.radius}px`,
    '--motion-level': String(lab.motion / 100),
    '--text-scale': String(accessibility.textSize / 100),
    '--line-body': String(accessibility.lineHeight / 100),
    '--tracking-body': `${accessibility.letterSpacing / 100}em`,
  }

  for (const [name, value] of Object.entries(variables)) root.style.setProperty(name, value)

  root.toggleAttribute('data-static-controls', !lab.microinteractions)
  root.toggleAttribute('data-section-depth', lab.depth)
  root.toggleAttribute('data-readable-font', accessibility.readableFont)
  root.toggleAttribute('data-high-contrast', accessibility.highContrast)
  root.toggleAttribute('data-highlight-links', accessibility.highlightLinks)
  root.toggleAttribute('data-large-cursor', accessibility.largeCursor)
  root.toggleAttribute('data-strong-focus', accessibility.strongFocus)
  root.toggleAttribute('data-pause-motion', accessibility.pauseMotion)
}
