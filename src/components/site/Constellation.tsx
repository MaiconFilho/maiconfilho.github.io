import { useEffect, useRef } from 'react'
import { isLimitedDevice } from '../../lib/device'

interface Star {
  x: number
  y: number
  phase: number
  size: number
}

function createStars(count: number): Star[] {
  const columns = Math.ceil(Math.sqrt(count * 1.5))
  const rows = Math.ceil(count / columns)
  return Array.from({ length: count }, (_, index) => ({
    x: (index % columns + Math.random()) / columns,
    y: (Math.floor(index / columns) + Math.random()) / rows,
    phase: Math.random() * Math.PI * 2,
    size: 1.05 + Math.random() * 1.65,
  }))
}

export default function Constellation() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    const surface = canvas
    const ctx = context
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const limited = isLimitedDevice()

    let stars: Star[] = []
    let width = 0
    let height = 0
    let frame = 0
    let lastDraw = 0
    let intensity = 0
    let tint = ''
    let highlight = ''

    function draw(now: number) {
      ctx.clearRect(0, 0, width, height)
      const drift = intensity * now / 14500
      const points = stars.map((star) => ({
        x: star.x * width + Math.cos(star.phase + drift) * 19,
        y: star.y * height + Math.sin(star.phase + drift) * 22,
        size: star.size,
      }))
      const reach = Math.min(184, Math.max(127, Math.sqrt(width * height / stars.length) * 1.34))
      ctx.strokeStyle = tint
      ctx.fillStyle = highlight
      ctx.lineWidth = 1.15

      for (const [index, point] of points.entries()) {
        for (let next = index + 1; next < points.length; next++) {
          const neighbor = points[next]!
          const distance = Math.hypot(point.x - neighbor.x, point.y - neighbor.y)
          if (distance >= reach) continue
          ctx.globalAlpha = (1 - distance / reach) * 0.43
          ctx.beginPath()
          ctx.moveTo(point.x, point.y)
          ctx.lineTo(neighbor.x, neighbor.y)
          ctx.stroke()
        }

        ctx.globalAlpha = 0.56
        ctx.beginPath()
        ctx.arc(point.x, point.y, point.size, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }

    function animate(now: number) {
      if (now - lastDraw >= 40) {
        draw(now)
        lastDraw = now
      }
      frame = window.requestAnimationFrame(animate)
    }

    function refresh() {
      if (frame) window.cancelAnimationFrame(frame)
      frame = 0
      const style = getComputedStyle(surface)
      tint = style.getPropertyValue('--accent').trim()
      highlight = style.getPropertyValue('--accent-secondary').trim()
      const highContrast = document.documentElement.hasAttribute('data-high-contrast')
      intensity = limited || reducedMotion.matches || highContrast ? 0 : Number(style.getPropertyValue('--motion-intensity'))
      draw(performance.now())
      if (intensity > 0 && !document.hidden) {
        frame = window.requestAnimationFrame(animate)
      }
    }

    function resize() {
      width = surface.clientWidth
      height = surface.clientHeight
      const density = Math.min(devicePixelRatio || 1, 1.5)
      surface.width = Math.round(width * density)
      surface.height = Math.round(height * density)
      ctx.setTransform(density, 0, 0, density, 0, 0)
      const count = Math.max(19, Math.min(43, Math.round(width * height / 29000)))
      if (stars.length !== count) stars = createStars(count)
      refresh()
    }

    const sizeObserver = new ResizeObserver(resize)
    const themeObserver = new MutationObserver(refresh)
    resize()
    sizeObserver.observe(surface)
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['style', 'data-pause-motion', 'data-high-contrast'],
    })
    reducedMotion.addEventListener('change', refresh)
    document.addEventListener('visibilitychange', refresh)

    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      sizeObserver.disconnect()
      themeObserver.disconnect()
      reducedMotion.removeEventListener('change', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" className="site-constellation" />
}
