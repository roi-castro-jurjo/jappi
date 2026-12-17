import { DS_CORES, type DsCore } from './emulator/ds'

const CORE_KEY = 'jappi.core'
const DEFAULT_CORE: DsCore = 'melonds'

export function loadPreferredCore(): DsCore {
  try {
    const stored = localStorage.getItem(CORE_KEY)
    return DS_CORES.find((core) => core === stored) ?? DEFAULT_CORE
  } catch {
    return DEFAULT_CORE
  }
}

export function storePreferredCore(core: DsCore) {
  try {
    localStorage.setItem(CORE_KEY, core)
  } catch {
    return
  }
}
