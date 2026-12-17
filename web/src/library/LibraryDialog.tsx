import { ModalDialog } from '../ui/ModalDialog'
import { RomLibrary, type RomLibraryProps } from './RomLibrary'

export function LibraryDialog({ onClose, ...library }: RomLibraryProps & { onClose: () => void }) {
  return (
    <ModalDialog className="library-dialog" onClose={onClose}>
      <RomLibrary {...library} />
    </ModalDialog>
  )
}
