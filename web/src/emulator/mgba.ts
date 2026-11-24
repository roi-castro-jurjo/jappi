import mGBA, { type mGBAEmulator } from '@thenick775/mgba-wasm'

export type Emulator = mGBAEmulator

export const GBA_WIDTH = 240
export const GBA_HEIGHT = 160

const KEY_BINDINGS: Record<string, string> = {
  X: 'A',
  Z: 'B',
  Return: 'Start',
  Backspace: 'Select',
  A: 'L',
  S: 'R',
  Up: 'Up',
  Down: 'Down',
  Left: 'Left',
  Right: 'Right',
}

export const CONTROLS_HELP: [string, string][] = [
  ['Flechas', 'Cruceta'],
  ['X', 'A'],
  ['Z', 'B'],
  ['Enter', 'Start'],
  ['Retroceso', 'Select'],
  ['A / S', 'L / R'],
]

const CAPTURE_FILE_NAME = 'jappi-capture.png'

let emulatorSingleton: Promise<Emulator> | null = null

export function getEmulator(canvas: HTMLCanvasElement): Promise<Emulator> {
  if (!emulatorSingleton) {
    keepBrowserShortcutsAwayFromEmulator()
    emulatorSingleton = createEmulator(canvas)
  }
  return emulatorSingleton
}

function isBrowserShortcut(event: KeyboardEvent): boolean {
  const isFunctionKey = /^F\d{1,2}$/.test(event.key)
  if (event.type === 'keyup') return isFunctionKey
  const hasModifier = event.ctrlKey || event.altKey || event.metaKey
  const target = event.target
  const isTypingInForm =
    target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement
  return isFunctionKey || hasModifier || isTypingInForm
}

function keepBrowserShortcutsAwayFromEmulator() {
  const stopBeforeEmulator = (event: KeyboardEvent) => {
    if (isBrowserShortcut(event)) event.stopImmediatePropagation()
  }
  window.addEventListener('keydown', stopBeforeEmulator, { capture: true })
  window.addEventListener('keyup', stopBeforeEmulator, { capture: true })
}

async function createEmulator(canvas: HTMLCanvasElement): Promise<Emulator> {
  const emu = await mGBA({ canvas })
  await emu.FSInit()
  bindKeys(emu)
  emu.setCoreSettings({ autoSaveStateEnable: true, restoreAutoSaveStateOnLoad: true })
  persistSavesOnWrite(emu)
  return emu
}

function bindKeys(emu: Emulator) {
  for (const [key, input] of Object.entries(KEY_BINDINGS)) emu.bindKey(key, input)
}

function persistSavesOnWrite(emu: Emulator) {
  emu.addCoreCallbacks({ saveDataUpdatedCallback: () => void emu.FSSync() })
}

export function listRomNames(emu: Emulator): string[] {
  return emu.listRoms().filter((name) => name !== '.' && name !== '..')
}

export function romPath(emu: Emulator, name: string): string {
  return `${emu.filePaths().gamePath}/${name}`
}

export function uploadRom(emu: Emulator, file: File): Promise<void> {
  return new Promise((resolve) => emu.uploadRom(file, resolve))
}

export function captureFrameAsPng(emu: Emulator): Blob | null {
  if (!emu.screenshot(CAPTURE_FILE_NAME)) return null
  const path = `${emu.filePaths().screenshotsPath}/${CAPTURE_FILE_NAME}`
  const bytes = emu.FS.readFile(path)
  emu.FS.unlink(path)
  return new Blob([new Uint8Array(bytes)], { type: 'image/png' })
}
