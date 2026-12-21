import { Check, Copy, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { defaultLab, palettes } from '../../app/preferences'
import type { LabPreferences } from '../../app/preferences'
import { PanelDialog } from '../site/PanelDialog'
import { RangeField, ToggleField } from './Fields'

const interactionKeys = ['sculpture', 'microinteractions', 'depth', 'constellation'] as const
const paletteKeys = Object.keys(palettes) as Array<keyof typeof palettes>

interface LabPanelProps {
  open: boolean
  onDismiss: () => void
  lab: LabPreferences
  onChange: (patch: Partial<LabPreferences>) => void
}

export function LabPanel({ open, onDismiss, lab, onChange }: LabPanelProps) {
  const { t } = useTranslation()
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'manual'>('idle')
  const copyFallback = useRef<HTMLTextAreaElement>(null)
  const configuration = JSON.stringify(lab, null, 2)

  useEffect(() => {
    if (copyStatus !== 'manual' || !open) return
    copyFallback.current?.focus()
    copyFallback.current?.select()
  }, [copyStatus, open])

  function update(patch: Partial<LabPreferences>) {
    setCopyStatus('idle')
    onChange(patch)
  }

  async function copyConfiguration() {
    try {
      await navigator.clipboard.writeText(configuration)
      setCopyStatus('copied')
    } catch {
      setCopyStatus('manual')
    }
  }

  return (
    <PanelDialog id="lab-panel" open={open} onDismiss={onDismiss} title={t('lab.title')} placement="left">
      <div className="settings-content">
        <fieldset className="settings-group">
          <legend>{t('lab.palettes')}</legend>
          <div className="palette-grid">
            {paletteKeys.map((key) => {
              const palette = palettes[key]
              const active = lab.primary === palette.primary && lab.secondary === palette.secondary
              return (
                <button
                  type="button"
                  className="palette-choice"
                  key={key}
                  aria-pressed={active}
                  onClick={() => update(palette)}
                >
                  <span aria-hidden="true" className="palette-choice__swatches">
                    <span style={{ backgroundColor: palette.primary }} />
                    <span style={{ backgroundColor: palette.secondary }} />
                  </span>
                  <span>{t(`lab.presets.${key}`)}</span>
                  {active && <Check className="palette-choice__check" size={13} aria-hidden="true" />}
                </button>
              )
            })}
          </div>
        </fieldset>

        <fieldset className="settings-group">
          <legend>{t('lab.appearance')}</legend>
          <div className="color-grid">
            {(['primary', 'secondary'] as const).map((key) => (
              <label className="color-field" key={key}>
                <input type="color" value={lab[key]} onChange={(event) => update({ [key]: event.target.value })} />
                <span>{t(`lab.${key}`)}</span>
              </label>
            ))}
          </div>
          <RangeField
            label={t('lab.radius')}
            value={lab.radius}
            formatted={`${lab.radius} px`}
            min={0}
            max={48}
            onChange={(radius) => update({ radius })}
          />
          <RangeField
            label={t('lab.motion')}
            value={lab.motion}
            formatted={`${lab.motion}%`}
            min={0}
            max={100}
            onChange={(motion) => update({ motion })}
          />
        </fieldset>

        <fieldset className="settings-group settings-group--divided">
          <legend>{t('lab.interactions')}</legend>
          {interactionKeys.map((key) => (
            <ToggleField
              key={key}
              label={t(`lab.${key}`)}
              help={{ label: t('lab.helpLabel', { effect: t(`lab.${key}`) }), text: t(`lab.help.${key}`) }}
              checked={lab[key]}
              onChange={(checked) => update({ [key]: checked })}
            />
          ))}
        </fieldset>

        <div className="settings-actions">
          <button type="button" className="site-control settings-action" onClick={() => update(defaultLab)}>
            <RotateCcw size={16} aria-hidden="true" /> {t('lab.reset')}
          </button>
          <button type="button" className="site-control settings-action settings-action--accent" onClick={() => void copyConfiguration()}>
            <Copy size={16} aria-hidden="true" /> {t('lab.copy')}
          </button>
        </div>
        <div className="settings-feedback" role="status">
          {copyStatus === 'copied' && t('lab.copied')}
          {copyStatus === 'manual' && t('lab.copyManually')}
        </div>
        {copyStatus === 'manual' && (
          <textarea
            ref={copyFallback}
            className="settings-json"
            value={configuration}
            aria-label={t('lab.configuration')}
            rows={6}
            readOnly
            onFocus={(event) => event.currentTarget.select()}
          />
        )}
      </div>
    </PanelDialog>
  )
}
