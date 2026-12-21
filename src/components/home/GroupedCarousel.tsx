import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useId, useRef, useState, useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

const groupMedia = '(min-width: 48rem)'

function subscribeToWidth(update: () => void) {
  const query = window.matchMedia(groupMedia)
  query.addEventListener('change', update)
  return () => query.removeEventListener('change', update)
}

interface IdentifiedItem {
  id: string
}

interface GroupedCarouselProps<T extends IdentifiedItem> {
  items: readonly T[]
  label: string
  renderItem: (item: T) => ReactNode
  testimonial?: boolean
}

export function GroupedCarousel<T extends IdentifiedItem>({ items, label, renderItem, testimonial = false }: GroupedCarouselProps<T>) {
  const { t } = useTranslation()
  const wide = useSyncExternalStore(subscribeToWidth, () => window.matchMedia(groupMedia).matches, () => false)
  const [startIndex, setStartIndex] = useState(0)
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const cardsId = useId()
  const perGroup = testimonial || !wide ? 1 : 2
  const total = Math.ceil(items.length / perGroup)
  const group = Math.min(Math.floor(startIndex / perGroup), total - 1)
  const current = group + 1
  const visible = items.slice(group * perGroup, current * perGroup)
  const status = testimonial
    ? `${String(current).padStart(2, '0')} / ${String(total).padStart(2, '0')}`
    : t('home.carousel.group', { current, total })

  function move(direction: number) {
    const next = Math.max(0, Math.min(group + direction, total - 1))
    setStartIndex(next * perGroup)
  }

  if (total === 0) return null

  return (
    <div className={`home-carousel${testimonial ? ' home-carousel--testimonials' : ''}`} role="group" aria-label={label}>
      <div className="home-carousel__controls">
        <p className="home-carousel__status" role="status">{status}</p>
        <button
          className="site-control home-carousel__button"
          type="button"
          disabled={group === 0}
          aria-label={t(testimonial ? 'home.carousel.previousTestimonial' : 'home.carousel.previous')}
          aria-controls={cardsId}
          onClick={() => move(-1)}
        >
          <ArrowLeft size={17} aria-hidden="true" />
        </button>
        <button
          className="site-control home-carousel__button"
          type="button"
          disabled={group === total - 1}
          aria-label={t(testimonial ? 'home.carousel.nextTestimonial' : 'home.carousel.next')}
          aria-controls={cardsId}
          onClick={() => move(1)}
        >
          <ArrowRight size={17} aria-hidden="true" />
        </button>
      </div>
      <div
        className="home-carousel__cards"
        id={cardsId}
        onPointerDown={(event) => {
          if (event.pointerType === 'touch' && event.isPrimary) touchStart.current = { x: event.clientX, y: event.clientY }
        }}
        onPointerCancel={() => { touchStart.current = null }}
        onPointerUp={(event) => {
          const start = touchStart.current
          touchStart.current = null
          if (!start || event.pointerType !== 'touch') return
          const movement = event.clientX - start.x
          const vertical = event.clientY - start.y
          if (Math.abs(movement) > 56 && Math.abs(movement) > Math.abs(vertical) * 1.4) move(movement < 0 ? 1 : -1)
        }}
      >
        {visible.map((item) => <div className="home-carousel__item" key={item.id}>{renderItem(item)}</div>)}
      </div>
    </div>
  )
}
