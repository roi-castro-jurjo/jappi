import { useEffect, useState } from 'react'
import { bindKey, isKnownKey, type DsEmulator } from '../emulator/ds'
import { ANALYZE_KEY } from '../emulator/keyboard'
import { useI18n } from '../i18n/useI18n'
import { bindHotkey, isJappiHotkey, releaseHotkeys, type JappiHotkey } from './jappiHotkeys'

export type KeyTarget = number | JappiHotkey

export interface KeyCapture {
  emulator: DsEmulator
  listening: KeyTarget | null
  warning: string | null
  toggle: (target: KeyTarget) => void
  refresh: () => void
}

export function useKeyCapture(emulator: DsEmulator): KeyCapture {
  const { t } = useI18n()
  const keyboard = t.app.controls.keyboard
  const [listening, setListening] = useState<KeyTarget | null>(null)
  const [warning, setWarning] = useState<string | null>(null)
  const [, setRevision] = useState(0)

  useEffect(() => {
    if (listening === null) return
    const target = listening

    function captureKey(event: KeyboardEvent) {
      event.preventDefault()
      event.stopImmediatePropagation()
      if (event.repeat) return
      if (event.key === 'Escape') {
        setListening(null)
        setWarning(null)
        return
      }
      if (event.key.toLowerCase() === ANALYZE_KEY) {
        setWarning(keyboard.reserved(ANALYZE_KEY.toUpperCase()))
        return
      }
      if (!isKnownKey(emulator, event.keyCode)) {
        setWarning(keyboard.unsupported)
        return
      }
      if (isJappiHotkey(target)) {
        bindHotkey(emulator, target, event.keyCode)
      } else {
        releaseHotkeys(emulator, event.keyCode)
        bindKey(emulator, target, event.keyCode)
      }
      setListening(null)
      setWarning(null)
    }

    window.addEventListener('keydown', captureKey, { capture: true })
    return () => window.removeEventListener('keydown', captureKey, { capture: true })
  }, [emulator, listening, keyboard])

  return {
    emulator,
    listening,
    warning,
    toggle: (target) => {
      setWarning(null)
      setListening(listening === target ? null : target)
    },
    refresh: () => {
      setListening(null)
      setWarning(null)
      setRevision((revision) => revision + 1)
    },
  }
}
