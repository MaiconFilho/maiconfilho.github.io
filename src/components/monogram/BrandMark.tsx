import { monogramGlyphs } from './geometry'

export function BrandMark() {
  return (
    <svg aria-hidden="true" viewBox="-132 -58 264 116" className="brand-mark" focusable="false">
      {monogramGlyphs.map((glyph, index) => (
        <polygon
          key={index}
          fill={index === 0 ? 'var(--accent-text)' : 'var(--accent-secondary)'}
          points={glyph.map(([x, y]) => `${x},${y}`).join(' ')}
        />
      ))}
    </svg>
  )
}
