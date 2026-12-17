import { DEFAULT_FRAME, frameVariables, type FrameStyle } from './frames'
import { COLOR_ROLES, DEFAULT_PALETTE, paletteById, type Mode, type PaletteColors } from './palettes'

export const CUSTOM_PALETTE_ID = 'custom'

export const PATTERNS = ['dots', 'stripes', 'grid', 'plain'] as const

export type Pattern = (typeof PATTERNS)[number]

export interface Appearance {
  mode: Mode
  paletteId: string
  custom: Record<Mode, PaletteColors>
  pattern: Pattern
  frame: FrameStyle
}

const STORAGE_KEY = 'jappi.appearance'

function systemMode(): Mode {
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function defaultAppearance(): Appearance {
  return {
    mode: systemMode(),
    paletteId: DEFAULT_PALETTE.id,
    custom: structuredClone(DEFAULT_PALETTE.colors),
    pattern: 'dots',
    frame: DEFAULT_FRAME,
  }
}

export function loadAppearance(): Appearance {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<Appearance> | null
    return { ...defaultAppearance(), ...stored }
  } catch {
    return defaultAppearance()
  }
}

export function storeAppearance(appearance: Appearance) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appearance))
  } catch {
    return
  }
}

export function colorsOf(appearance: Appearance): PaletteColors {
  const { mode, paletteId, custom } = appearance
  return paletteId === CUSTOM_PALETTE_ID ? custom[mode] : paletteById(paletteId).colors[mode]
}

export function applyAppearance(appearance: Appearance) {
  const root = document.documentElement
  const colors = colorsOf(appearance)
  root.dataset.theme = appearance.mode
  root.dataset.pattern = appearance.pattern
  for (const key of COLOR_ROLES) root.style.setProperty(`--c-${key}`, colors[key])
  for (const [name, value] of Object.entries(frameVariables(appearance.frame, colors))) {
    root.style.setProperty(name, value)
  }
}
