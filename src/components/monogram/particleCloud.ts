import { monogramGlyphs } from './geometry'
import type { Point } from './geometry'
export type Pigment = 'accent' | 'accent-secondary' | 'text'

export interface Particle {
  x: number
  y: number
  z: number
  size: number
}

export interface ParticleLayer {
  pigment: Pigment
  opacity: number
  particles: Particle[]
}

function containsPoint(glyph: readonly Point[], x: number, y: number) {
  let inside = false
  let previous = glyph[glyph.length - 1]!

  for (const current of glyph) {
    const [ax, ay] = previous
    const [bx, by] = current
    if ((ay > y) !== (by > y) && x < ax + (bx - ax) * (y - ay) / (by - ay)) {
      inside = !inside
    }
    previous = current
  }

  return inside
}

export function createParticleCloud(): ParticleLayer[] {
  const dust: ParticleLayer = { pigment: 'accent-secondary', opacity: 0.26, particles: [] }
  const depth: ParticleLayer = { pigment: 'accent', opacity: 0.41, particles: [] }
  const emerald: ParticleLayer = { pigment: 'accent', opacity: 0.85, particles: [] }
  const cyan: ParticleLayer = { pigment: 'accent-secondary', opacity: 0.79, particles: [] }
  const highlights: ParticleLayer = { pigment: 'text', opacity: 0.86, particles: [] }

  for (let index = 0; index < 58; index++) {
    const angle = Math.random() * Math.PI * 2
    const distance = 112 + Math.random() * 65
    dust.particles.push({
      x: Math.cos(angle) * distance,
      y: Math.sin(angle) * distance * 0.73,
      z: Math.random() * 55 - 32,
      size: 0.55 + Math.random() * 0.8,
    })
  }

  for (const glyph of monogramGlyphs) {
    let previous = glyph[glyph.length - 1]!

    for (const current of glyph) {
      const dx = current[0] - previous[0]
      const dy = current[1] - previous[1]
      const samples = Math.ceil(Math.hypot(dx, dy) / 3.1)

      for (let index = 0; index < samples; index++) {
        for (let z = -14; z < 8; z += 4.5) {
          const t = (index + Math.random()) / samples
          depth.particles.push({
            x: previous[0] + dx * t,
            y: previous[1] + dy * t,
            z: z + Math.random() * 4.5,
            size: 0.75 + Math.random() * 0.58,
          })
        }
      }

      previous = current
    }
  }

  for (let y = -58; y < 58; y += 2.05) {
    for (let x = -132; x < 132; x += 2.05) {
      const px = x + Math.random() * 2.05
      const py = y + Math.random() * 2.05
      if (!monogramGlyphs.some((glyph) => containsPoint(glyph, px, py))) continue

      const tone = Math.random()
      const cyanAmount = (px + 132) / 264 * 0.56
      const layer = tone < 0.29 ? highlights : tone < 0.40 + cyanAmount ? cyan : emerald
      layer.particles.push({
        x: px,
        y: py,
        z: 8 + Math.random() * 3.2,
        size: 0.8 + Math.random() * 0.77,
      })
    }
  }

  return [dust, depth, emerald, cyan, highlights]
}
