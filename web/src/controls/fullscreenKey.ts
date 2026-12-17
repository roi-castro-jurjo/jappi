import { isKeyBound, type DsEmulator } from '../emulator/ds'
import { loadFullscreenKey } from '../settings/localSettings'

export const FULLSCREEN_TARGET = 'fullscreen'
const DEFAULT_FULLSCREEN_KEY = 70

export function fullscreenKey(emulator: DsEmulator): number {
  const stored = loadFullscreenKey()
  if (stored !== null) return stored
  return isKeyBound(emulator, DEFAULT_FULLSCREEN_KEY) ? 0 : DEFAULT_FULLSCREEN_KEY
}
