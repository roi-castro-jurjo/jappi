import type { Language } from '../i18n/languages'
import { AppError } from '../i18n/errors'
import { getLanguage } from '../i18n/store'
import { keepBrowserShortcutsAwayFromEmulator } from './keyboard'

const EMULATOR_LANGUAGES: Record<Language, string> = {
  es: 'es-ES',
  en: 'en-US',
  gl: 'es-ES',
  eu: 'es-ES',
  ca: 'es-ES',
}

export type DsCore = 'melonds' | 'desmume'

export const DS_CORES: DsCore[] = ['melonds', 'desmume']

export const DS_SCREEN_WIDTH = 256
export const DS_SCREEN_HEIGHT = 192

interface EmulatorJsGameManager {
  screenshot(): Promise<Uint8Array>
  getFrameNum(): number
  setVariable(option: string, value: string): void
  getState(): Uint8Array
  loadState(state: Uint8Array): void
  saveSaveFiles(): void
}

export interface DsEmulator {
  gameManager: EmulatorJsGameManager
  paused: boolean
  enableMouseLock: boolean
  volume: number
  muted: boolean
  settingsMenuOpen: boolean
  settingsMenu: HTMLElement
  controlMenu: HTMLElement
  elements: { parent: HTMLElement }
  pause(): void
  play(): void
  setVolume(volume: number): void
  closeSettingsMenu(): void
  handleSettingsResize(): void
  toggleFullscreen(fullscreen: boolean): void
}

declare global {
  interface Window {
    EJS_player?: string
    EJS_core?: DsCore
    EJS_gameUrl?: File
    EJS_gameName?: string
    EJS_pathtodata?: string
    EJS_threads?: boolean
    EJS_startOnLoaded?: boolean
    EJS_language?: string
    EJS_DEBUG_XX?: boolean
    EJS_defaultOptions?: Record<string, string>
    EJS_Buttons?: Record<string, boolean>
    EJS_onGameStart?: () => void
    EJS_emulator?: DsEmulator
  }
}

const EMULATORJS_PATH = '/emulatorjs/'
const SCREENSHOT_TIMEOUT_MS = 3000
const SAVE_INTERVAL_SECONDS = '30'
const DEFAULT_VOLUME = 0.5
const EMULATORJS_SETTINGS_KEY = 'ejs-settings'

const ABSOLUTE_TOUCH_OPTION: Record<DsCore, [option: string, value: string]> = {
  melonds: ['melonds_touch_mode', 'Touch'],
  desmume: ['desmume_pointer_type', 'touch'],
}

const BUTTONS_REPLACED_BY_JAPPI = [
  'playPause',
  'restart',
  'saveState',
  'loadState',
  'screenRecord',
  'cheat',
  'saveSavFiles',
  'loadSavFiles',
  'quickSave',
  'quickLoad',
  'screenshot',
  'cacheManager',
  'exitEmulation',
  'netplay',
  'diskButton',
]

let runningSession: Promise<DsEmulator> | null = null

export function startDsEmulator(playerSelector: string, rom: File, core: DsCore, volume: number): Promise<DsEmulator> {
  runningSession ??= launchEmulatorJs(playerSelector, rom, core, volume)
  return runningSession
}

function launchEmulatorJs(playerSelector: string, rom: File, core: DsCore, volume: number): Promise<DsEmulator> {
  return new Promise((resolve, reject) => {
    startUnmutedAt(volume)
    const [touchOption, touchValue] = ABSOLUTE_TOUCH_OPTION[core]
    window.EJS_player = playerSelector
    window.EJS_core = core
    window.EJS_gameUrl = rom
    window.EJS_gameName = rom.name
    window.EJS_pathtodata = EMULATORJS_PATH
    window.EJS_threads = crossOriginIsolated
    window.EJS_startOnLoaded = true
    window.EJS_language = EMULATOR_LANGUAGES[getLanguage()]
    window.EJS_DEBUG_XX = true
    window.EJS_Buttons = Object.fromEntries(BUTTONS_REPLACED_BY_JAPPI.map((button) => [button, false]))
    window.EJS_defaultOptions = {
      lockMouse: 'disabled',
      'save-save-interval': SAVE_INTERVAL_SECONDS,
      [touchOption]: touchValue,
    }
    window.EJS_onGameStart = () => {
      const emulator = window.EJS_emulator!
      useAbsoluteTouchWithFreeCursor(emulator, core)
      detachSettingsMenu(emulator)
      flushSavesWhenPageHides(emulator)
      resolve(emulator)
    }

    keepBrowserShortcutsAwayFromEmulator()
    const loader = document.createElement('script')
    loader.src = `${EMULATORJS_PATH}loader.js`
    loader.onerror = () => reject(new AppError('emulator-missing'))
    document.body.appendChild(loader)
  })
}

function startUnmutedAt(volume: number) {
  try {
    localStorage.setItem(EMULATORJS_SETTINGS_KEY, JSON.stringify({ volume, muted: false }))
  } catch {
    return
  }
}

function detachSettingsMenu(emulator: DsEmulator) {
  emulator.settingsMenu.classList.add('jappi-settings-menu')
  emulator.elements.parent.appendChild(emulator.settingsMenu)
}

export function toggleEmulatorSettings(emulator: DsEmulator) {
  if (emulator.settingsMenuOpen) {
    emulator.closeSettingsMenu()
    return
  }
  emulator.settingsMenuOpen = true
  emulator.handleSettingsResize()
  emulator.settingsMenu.style.display = ''
}

export function openGamepadSettings(emulator: DsEmulator) {
  emulator.closeSettingsMenu()
  emulator.controlMenu.style.display = ''
}

export function setEmulatorVolume(emulator: DsEmulator, volume: number) {
  emulator.volume = volume
  emulator.setVolume(volume)
}

export function setEmulatorMuted(emulator: DsEmulator, muted: boolean) {
  if (muted) {
    emulator.setVolume(0)
    return
  }
  if (emulator.volume === 0) emulator.volume = DEFAULT_VOLUME
  emulator.setVolume(emulator.volume)
}

export function enterEmulatorFullscreen(emulator: DsEmulator) {
  emulator.closeSettingsMenu()
  emulator.toggleFullscreen(true)
}

function useAbsoluteTouchWithFreeCursor(emulator: DsEmulator, core: DsCore) {
  const [touchOption, touchValue] = ABSOLUTE_TOUCH_OPTION[core]
  emulator.enableMouseLock = false
  emulator.gameManager.setVariable(touchOption, touchValue)
}

function flushSavesWhenPageHides(emulator: DsEmulator) {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') emulator.gameManager.saveSaveFiles()
  })
}

function rejectAfter(ms: number, error: Error): Promise<never> {
  return new Promise((_, reject) => setTimeout(() => reject(error), ms))
}

export async function captureFrameAsPng(emulator: DsEmulator): Promise<Blob> {
  if (emulator.paused) throw new AppError('capture-while-paused')
  const bytes = await Promise.race([
    emulator.gameManager.screenshot(),
    rejectAfter(SCREENSHOT_TIMEOUT_MS, new AppError('capture-timeout')),
  ])
  return new Blob([new Uint8Array(bytes)], { type: 'image/png' })
}

export function measureFramesPerSecond(emulator: DsEmulator, onMeasure: (fps: number) => void): () => void {
  let lastFrame = emulator.gameManager.getFrameNum()
  const interval = setInterval(() => {
    const frame = emulator.gameManager.getFrameNum()
    onMeasure(frame - lastFrame)
    lastFrame = frame
  }, 1000)
  return () => clearInterval(interval)
}
