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
  simulateInput(player: number, index: number, value: number): void
  toggleFastForward(active: number): void
  toggleSlowMotion(active: number): void
  screenshot(): Promise<Uint8Array>
  getFrameNum(): number
  setVariable(option: string, value: string): void
  getState(): Uint8Array
  loadState(state: Uint8Array): void
  saveSaveFiles(): void
}

interface EmulatorJsBinding {
  value?: number | string
  value2?: number | string
}

type EmulatorJsControls = Record<number, Record<number, EmulatorJsBinding | undefined>>

export interface EmulatorSound {
  volume: number
  muted: boolean
}

export type DsButton = 'a' | 'b' | 'x' | 'y' | 'l' | 'r' | 'start' | 'select' | 'up' | 'down' | 'left' | 'right' | 'mic'

export const DS_BUTTONS: { button: DsButton; id: number }[] = [
  { button: 'a', id: 8 },
  { button: 'b', id: 0 },
  { button: 'x', id: 9 },
  { button: 'y', id: 1 },
  { button: 'l', id: 10 },
  { button: 'r', id: 11 },
  { button: 'start', id: 3 },
  { button: 'select', id: 2 },
  { button: 'up', id: 4 },
  { button: 'down', id: 5 },
  { button: 'left', id: 6 },
  { button: 'right', id: 7 },
  { button: 'mic', id: 14 },
]

export const FAST_FORWARD_HOTKEY = 27
const SPEED_HOTKEYS = [FAST_FORWARD_HOTKEY, 28, 29]
const FAST_FORWARD_RATIO = '2.0'
const NO_SHADER = 'disabled'

export type FastForwardMode = 'hold' | 'toggle'

let fastForwardMode: FastForwardMode = 'hold'

export function setFastForwardMode(mode: FastForwardMode) {
  fastForwardMode = mode
}

const SHADER_NAMES: Record<string, string> = {
  '2xScaleHQ.glslp': '2xScaleHQ',
  '4xScaleHQ.glslp': '4xScaleHQ',
  'crt-aperture.glslp': 'CRT Aperture',
  'crt-beam': 'CRT Beam',
  'crt-caligari': 'CRT Caligari',
  'crt-easymode.glslp': 'CRT Easymode',
  'crt-geom.glslp': 'CRT Geom',
  'crt-lottes': 'CRT Lottes',
  'crt-mattias.glslp': 'CRT Mattias',
  'crt-yeetron': 'CRT Yeetron',
  'crt-zfast': 'CRT zfast',
  sabr: 'SABR',
  bicubic: 'Bicubic',
  'mix-frames': 'Mix frames',
}

const KEYBOARD_PLAYER = 0
const UNBOUND_KEY = 0
const ARROW_KEY_NAMES: Record<string, string> = {
  'up arrow': '↑',
  'down arrow': '↓',
  'left arrow': '←',
  'right arrow': '→',
}

export interface DsEmulator {
  gameManager: EmulatorJsGameManager
  paused: boolean
  enableMouseLock: boolean
  volume: number
  muted: boolean
  isFastForward: boolean
  isSlowMotion: boolean
  settingsMenuOpen: boolean
  settingsMenu: HTMLElement
  controlMenu: HTMLElement
  elements: { parent: HTMLElement }
  controls: EmulatorJsControls
  defaultControllers: EmulatorJsControls
  keyMap: Record<number, string>
  pause(): void
  play(): void
  setVolume(volume: number): void
  closeSettingsMenu(): void
  handleSettingsResize(): void
  getElementSize(element: Element): { width: number; height: number }
  getSettingValue(option: string): string | null
  changeSettingOption(option: string, value: string): void
  config: { shaders?: Record<string, unknown> }
  keyLookup(key: number | string | undefined): number | string
  checkGamepadInputs(): void
  saveSettings(): void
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
    EJS_ready?: () => void
    EJS_emulator?: DsEmulator
    EJS_GameManager?: { prototype: { getRetroArchCfg(): string } }
  }
}

const RETROARCH_OVERRIDES = 'notification_show_fast_forward = "false"\n'

let fastForwardActive = false
const fastForwardListeners = new Set<() => void>()

function reportFastForward(active: boolean) {
  if (active === fastForwardActive) return
  fastForwardActive = active
  for (const listener of fastForwardListeners) listener()
}

export function isFastForwardActive(): boolean {
  return fastForwardActive
}

export function onFastForwardChange(listener: () => void): () => void {
  fastForwardListeners.add(listener)
  return () => fastForwardListeners.delete(listener)
}

const EMULATORJS_PATH = '/emulatorjs/'
const SCREENSHOT_TIMEOUT_MS = 3000
const SAVE_INTERVAL_SECONDS = '30'
const DEFAULT_VOLUME = 0.5
const EMULATORJS_SETTINGS_KEY = 'ejs-settings'
const SETTINGS_MENU_PADDING = 20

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

export function startDsEmulator(
  playerSelector: string,
  rom: File,
  core: DsCore,
  sound: EmulatorSound,
): Promise<DsEmulator> {
  runningSession ??= launchEmulatorJs(playerSelector, rom, core, sound)
  return runningSession
}

function launchEmulatorJs(playerSelector: string, rom: File, core: DsCore, sound: EmulatorSound): Promise<DsEmulator> {
  return new Promise((resolve, reject) => {
    startWithSound(sound)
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
    window.EJS_ready = hideRetroArchFastForwardNotice
    window.EJS_onGameStart = () => {
      const emulator = window.EJS_emulator!
      useAbsoluteTouchWithFreeCursor(emulator, core)
      detachSettingsMenu(emulator)
      routeFastForwardKey(emulator)
      limitSpeedControls(emulator)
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

function hideRetroArchFastForwardNotice() {
  const prototype = window.EJS_GameManager?.prototype
  if (!prototype) return
  const retroArchConfig = prototype.getRetroArchCfg
  prototype.getRetroArchCfg = function () {
    return retroArchConfig.call(this) + RETROARCH_OVERRIDES
  }
}

function startWithSound(sound: EmulatorSound) {
  try {
    localStorage.setItem(EMULATORJS_SETTINGS_KEY, JSON.stringify(sound))
  } catch {
    return
  }
}

function limitSpeedControls(emulator: DsEmulator) {
  emulator.changeSettingOption('ff-ratio', FAST_FORWARD_RATIO)
  emulator.changeSettingOption('rewindEnabled', 'disabled')
  unbindKeys(emulator, SPEED_HOTKEYS.filter((id) => id !== FAST_FORWARD_HOTKEY))
}

function unbindKeys(emulator: DsEmulator, ids: number[]) {
  const bindings = emulator.controls[KEYBOARD_PLAYER] ?? {}
  for (const id of ids) {
    const binding = bindings[id]
    if (binding) binding.value = UNBOUND_KEY
  }
  applyBindings(emulator)
}

function routeFastForwardKey(emulator: DsEmulator) {
  const gameManager = emulator.gameManager
  const simulateInput = gameManager.simulateInput.bind(gameManager)
  gameManager.simulateInput = (player, index, value) => {
    if (index !== FAST_FORWARD_HOTKEY) {
      simulateInput(player, index, value)
      return
    }
    if (fastForwardMode === 'hold') {
      simulateInput(player, index, value)
      reportFastForward(emulator.isFastForward ? !value : Boolean(value))
      return
    }
    if (value) setFastForward(emulator, !emulator.isFastForward)
  }
}

function detachSettingsMenu(emulator: DsEmulator) {
  const close = document.createElement('button')
  close.type = 'button'
  close.className = 'jappi-settings-close'
  close.textContent = '✕'
  close.addEventListener('click', () => emulator.closeSettingsMenu())
  emulator.settingsMenu.classList.add('jappi-settings-menu')
  emulator.settingsMenu.prepend(close)
  emulator.elements.parent.appendChild(emulator.settingsMenu)
}

export function setSettingsCloseLabel(emulator: DsEmulator, label: string) {
  emulator.settingsMenu.querySelector('.jappi-settings-close')?.setAttribute('aria-label', label)
}

export function openEmulatorSettings(emulator: DsEmulator) {
  if (emulator.settingsMenuOpen) return
  emulator.settingsMenuOpen = true
  emulator.handleSettingsResize()
  emulator.settingsMenu.style.display = ''
  sizeSettingsMenu(emulator)
}

function sizeSettingsMenu(emulator: DsEmulator) {
  const transition = emulator.settingsMenu.querySelector<HTMLElement>('.ejs_settings_transition')
  const shownMenu = transition?.querySelector(':scope > :not([hidden])')
  if (!transition || !shownMenu || transition.offsetWidth > SETTINGS_MENU_PADDING) return
  const size = emulator.getElementSize(shownMenu)
  transition.style.width = `${size.width + SETTINGS_MENU_PADDING}px`
  transition.style.height = `${size.height}px`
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

export function boundKey(emulator: DsEmulator, buttonId: number): number {
  return Number(emulator.controls[KEYBOARD_PLAYER]?.[buttonId]?.value ?? UNBOUND_KEY)
}

export function keyName(emulator: DsEmulator, keyCode: number): string {
  const name = emulator.keyMap[keyCode] ?? ''
  if (name in ARROW_KEY_NAMES) return ARROW_KEY_NAMES[name]
  return name.length === 1 ? name.toUpperCase() : name.replace(/\b\w/g, (letter) => letter.toUpperCase())
}

export function isKnownKey(emulator: DsEmulator, keyCode: number): boolean {
  return keyCode !== UNBOUND_KEY && keyCode in emulator.keyMap
}

export function bindKey(emulator: DsEmulator, buttonId: number, keyCode: number) {
  const bindings = (emulator.controls[KEYBOARD_PLAYER] ??= {})
  for (const binding of Object.values(bindings)) {
    if (binding && Number(binding.value) === keyCode) binding.value = UNBOUND_KEY
  }
  bindings[buttonId] = { ...bindings[buttonId], value: keyCode }
  applyBindings(emulator)
}

function jappiBindings(emulator: DsEmulator) {
  const bindings = emulator.controls[KEYBOARD_PLAYER] ?? {}
  return [...DS_BUTTONS.map((button) => button.id), FAST_FORWARD_HOTKEY].map((id) => bindings[id])
}

export function isKeyBound(emulator: DsEmulator, keyCode: number): boolean {
  return jappiBindings(emulator).some((binding) => binding && Number(binding.value) === keyCode)
}

export function releaseKey(emulator: DsEmulator, keyCode: number) {
  for (const binding of jappiBindings(emulator)) {
    if (binding && Number(binding.value) === keyCode) binding.value = UNBOUND_KEY
  }
  applyBindings(emulator)
}

export function resetKeyBindings(emulator: DsEmulator) {
  const bindings = (emulator.controls[KEYBOARD_PLAYER] ??= {})
  const defaults = emulator.defaultControllers[KEYBOARD_PLAYER] ?? {}
  for (const id of [...DS_BUTTONS.map((button) => button.id), FAST_FORWARD_HOTKEY]) {
    const defaultKey = Number(emulator.keyLookup(defaults[id]?.value))
    bindings[id] = { ...bindings[id], value: defaultKey > 0 ? defaultKey : UNBOUND_KEY }
  }
  applyBindings(emulator)
}

function applyBindings(emulator: DsEmulator) {
  emulator.checkGamepadInputs()
  emulator.saveSettings()
}

export function setFastForward(emulator: DsEmulator, active: boolean) {
  emulator.isFastForward = active
  emulator.gameManager.toggleFastForward(active ? 1 : 0)
  reportFastForward(active)
}

export function disableSpeedControls(emulator: DsEmulator) {
  setFastForward(emulator, false)
  emulator.isSlowMotion = false
  emulator.gameManager.toggleSlowMotion(0)
  unbindKeys(emulator, SPEED_HOTKEYS)
}

export function currentShader(emulator: DsEmulator): string {
  return emulator.getSettingValue('shader') ?? NO_SHADER
}

export function setShader(emulator: DsEmulator, shader: string) {
  emulator.changeSettingOption('shader', shader)
}

export function isNoShader(shader: string): boolean {
  return shader === NO_SHADER
}

export function availableShaders(emulator: DsEmulator): string[] {
  return [NO_SHADER, ...Object.keys(emulator.config.shaders ?? {})]
}

export function shaderName(shader: string): string {
  return SHADER_NAMES[shader] ?? shader
}

export function closeEmulatorSettings(emulator: DsEmulator) {
  emulator.closeSettingsMenu()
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
