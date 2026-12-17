import { useRef } from 'react'
import './ZoomableCapture.css'

export function ZoomableCapture({ src, alt }: { src: string; alt: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button className="capture-thumbnail" title="Ampliar" onClick={() => dialog.current?.showModal()}>
        <img src={src} alt={alt} />
      </button>
      <dialog ref={dialog} className="capture-zoom" onClick={() => dialog.current?.close()}>
        <img src={src} alt={alt} />
      </dialog>
    </>
  )
}
