import mGBA, { type mGBAEmulator } from '@thenick775/mgba-wasm'

export type Emulator = mGBAEmulator

/** Native GBA resolution. */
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

let instance: Promise<Emulator> | null = null

/**
 * Creates the emulator once per page. The core owns the canvas and global
 * keyboard listeners, so it must never be initialised twice (React StrictMode
 * mounts effects twice in dev).
 */
export function getEmulator(canvas: HTMLCanvasElement): Promise<Emulator> {
  instance ??= (async () => {
    const emu = await mGBA({ canvas })
    await emu.FSInit()
    for (const [key, input] of Object.entries(KEY_BINDINGS)) emu.bindKey(key, input)
    emu.setCoreSettings({ autoSaveStateEnable: true, restoreAutoSaveStateOnLoad: true })
    // Persist in-game saves to IndexedDB as soon as the game writes them.
    emu.addCoreCallbacks({ saveDataUpdatedCallback: () => void emu.FSSync() })
    return emu
  })()
  return instance
}

export function uploadRom(emu: Emulator, file: File): Promise<string> {
  return new Promise((resolve) =>
    emu.uploadRom(file, () => resolve(`${emu.filePaths().gamePath}/${file.name}`)),
  )
}

export function romPath(emu: Emulator, name: string): string {
  return `${emu.filePaths().gamePath}/${name}`
}

/** Captures the current frame as a PNG at native resolution (240x160). */
export function captureFrame(emu: Emulator): Blob | null {
  const name = 'jappi-capture.png'
  if (!emu.screenshot(name)) return null
  const path = `${emu.filePaths().screenshotsPath}/${name}`
  const bytes = emu.FS.readFile(path)
  emu.FS.unlink(path)
  return new Blob([new Uint8Array(bytes)], { type: 'image/png' })
}
