import { useEffect, useRef, type ReactNode } from 'react'
import { useI18n } from '../i18n/useI18n'
import './ModalDialog.css'

interface ModalDialogProps {
  title?: string
  className?: string
  children: ReactNode
  onClose: () => void
}

export function ModalDialog({ title, className, children, onClose }: ModalDialogProps) {
  const { t } = useI18n()
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    dialog.current?.showModal()
  }, [])

  return (
    <dialog ref={dialog} className={['app-dialog', className].filter(Boolean).join(' ')} onClose={onClose}>
      <button className="icon-button dialog-close" aria-label={t.app.dialog.close} onClick={() => dialog.current?.close()}>
        ✕
      </button>
      {title && <h2>{title}</h2>}
      <div className="dialog-body">{children}</div>
    </dialog>
  )
}
