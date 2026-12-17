import { DS_CORES, type DsCore } from './emulator/ds'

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
