import { Square, Volume2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router'
import type { AccessibilityPreferences } from '../../app/preferences'
import { PanelDialog } from '../site/PanelDialog'
import { RangeField, ToggleField } from './Fields'

const options = ['readableFont', 'highContrast', 'highlightLinks', 'largeCursor', 'strongFocus', 'pauseMotion'] as const

interface AccessibilityPanelProps {
  open: boolean
  onDismiss: () => void
  settings: AccessibilityPreferences
  onChange: (patch: Partial<AccessibilityPreferences>) => void
}

export function AccessibilityPanel({ open, onDismiss, settings, onChange }: AccessibilityPanelProps) {
  const { t, i18n } = useTranslation()
  const { pathname } = useLocation()
  const [available, setAvailable] = useState(true)
  const currentSpeech = useRef<SpeechSynthesisUtterance[] | null>(null)
  const [speech, setSpeech] = useState<'idle' | 'reading' | 'error'>('idle')
  const number = new Intl.NumberFormat(i18n.resolvedLanguage, { maximumFractionDigits: 2 })

  useEffect(() => {
    setAvailable(typeof window.speechSynthesis?.speak === 'function' && typeof SpeechSynthesisUtterance === 'function')
  }, [])

  useEffect(() => {
    setSpeech('idle')
    return () => {
      if (!currentSpeech.current) return
      currentSpeech.current = null
      window.speechSynthesis.cancel()
    }
  }, [pathname, i18n.resolvedLanguage])

  function stopReading() {
    currentSpeech.current = null
    window.speechSynthesis.cancel()
    setSpeech('idle')
  }

  function readPage() {
    if (speech === 'reading') {
      stopReading()
      return
    }

    const text = document.getElementById('page-content')?.innerText.trim() ?? ''
    const sections = text.split(/\n+/).flatMap((line) => line.match(/.{1,180}(?:\s|$)|\S{1,180}/gu) ?? [])
    if (sections.length === 0) return

    const engine = window.speechSynthesis
    const locale = document.documentElement.lang
    const voices = engine.getVoices()
    const voice = voices.find((candidate) => candidate.lang.toLowerCase() === locale.toLowerCase())
      ?? voices.find((candidate) => candidate.lang.split(/[-_]/)[0] === locale.split('-')[0])
    const queue = sections.map((section) => {
      const utterance = new SpeechSynthesisUtterance(section)
      utterance.lang = locale
      if (voice) utterance.voice = voice
      return utterance
    })

    currentSpeech.current = queue
    setSpeech('reading')

    for (const [index, utterance] of queue.entries()) {
      utterance.onend = () => {
        if (currentSpeech.current !== queue || index !== queue.length - 1) return
        currentSpeech.current = null
        setSpeech('idle')
      }
      utterance.onerror = () => {
        if (currentSpeech.current !== queue) return
        currentSpeech.current = null
        engine.cancel()
        setSpeech('error')
      }
      engine.speak(utterance)
    }
  }

  return (
    <PanelDialog id="accessibility-panel" open={open} onDismiss={onDismiss} title={t('accessibility.title')} placement="right">
      <div className="settings-content">
        <fieldset className="settings-group">
          <legend>{t('accessibility.typography')}</legend>
          <RangeField
            label={t('accessibility.textSize')}
            value={settings.textSize}
            formatted={`${settings.textSize}%`}
            min={100}
            max={150}
            step={5}
            onChange={(textSize) => onChange({ textSize })}
          />
          <RangeField
            label={t('accessibility.lineHeight')}
            value={settings.lineHeight}
            formatted={number.format(settings.lineHeight / 100)}
            min={150}
            max={230}
            step={5}
            onChange={(lineHeight) => onChange({ lineHeight })}
          />
          <RangeField
            label={t('accessibility.letterSpacing')}
            value={settings.letterSpacing}
            formatted={`${number.format(settings.letterSpacing / 100)} em`}
            min={0}
            max={12}
            onChange={(letterSpacing) => onChange({ letterSpacing })}
          />
        </fieldset>

        <fieldset className="settings-group settings-group--divided">
          <legend>{t('accessibility.display')}</legend>
          {options.map((key) => (
            <ToggleField
              key={key}
              label={t(`accessibility.${key}`)}
              checked={settings[key]}
              onChange={(checked) => onChange({ [key]: checked })}
            />
          ))}
        </fieldset>
        <div className="settings-speech">
          <button
            type="button"
            className="site-control settings-action settings-action--accent"
            onClick={readPage}
            disabled={!available}
          >
            {speech === 'reading' ? <Square size={15} aria-hidden="true" /> : <Volume2 size={17} aria-hidden="true" />}
            {t(speech === 'reading' ? 'accessibility.stopReading' : 'accessibility.readAloud')}
          </button>
          {(!available || speech === 'error') && (
            <p className="settings-feedback" role="status">
              {t(available ? 'accessibility.speechError' : 'accessibility.speechUnavailable')}
            </p>
          )}
        </div>
      </div>
    </PanelDialog>
  )
}
