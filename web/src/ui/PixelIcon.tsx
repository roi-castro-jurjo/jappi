import type { CSSProperties } from 'react'
import { useDevicePixelRatio } from './useDevicePixelRatio'

const ICONS = {
  speaker: ['...#....', '..##..#.', '####...#', '####.#.#', '####...#', '..##..#.', '...#....'],
  plus: ['...#...', '...#...', '...#...', '#######', '...#...', '...#...', '...#...'],
  check: ['......#', '.....#.', '#...#..', '.#.#...', '..#....'],
  search: ['.###....', '#...#...', '#...#...', '#...#...', '.###....', '....##..', '.....##.', '......##'],
  close: ['#.....#', '.#...#.', '..#.#..', '...#...', '..#.#..', '.#...#.', '#.....#'],
  star: ['....#....', '...###...', '#########', '.#######.', '..#####..', '.###.###.', '.#.....#.'],
  pencil: ['.....##', '....###', '...###.', '..###..', '.###...', '.##....', '#......'],
  up: ['...#...', '..###..', '.#####.', '#######'],
  down: ['#######', '.#####.', '..###..', '...#...'],
  external: ['...####', '.....##', '....#.#', '...#..#', '..#....', '.#.....', '#......'],
} as const

export type PixelIconName = keyof typeof ICONS

const PIXEL_SIZE = 2

function pixelPath(rows: readonly string[]): string {
  return rows.flatMap((row, y) => [...row].map((pixel, x) => (pixel === '#' ? `M${x} ${y}h1v1h-1z` : ''))).join('')
}

const masks = new Map<PixelIconName, string>()

function pixelMask(name: PixelIconName): string {
  const cached = masks.get(name)
  if (cached) return cached
  const rows = ICONS[name]
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${rows[0].length} ${rows.length}" shape-rendering="crispEdges"><path d="${pixelPath(rows)}"/></svg>`
  const mask = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
  masks.set(name, mask)
  return mask
}

function pixelSize(devicePixelRatio: number): number {
  return Math.max(1, Math.floor(PIXEL_SIZE * devicePixelRatio + 0.25)) / devicePixelRatio
}

export function PixelIcon({ name }: { name: PixelIconName }) {
  const rows = ICONS[name]
  const devicePixelRatio = useDevicePixelRatio()
  const pixel = pixelSize(devicePixelRatio)
  const style = {
    '--pixel-icon': pixelMask(name),
    '--pixel-icon-width': `${rows[0].length * pixel}px`,
    '--pixel-icon-height': `${rows.length * pixel}px`,
    '--device-pixel': `${1 / devicePixelRatio}px`,
  } as CSSProperties
  return <span className="pixel-icon" style={style} aria-hidden="true" />
}
