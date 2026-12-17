import { DS_CORES, type DsCore } from '../emulator/ds'

const CORE_KEY = 'jappi.core'
const PRACTICE_MODE_KEY = 'jappi.practiceMode'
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

const LAST_ROM_KEY = 'jappi.lastRom'
const PLAYED_AT_KEY = 'jappi.romPlayedAt'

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

export function recordRomPlayed(name: string) {
  writeSetting(LAST_ROM_KEY, name)
  writeSetting(PLAYED_AT_KEY, JSON.stringify({ ...loadRomPlayedAt(), [name]: Date.now() }))
}

export type Theme = 'light' | 'dark'

const THEME_KEY = 'jappi.theme'

export function loadTheme(): Theme {
  const stored = readSetting(THEME_KEY)
  if (stored === 'light' || stored === 'dark') return stored
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function storeTheme(theme: Theme) {
  writeSetting(THEME_KEY, theme)
}
