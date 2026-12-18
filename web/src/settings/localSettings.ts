import { DS_CORES, type DsCore, type EmulatorSound, type FastForwardMode } from '../emulator/ds'

const CORE_KEY = 'jappi.core'
const PRACTICE_MODE_KEY = 'jappi.practiceMode'
const VOLUME_KEY = 'jappi.volume'
const MUTED_KEY = 'jappi.muted'
const SPEED_CONTROLS_KEY = 'jappi.speedControls'
const FAST_FORWARD_MODE_KEY = 'jappi.fastForwardMode'
const DEFAULT_VOLUME = 0.5
const DEFAULT_CORE: DsCore = 'melonds'

function readSetting(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function writeSetting(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    return
  }
}

export function loadPreferredCore(): DsCore {
  const stored = readSetting(CORE_KEY)
  return DS_CORES.find((core) => core === stored) ?? DEFAULT_CORE
}

export function storePreferredCore(core: DsCore) {
  writeSetting(CORE_KEY, core)
}

export function loadPracticeMode(): boolean {
  return readSetting(PRACTICE_MODE_KEY) !== 'false'
}

export function storePracticeMode(enabled: boolean) {
  writeSetting(PRACTICE_MODE_KEY, String(enabled))
}

const SMART_FURIGANA_KEY = 'jappi.smartFurigana'

export function loadSmartFurigana(): boolean {
  return readSetting(SMART_FURIGANA_KEY) === 'true'
}

export function storeSmartFurigana(enabled: boolean) {
  writeSetting(SMART_FURIGANA_KEY, String(enabled))
}

export function loadEmulatorSound(): EmulatorSound {
  const volume = Number(readSetting(VOLUME_KEY))
  return {
    volume: volume > 0 && volume <= 1 ? volume : DEFAULT_VOLUME,
    muted: readSetting(MUTED_KEY) === 'true',
  }
}

export function storeEmulatorVolume(volume: number) {
  writeSetting(VOLUME_KEY, String(volume))
}

export function storeEmulatorMuted(muted: boolean) {
  writeSetting(MUTED_KEY, String(muted))
}

export function loadSpeedControls(): boolean {
  return readSetting(SPEED_CONTROLS_KEY) === 'true'
}

export function storeSpeedControls(enabled: boolean) {
  writeSetting(SPEED_CONTROLS_KEY, String(enabled))
}

const SHOW_FPS_KEY = 'jappi.showFps'
const HIDE_FPS_IN_FULLSCREEN_KEY = 'jappi.hideFpsInFullscreen'

export interface FpsDisplay {
  show: boolean
  hideInFullscreen: boolean
}

export function loadFpsDisplay(): FpsDisplay {
  return {
    show: readSetting(SHOW_FPS_KEY) !== 'false',
    hideInFullscreen: readSetting(HIDE_FPS_IN_FULLSCREEN_KEY) === 'true',
  }
}

export function storeFpsDisplay({ show, hideInFullscreen }: FpsDisplay) {
  writeSetting(SHOW_FPS_KEY, String(show))
  writeSetting(HIDE_FPS_IN_FULLSCREEN_KEY, String(hideInFullscreen))
}

export function loadFastForwardMode(): FastForwardMode {
  return readSetting(FAST_FORWARD_MODE_KEY) === 'toggle' ? 'toggle' : 'hold'
}

export function storeFastForwardMode(mode: FastForwardMode) {
  writeSetting(FAST_FORWARD_MODE_KEY, mode)
}

const TUTORIAL_SEEN_KEY = 'jappi.tutorialSeen'

export function loadTutorialSeen(): boolean {
  return readSetting(TUTORIAL_SEEN_KEY) === 'true'
}

export function storeTutorialSeen() {
  writeSetting(TUTORIAL_SEEN_KEY, 'true')
}

const SPENDING_BACKFILLED_KEY = 'jappi.spendingBackfilled'

export function loadSpendingBackfilled(): boolean {
  return readSetting(SPENDING_BACKFILLED_KEY) === 'true'
}

export function storeSpendingBackfilled() {
  writeSetting(SPENDING_BACKFILLED_KEY, 'true')
}

const WANIKANI_TOKEN_KEY = 'jappi.wanikaniToken'
const WANIKANI_SYNCED_AT_KEY = 'jappi.wanikaniSyncedAt'

export function loadWanikaniToken(): string {
  return readSetting(WANIKANI_TOKEN_KEY) ?? ''
}

export function storeWanikaniToken(token: string) {
  writeSetting(WANIKANI_TOKEN_KEY, token)
}

export function loadWanikaniSyncedAt(): number | null {
  const stored = Number(readSetting(WANIKANI_SYNCED_AT_KEY))
  return stored > 0 ? stored : null
}

export function storeWanikaniSyncedAt(syncedAt: number) {
  writeSetting(WANIKANI_SYNCED_AT_KEY, String(syncedAt))
}

export function forgetWanikaniSyncedAt() {
  try {
    localStorage.removeItem(WANIKANI_SYNCED_AT_KEY)
  } catch {
    return
  }
}

const LAST_ROM_KEY = 'jappi.lastRom'
const PLAYED_AT_KEY = 'jappi.romPlayedAt'
const NICKNAMES_KEY = 'jappi.romNicknames'
const PLAYTIME_KEY = 'jappi.romPlaytime'
const LIBRARY_UPDATED_AT_KEY = 'jappi.libraryUpdatedAt'

export function loadLastRom(): string | null {
  return readSetting(LAST_ROM_KEY)
}

export function loadRomPlayedAt(): Record<string, number> {
  try {
    return JSON.parse(readSetting(PLAYED_AT_KEY) ?? '{}')
  } catch {
    return {}
  }
}

export function storeRomPlayedAt(playedAt: Record<string, number>) {
  writeSetting(PLAYED_AT_KEY, JSON.stringify(playedAt))
}

export function recordRomPlayed(name: string) {
  writeSetting(LAST_ROM_KEY, name)
  writeSetting(PLAYED_AT_KEY, JSON.stringify({ ...loadRomPlayedAt(), [name]: Date.now() }))
}

export function loadRomNicknames(): Record<string, string> {
  try {
    return JSON.parse(readSetting(NICKNAMES_KEY) ?? '{}')
  } catch {
    return {}
  }
}

export function loadLibraryUpdatedAt(): number | null {
  const stored = Number(readSetting(LIBRARY_UPDATED_AT_KEY))
  return Number.isFinite(stored) && stored > 0 ? stored : null
}

export function storeLibraryUpdatedAt(updatedAt: number) {
  writeSetting(LIBRARY_UPDATED_AT_KEY, String(updatedAt))
}

export function storeRomNicknames(nicknames: Record<string, string>) {
  writeSetting(NICKNAMES_KEY, JSON.stringify(nicknames))
}

export function loadRomPlaytime(): Record<string, number> {
  try {
    return JSON.parse(readSetting(PLAYTIME_KEY) ?? '{}')
  } catch {
    return {}
  }
}

export function storeRomPlaytime(playtime: Record<string, number>) {
  writeSetting(PLAYTIME_KEY, JSON.stringify(playtime))
}

export function storeRomNickname(name: string, nickname: string | null) {
  const { [name]: _previous, ...others } = loadRomNicknames()
  writeSetting(NICKNAMES_KEY, JSON.stringify(nickname ? { ...others, [name]: nickname } : others))
}

function hotkeySetting(hotkey: string) {
  return `jappi.${hotkey}Key`
}

export function loadHotkey(hotkey: string): number | null {
  const stored = readSetting(hotkeySetting(hotkey))
  if (stored === null) return null
  const keyCode = Number(stored)
  return Number.isInteger(keyCode) && keyCode >= 0 ? keyCode : null
}

export function storeHotkey(hotkey: string, keyCode: number) {
  writeSetting(hotkeySetting(hotkey), String(keyCode))
}

export function forgetHotkey(hotkey: string) {
  try {
    localStorage.removeItem(hotkeySetting(hotkey))
  } catch {
    return
  }
}
