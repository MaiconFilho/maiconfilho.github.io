import { useEffect, useRef } from 'react'
import { isLimitedDevice } from '../../lib/device'
import { createParticleCloud } from './particleCloud'

export default function ParticleMonogram() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    const surface = canvas
    const ctx = context
    const cloud = createParticleCloud()
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const isLimited = isLimitedDevice()
    const target = { x: 0, y: 0, active: false }
    const pointer = { x: 0, y: 0, influence: 0 }

    let width = 0
    let height = 0
    let colors: string[] = []
    let motion = 0
    let visible = false
    let frame: number | undefined

    function animates() {
      return motion > 0 && visible && !document.hidden
    }

    function draw(now: number) {
      frame = undefined
      ctx.clearRect(0, 0, width, height)
      const moving = animates()

      if (moving) {
        pointer.x += (target.x - pointer.x) * 0.085
        pointer.y += (target.y - pointer.y) * 0.085
        pointer.influence += (Number(target.active) - pointer.influence) * 0.1
      } else {
        pointer.x = pointer.y = pointer.influence = 0
      }

      const drift = moving ? Math.sin(now / 2200) * motion : 0
      const pitch = -0.13 + 0.21 * pointer.y * motion
      const yaw = -0.24 + 0.42 * pointer.x * motion + 0.07 * drift
      const cosX = Math.cos(pitch)
      const sinX = Math.sin(pitch)
      const cosY = Math.cos(yaw)
      const sinY = Math.sin(yaw)
      const centerX = width / 2
      const centerY = height / 2 + 3 * drift
      const scale = Math.min(width / 365, height / 202, 1.6)
      const pointerX = (pointer.x + 1) * width / 2
      const pointerY = (pointer.y + 1) * height / 2
      const reach = 54 * scale

      for (const [index, layer] of cloud.entries()) {
        ctx.fillStyle = colors[index] ?? 'currentColor'
        ctx.globalAlpha = layer.opacity
        for (const point of layer.particles) {
          const rotatedX = point.x * cosY + point.z * sinY
          const rotatedZ = point.z * cosY - point.x * sinY
          const rotatedY = point.y * cosX - rotatedZ * sinX
          const depth = point.y * sinX + rotatedZ * cosX
          const zoom = scale * 460 / (460 - depth)
          let x = centerX + rotatedX * zoom
          let y = centerY + rotatedY * zoom

          if (pointer.influence > 0.01) {
            const dx = x - pointerX
            const dy = y - pointerY
            const distance = Math.hypot(dx, dy)
            if (distance < reach && distance > 0) {
              const force = (1 - distance / reach) ** 2 * 16 * scale * motion * pointer.influence
              x += dx / distance * force
              y += dy / distance * force
            }
          }

          const size = Math.max(0.52, point.size * zoom)
          ctx.fillRect(x - size / 2, y - size / 2, size, size)
        }
      }
      ctx.globalAlpha = 1

      if (moving) frame = window.requestAnimationFrame(draw)
    }

    function refresh() {
      const style = window.getComputedStyle(surface)
      colors = cloud.map(({ pigment }) => style.getPropertyValue(`--${pigment}`).trim())
      const intensity = Number.parseFloat(style.getPropertyValue('--motion-intensity'))
      motion = isLimited || reducedMotion.matches ? 0 : Math.max(0, intensity || 0)
      if (frame !== undefined) window.cancelAnimationFrame(frame)
      draw(performance.now())
    }

    function resize() {
      const bounds = surface.getBoundingClientRect()
      width = bounds.width
      height = bounds.height
      const density = Math.min(window.devicePixelRatio || 1, 2)
      surface.width = Math.round(width * density)
      surface.height = Math.round(height * density)
      ctx.setTransform(density, 0, 0, density, 0, 0)
      refresh()
      if (width > 0 && height > 0) surface.setAttribute('data-drawn', '')
    }

    function pointAt(event: PointerEvent) {
      if (!animates()) return
      const bounds = surface.getBoundingClientRect()
      target.x = (event.clientX - bounds.left) / bounds.width * 2 - 1
      target.y = (event.clientY - bounds.top) / bounds.height * 2 - 1
      target.active = true
    }

    function releasePointer() {
      target.x = target.y = 0
      target.active = false
    }

    function endTouch(event: PointerEvent) {
      if (event.pointerType !== 'mouse') releasePointer()
    }

    const resizeObserver = new ResizeObserver(resize)
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false
      refresh()
    })
    const themeObserver = new MutationObserver(refresh)

    resize()
    resizeObserver.observe(surface)
    intersectionObserver.observe(surface)
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'data-pause-motion', 'data-high-contrast'] })
    document.addEventListener('visibilitychange', refresh)
    reducedMotion.addEventListener('change', refresh)
    surface.addEventListener('pointermove', pointAt)
    surface.addEventListener('pointerdown', pointAt)
    surface.addEventListener('pointerup', endTouch)
    surface.addEventListener('pointercancel', releasePointer)
    surface.addEventListener('pointerleave', releasePointer)

    return () => {
      if (frame !== undefined) window.cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      themeObserver.disconnect()
      document.removeEventListener('visibilitychange', refresh)
      reducedMotion.removeEventListener('change', refresh)
      surface.removeEventListener('pointermove', pointAt)
      surface.removeEventListener('pointerdown', pointAt)
      surface.removeEventListener('pointerup', endTouch)
      surface.removeEventListener('pointercancel', releasePointer)
      surface.removeEventListener('pointerleave', releasePointer)
    }
  }, [])

  return <canvas className="foundation__monogram" ref={canvasRef} />
}
