import { boundKey, keyName } from '../emulator/ds'
import { useI18n } from '../i18n/useI18n'
import type { KeyCapture } from './useKeyCapture'
import './ControlsDialog.css'

interface KeyChipProps {
  capture: KeyCapture
  buttonId: number
}

export function KeyChip({ capture, buttonId }: KeyChipProps) {
  const { t } = useI18n()
  const keyboard = t.app.controls.keyboard
  const key = boundKey(capture.emulator, buttonId)
  const active = capture.listening === buttonId

  return (
    <button
      className={active ? 'key-chip listening' : 'key-chip'}
      aria-pressed={active}
      onClick={() => capture.toggle(buttonId)}
    >
      {active ? keyboard.pressKey : key ? keyName(capture.emulator, key) : keyboard.unbound}
    </button>
  )
}
