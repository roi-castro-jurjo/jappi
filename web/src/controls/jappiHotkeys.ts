import { isKeyBound, keyName, releaseKey, type DsEmulator } from '../emulator/ds'
import { forgetHotkey, loadHotkey, storeHotkey } from '../settings/localSettings'

export type JappiHotkey = 'fullscreen' | 'pause' | 'saveStates'

export const JAPPI_HOTKEYS: JappiHotkey[] = ['fullscreen', 'pause', 'saveStates']

const DEFAULT_KEYS: Record<JappiHotkey, number> = {
  fullscreen: 70,
  pause: 80,
  saveStates: 71,
}

export function isJappiHotkey(target: unknown): target is JappiHotkey {
  return JAPPI_HOTKEYS.includes(target as JappiHotkey)
}

export function hotkeyCode(emulator: DsEmulator | null, hotkey: JappiHotkey): number {
  const stored = loadHotkey(hotkey)
  if (stored !== null) return stored
  const fallback = DEFAULT_KEYS[hotkey]
  const taken =
    (emulator !== null && isKeyBound(emulator, fallback)) ||
    JAPPI_HOTKEYS.some((other) => other !== hotkey && loadHotkey(other) === fallback)
  return taken ? 0 : fallback
}

export function hotkeyName(emulator: DsEmulator | null, hotkey: JappiHotkey): string | null {
  const keyCode = hotkeyCode(emulator, hotkey)
  if (keyCode === 0) return null
  return emulator ? keyName(emulator, keyCode) : String.fromCharCode(keyCode)
}

export function releaseHotkeys(emulator: DsEmulator, keyCode: number) {
  for (const hotkey of JAPPI_HOTKEYS) {
    if (hotkeyCode(emulator, hotkey) === keyCode) storeHotkey(hotkey, 0)
  }
}

export function bindHotkey(emulator: DsEmulator, hotkey: JappiHotkey, keyCode: number) {
  releaseKey(emulator, keyCode)
  releaseHotkeys(emulator, keyCode)
  storeHotkey(hotkey, keyCode)
}

export function resetHotkeys() {
  for (const hotkey of JAPPI_HOTKEYS) forgetHotkey(hotkey)
}
