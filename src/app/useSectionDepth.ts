import { useEffect } from 'react'

export function useSectionDepth(enabled: boolean, pathname: string) {
  useEffect(() => {
    if (!enabled) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0

    function update() {
      frame = 0
      if (reducedMotion.matches) return

      const viewportHeight = window.innerHeight
      const positions = [...document.querySelectorAll<HTMLElement>('[data-section-art]')].flatMap((element) => {
        const rect = element.getBoundingClientRect()
        if (rect.bottom < 0 || rect.top > viewportHeight) return []
        const offset = (viewportHeight / 2 - rect.top - rect.height / 2) / viewportHeight
        return [{ element, offset: Math.max(-1, Math.min(1, offset)) }]
      })

      for (const { element, offset } of positions) {
        element.style.setProperty('--depth-scroll', `${offset * 22}px`)
      }
    }

    function schedule() {
      if (!frame && !reducedMotion.matches) frame = window.requestAnimationFrame(update)
    }

    schedule()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    reducedMotion.addEventListener('change', schedule)

    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      reducedMotion.removeEventListener('change', schedule)
    }
  }, [enabled, pathname])
}
