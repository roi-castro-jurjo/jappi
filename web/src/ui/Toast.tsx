import { useEffect, useRef, type ReactNode } from 'react'
import { useI18n } from '../i18n/useI18n'
import './Toast.css'

interface ToastProps {
  tone: 'success' | 'error'
  title: string
  children?: ReactNode
  autoHideMs?: number
  onClose: () => void
}

export function Toast({ tone, title, children, autoHideMs, onClose }: ToastProps) {
  const { t } = useI18n()
  const toast = useRef<HTMLDivElement>(null)

  useEffect(() => {
    toast.current?.showPopover()
  }, [])

  useEffect(() => {
    if (!autoHideMs) return
    const timer = setTimeout(onClose, autoHideMs)
    return () => clearTimeout(timer)
  }, [autoHideMs, onClose])

  return (
    <div ref={toast} popover="manual" role={tone === 'error' ? 'alert' : 'status'} className={`toast toast-${tone}`}>
      <span className="toast-icon" aria-hidden="true">
        {tone === 'success' ? '✓' : '!'}
      </span>
      <div className="toast-body">
        <strong>{title}</strong>
        {children}
      </div>
      <button className="icon-button toast-close" aria-label={t.app.dialog.close} onClick={onClose}>
        ✕
      </button>
    </div>
  )
}
