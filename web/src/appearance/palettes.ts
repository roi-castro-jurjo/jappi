export type Mode = 'light' | 'dark'

export const COLOR_ROLES = [
  { key: 'bg', label: 'Fondo' },
  { key: 'pattern', label: 'Dibujo del fondo' },
  { key: 'surface', label: 'Paneles' },
  { key: 'text', label: 'Texto' },
  { key: 'frame', label: 'Contorno' },
  { key: 'ring', label: 'Borde interior' },
  { key: 'accent', label: 'Color principal' },
  { key: 'select', label: 'Cursor' },
  { key: 'console', label: 'Consola' },
] as const

export type ColorRole = (typeof COLOR_ROLES)[number]['key']

export type PaletteColors = Record<ColorRole, string>

export interface Palette {
  id: string
  name: string
  colors: Record<Mode, PaletteColors>
}

export const PALETTES: Palette[] = [
  {
    id: 'diamond',
    name: 'Diamante',
    colors: {
      light: {
        bg: '#cfe3f7',
        pattern: '#b5d0ef',
        surface: '#ffffff',
        text: '#283048',
        frame: '#3a4766',
        ring: '#8fb3e0',
        accent: '#3466c2',
        select: '#f08030',
        console: '#2f4f8f',
      },
      dark: {
        bg: '#121c33',
        pattern: '#1b2a4c',
        surface: '#1d2a47',
        text: '#e6edfb',
        frame: '#070c19',
        ring: '#4a6fb3',
        accent: '#6f9dff',
        select: '#f59a4a',
        console: '#1d3266',
      },
    },
  },
  {
    id: 'pearl',
    name: 'Perla',
    colors: {
      light: {
        bg: '#f8e1e7',
        pattern: '#f0c9d5',
        surface: '#fffafb',
        text: '#3d2a33',
        frame: '#6b4656',
        ring: '#e6a6bb',
        accent: '#c4517a',
        select: '#f0a030',
        console: '#c97b95',
      },
      dark: {
        bg: '#2a1820',
        pattern: '#38222d',
        surface: '#36222c',
        text: '#fbeef2',
        frame: '#12080c',
        ring: '#a35a76',
        accent: '#f07fa6',
        select: '#f5b24a',
        console: '#6e3348',
      },
    },
  },
  {
    id: 'platinum',
    name: 'Platino',
    colors: {
      light: {
        bg: '#e4e4e8',
        pattern: '#d2d2d9',
        surface: '#fbfbfc',
        text: '#2c2c34',
        frame: '#4a4a56',
        ring: '#d0ab55',
        accent: '#9a7416',
        select: '#e06030',
        console: '#6b6b78',
      },
      dark: {
        bg: '#17171c',
        pattern: '#22222a',
        surface: '#25252d',
        text: '#ececf2',
        frame: '#050507',
        ring: '#b08a3a',
        accent: '#e0b44a',
        select: '#f07a3a',
        console: '#3a3a44',
      },
    },
  },
  {
    id: 'watch',
    name: 'Reloj LCD',
    colors: {
      light: {
        bg: '#b8d8a8',
        pattern: '#a3c990',
        surface: '#eef6e6',
        text: '#203820',
        frame: '#305030',
        ring: '#7fb06f',
        accent: '#c83a3a',
        select: '#e0a020',
        console: '#c83a3a',
      },
      dark: {
        bg: '#142414',
        pattern: '#1c321c',
        surface: '#1d331d',
        text: '#d8f0c8',
        frame: '#060d06',
        ring: '#4f8a45',
        accent: '#ff6b5e',
        select: '#e8b03a',
        console: '#8a2a2a',
      },
    },
  },
  {
    id: 'twilight',
    name: 'Crepúsculo',
    colors: {
      light: {
        bg: '#dcd6f3',
        pattern: '#c8c0ea',
        surface: '#fdfcff',
        text: '#2b2645',
        frame: '#3d3566',
        ring: '#9e95d6',
        accent: '#6a4fd0',
        select: '#f08030',
        console: '#3d3566',
      },
      dark: {
        bg: '#0f1626',
        pattern: '#173040',
        surface: '#1a2333',
        text: '#e7f3f5',
        frame: '#05080f',
        ring: '#2f8f9a',
        accent: '#3fc1c9',
        select: '#f2a040',
        console: '#22324a',
      },
    },
  },
]

export const DEFAULT_PALETTE = PALETTES[0]

export function paletteById(id: string): Palette {
  return PALETTES.find((palette) => palette.id === id) ?? DEFAULT_PALETTE
}
