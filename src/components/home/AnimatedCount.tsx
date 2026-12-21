import { useEffect, useMemo, useRef, useState } from 'react'

interface AnimatedCountProps {
  total: number
  locale: string
  duration: number
}

export function AnimatedCount({ total, locale, duration }: AnimatedCountProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const [value, setValue] = useState(duration > 0 ? 0 : total)
  const number = useMemo(() => new Intl.NumberFormat(locale), [locale])

  useEffect(() => {
    const node = ref.current
    if (!node || duration <= 0) return
    let frame = 0

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return
      observer.disconnect()
      const start = performance.now()

      function update(now: number) {
        const progress = Math.min(1, (now - start) / duration)
        setValue(Math.round(total * (1 - (1 - progress) ** 3)))
        if (progress < 1) frame = requestAnimationFrame(update)
      }

      frame = requestAnimationFrame(update)
    }, { threshold: 0.35 })
    observer.observe(node)

    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [duration, total])

  return (
    <span ref={ref}>
      <span aria-hidden="true">{number.format(duration > 0 ? value : total)}</span>
      <span className="sr-only">{number.format(total)}</span>
    </span>
  )
}
