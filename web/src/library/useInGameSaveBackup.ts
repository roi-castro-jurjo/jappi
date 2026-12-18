import { useEffect } from 'react'
import type { DsCore } from '../emulator/ds'
import { pushInGameSave } from '../storage/saveSync'

const BACKUP_EVERY_MS = 60_000
const AFTER_FLUSH_MS = 2_000

export function useInGameSaveBackup(rom: string | null, core: DsCore) {
  useEffect(() => {
    if (!rom) return
    const backUp = () => void pushInGameSave(rom, core).catch(() => undefined)

    function backUpWhenHidden() {
      if (document.visibilityState === 'hidden') setTimeout(backUp, AFTER_FLUSH_MS)
    }

    const timer = setInterval(backUp, BACKUP_EVERY_MS)
    document.addEventListener('visibilitychange', backUpWhenHidden)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', backUpWhenHidden)
    }
  }, [rom, core])
}
