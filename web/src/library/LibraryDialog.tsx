import { useEffect, useRef } from 'react'
import { RomLibrary, type RomLibraryProps } from './RomLibrary'

export function LibraryDialog({ onClose, ...library }: RomLibraryProps & { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    dialog.current?.showModal()
  }, [])

  return (
    <dialog ref={dialog} className="app-dialog library-dialog" onClose={onClose}>
      <button className="icon-button dialog-close" aria-label="Cerrar" onClick={() => dialog.current?.close()}>
        ✕
      </button>
      <RomLibrary {...library} />
    </dialog>
  )
}
