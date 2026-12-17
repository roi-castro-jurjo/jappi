import { useRef } from 'react'
import { useI18n } from '../i18n/useI18n'
import './ZoomableCapture.css'

export function ZoomableCapture({ src, alt }: { src: string; alt: string }) {
  const { t } = useI18n()
  const dialog = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button className="capture-thumbnail" title={t.history.zoom} onClick={() => dialog.current?.showModal()}>
        <img src={src} alt={alt} />
      </button>
      <dialog ref={dialog} className="capture-zoom" onClick={() => dialog.current?.close()}>
        <img src={src} alt={alt} />
      </dialog>
    </>
  )
}
