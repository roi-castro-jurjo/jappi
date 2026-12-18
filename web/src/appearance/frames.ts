import type { PaletteColors } from './palettes'

export const FRAME_STYLES = ['pixel', 'double', 'rounded', 'bevel', 'studs', 'shadow', 'soft'] as const

export type FrameStyle = (typeof FRAME_STYLES)[number]

export const DEFAULT_FRAME: FrameStyle = 'pixel'

const THICKNESS = 4
const PIXEL_SIZE = 2
const GRID = THICKNESS * 2 + 1
const FRAME_WIDTH = THICKNESS * PIXEL_SIZE
const SOFT_RADIUS = 12

type Tone = 'frame' | 'ring' | 'surface' | 'light' | 'shade' | 'accent' | null

interface Spot {
  dx: number
  dy: number
  right: boolean
  bottom: boolean
}

type Painter = (spot: Spot) => Tone

function chamfered({ dx, dy }: Spot, cut: number): number {
  return Math.min(dx, dy, dx + dy - cut)
}

function rounded({ dx, dy }: Spot, radius: number): number {
  if (dx >= radius || dy >= radius) return Math.min(dx, dy)
  return Math.floor(radius - Math.hypot(radius - dx - 0.5, radius - dy - 0.5))
}

function ring(depth: number, tones: Tone[]): Tone {
  if (depth < 0) return null
  return tones[depth] ?? 'surface'
}

const PAINTERS: Record<Exclude<FrameStyle, 'soft'>, Painter> = {
  pixel: (spot) => ring(chamfered(spot, 2), ['frame', 'ring']),
  double: (spot) => ring(chamfered(spot, 1), ['frame', 'surface', 'frame']),
  rounded: (spot) => ring(rounded(spot, THICKNESS), ['frame', 'ring', 'ring']),
  bevel: (spot) => {
    const depth = Math.min(spot.dx, spot.dy)
    const lit = spot.dx < spot.dy ? !spot.right : !spot.bottom
    return ring(depth, lit ? ['frame', 'light', 'light'] : ['frame', 'shade', 'shade'])
  },
  studs: (spot) => {
    if (spot.dx >= 1 && spot.dx <= 2 && spot.dy >= 1 && spot.dy <= 2) return 'accent'
    return ring(chamfered(spot, 1), ['frame', 'ring', 'ring'])
  },
  shadow: (spot) => {
    const depth = chamfered(spot, 1)
    if (depth > 0) return ring(depth - 1, ['frame', 'ring'])
    const castsRight = spot.right && spot.dx === 0 && (spot.bottom || spot.dy > 0)
    const castsBelow = spot.bottom && spot.dy === 0 && (spot.right || spot.dx > 0)
    return castsRight || castsBelow ? 'shade' : null
  },
}

function mix(from: string, to: string, amount: number): string {
  const channels = (hex: string) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16))
  const [a, b] = [channels(from), channels(to)]
  return `#${a
    .map((value, index) =>
      Math.round(value + (b[index] - value) * amount)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`
}

function toneColors(colors: PaletteColors): Record<Exclude<Tone, null>, string> {
  return {
    frame: colors.frame,
    ring: colors.ring,
    surface: colors.surface,
    accent: colors.accent,
    light: mix(colors.surface, '#ffffff', 0.6),
    shade: mix(colors.surface, colors.frame, 0.45),
  }
}

function frameSvg(painter: Painter, colors: PaletteColors): string {
  const palette = toneColors(colors)
  const edge = GRID - 1
  const rects: string[] = []
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID;) {
      const spot = { dx: Math.min(x, edge - x), dy: Math.min(y, edge - y), right: x > edge - x, bottom: y > edge - y }
      const tone = Math.min(spot.dx, spot.dy) < THICKNESS ? painter(spot) : 'surface'
      let run = 1
      while (x + run < GRID) {
        const next = x + run
        const nextSpot = { ...spot, dx: Math.min(next, edge - next), right: next > edge - next }
        const nextTone = Math.min(nextSpot.dx, nextSpot.dy) < THICKNESS ? painter(nextSpot) : 'surface'
        if (nextTone !== tone) break
        run++
      }
      if (tone) rects.push(`<rect x='${x}' y='${y}' width='${run}' height='1' fill='${palette[tone]}'/>`)
      x += run
    }
  }
  return `<svg xmlns='http://www.w3.org/2000/svg' width='${GRID}' height='${GRID}' shape-rendering='crispEdges'>${rects.join('')}</svg>`
}

function softFrameSvg(colors: PaletteColors): string {
  const size = FRAME_WIDTH * 3
  const outline = 2
  const ringWidth = 3
  const ringInset = FRAME_WIDTH - ringWidth / 2
  const frame = `<rect x='${outline / 2}' y='${outline / 2}' width='${size - outline}' height='${size - outline}' rx='${SOFT_RADIUS - outline / 2}' fill='${colors.surface}' stroke='${colors.frame}' stroke-width='${outline}'/>`
  const ring = `<rect x='${ringInset}' y='${ringInset}' width='${size - ringInset * 2}' height='${size - ringInset * 2}' rx='${SOFT_RADIUS - ringInset}' fill='none' stroke='${colors.ring}' stroke-width='${ringWidth}'/>`
  return `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}'>${frame}${ring}</svg>`
}

export interface FrameVariables {
  '--frame-width': string
  '--frame-border-image': string
  '--box-radius': string
  '--box-shadow': string
}

export function frameVariables(style: FrameStyle, colors: PaletteColors): FrameVariables {
  if (style === 'soft') {
    const svg = encodeURIComponent(softFrameSvg(colors))
    return {
      '--frame-width': `${FRAME_WIDTH}px`,
      '--frame-border-image': `url("data:image/svg+xml,${svg}") ${FRAME_WIDTH} / ${FRAME_WIDTH}px stretch`,
      '--box-radius': `${SOFT_RADIUS}px`,
      '--box-shadow': '0 3px 0 color-mix(in oklab, var(--frame) 40%, transparent)',
    }
  }
  const svg = encodeURIComponent(frameSvg(PAINTERS[style], colors))
  return {
    '--frame-width': `${FRAME_WIDTH}px`,
    '--frame-border-image': `url("data:image/svg+xml,${svg}") ${THICKNESS} / ${FRAME_WIDTH}px stretch`,
    '--box-radius': '0',
    '--box-shadow': 'none',
  }
}
