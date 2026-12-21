import { Info } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'

interface RangeFieldProps {
  label: string
  value: number
  formatted: string
  min: number
  max: number
  step?: number
  onChange: (value: number) => void
}

export function RangeField({ label, value, formatted, min, max, step = 1, onChange }: RangeFieldProps) {
  const id = useId()
  return (
    <div className="range-field">
      <div className="range-field__heading">
        <label htmlFor={id}>{label}</label>
        <span aria-hidden="true">{formatted}</span>
      </div>
      <input
        type="range"
        id={id}
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={formatted}
        onChange={(event) => onChange(event.target.valueAsNumber)}
      />
    </div>
  )
}

export function ToggleField({ label, checked, onChange, help }: {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  help?: { label: string; text: string }
}) {
  const id = useId()
  const helpId = `${id}-help`
  const [expanded, setExpanded] = useState(false)
  const explanation = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    if (expanded) explanation.current?.scrollIntoView({ block: 'nearest' })
  }, [expanded])

  return (
    <div className="toggle-field">
      <div className="toggle-field__heading">
        <label htmlFor={id}>{label}</label>
        {help && (
          <button
            className="toggle-field__info"
            type="button"
            aria-label={help.label}
            aria-expanded={expanded}
            aria-controls={helpId}
            title={help.text}
            onClick={() => setExpanded((current) => !current)}
          >
            <Info size={14} aria-hidden="true" />
          </button>
        )}
      </div>
      <label className="toggle-field__control">
        <input
          id={id}
          type="checkbox"
          role="switch"
          aria-describedby={help ? helpId : undefined}
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
        />
        <span className="toggle-field__track" aria-hidden="true" />
      </label>
      {help && <p ref={explanation} className="toggle-field__help" id={helpId} hidden={!expanded}>{help.text}</p>}
    </div>
  )
}
