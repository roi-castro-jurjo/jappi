import { isKeyBound, keyName, releaseKey, type DsEmulator } from '../emulator/ds'
import { forgetHotkey, loadHotkey, storeHotkey } from '../settings/localSettings'

export type JappiHotkey = 'fullscreen' | 'pause'

export const JAPPI_HOTKEYS: JappiHotkey[] = ['fullscreen', 'pause']

const DEFAULT_KEYS: Record<JappiHotkey, number> = {
  fullscreen: 70,
  pause: 80,
}

export function isJappiHotkey(target: unknown): target is JappiHotkey {
  return JAPPI_HOTKEYS.includes(target as JappiHotkey)
}

export function hotkeyCode(emulator: DsEmulator, hotkey: JappiHotkey): number {
  const stored = loadHotkey(hotkey)
  if (stored !== null) return stored
  const fallback = DEFAULT_KEYS[hotkey]
  const taken =
    isKeyBound(emulator, fallback) ||
    JAPPI_HOTKEYS.some((other) => other !== hotkey && loadHotkey(other) === fallback)
  return taken ? 0 : fallback
}

export function hotkeyName(emulator: DsEmulator, hotkey: JappiHotkey): string | null {
  const keyCode = hotkeyCode(emulator, hotkey)
  return keyCode > 0 ? keyName(emulator, keyCode) : null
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
