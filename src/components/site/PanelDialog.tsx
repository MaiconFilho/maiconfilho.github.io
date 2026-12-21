import { X } from 'lucide-react'
import { useLayoutEffect, useRef } from 'react'
import type { KeyboardEventHandler, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

interface PanelDialogProps {
  id: string
  open: boolean
  onDismiss: () => void
  title: string
  placement: 'header' | 'left' | 'right' | 'center'
  closeLabel?: string
  onKeyDown?: KeyboardEventHandler<HTMLDialogElement>
  children: ReactNode
}

export function PanelDialog({ id, open, onDismiss, title, placement, closeLabel, onKeyDown, children }: PanelDialogProps) {
  const { t } = useTranslation()
  const ref = useRef<HTMLDialogElement>(null)

  useLayoutEffect(() => {
    const dialog = ref.current
    if (open && !dialog?.open) dialog?.showModal()
    if (!open && dialog?.open) dialog.close()
  }, [open])

  return (
    <dialog
      id={id}
      ref={ref}
      className={`panel-dialog panel-dialog--${placement}`}
      aria-labelledby={`${id}-title`}
      onKeyDown={onKeyDown}
      onCancel={(event) => {
        event.preventDefault()
        onDismiss()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onDismiss()
      }}
    >
      <div className="panel-dialog__sheet">
        <div className="panel-dialog__heading">
          <h2 id={`${id}-title`}>{title}</h2>
          <button type="button" className="site-control panel-dialog__close" onClick={onDismiss} aria-label={closeLabel ?? t('shell.close')}>
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
