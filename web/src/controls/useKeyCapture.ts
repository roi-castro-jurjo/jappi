import { useEffect, useState } from 'react'
import { bindKey, isKnownKey, releaseKey, type DsEmulator } from '../emulator/ds'
import { ANALYZE_KEY } from '../emulator/keyboard'
import { useI18n } from '../i18n/useI18n'
import { storeFullscreenKey } from '../settings/localSettings'
import { FULLSCREEN_TARGET, fullscreenKey } from './fullscreenKey'

export type KeyTarget = number | typeof FULLSCREEN_TARGET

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
      if (target === FULLSCREEN_TARGET) {
        releaseKey(emulator, event.keyCode)
        storeFullscreenKey(event.keyCode)
      } else {
        if (event.keyCode === fullscreenKey(emulator)) storeFullscreenKey(0)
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
