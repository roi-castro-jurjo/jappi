import { boundKey, keyName } from '../emulator/ds'
import { useI18n } from '../i18n/useI18n'
import { FULLSCREEN_TARGET, fullscreenKey } from './fullscreenKey'
import type { KeyCapture, KeyTarget } from './useKeyCapture'
import './ControlsDialog.css'

interface KeyChipProps {
  capture: KeyCapture
  target: KeyTarget
}

export function KeyChip({ capture, target }: KeyChipProps) {
  const { t } = useI18n()
  const keyboard = t.app.controls.keyboard
  const key = target === FULLSCREEN_TARGET ? fullscreenKey(capture.emulator) : boundKey(capture.emulator, target)
  const active = capture.listening === target

  return (
    <button
      className={active ? 'key-chip listening' : 'key-chip'}
      aria-pressed={active}
      onClick={() => capture.toggle(target)}
    >
      {active ? keyboard.pressKey : key ? keyName(capture.emulator, key) : keyboard.unbound}
    </button>
  )
}
