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

function pixelSize(devicePixelRatio: number): number {
  return Math.max(1, Math.floor(PIXEL_SIZE * devicePixelRatio + 0.25)) / devicePixelRatio
}

export function PixelIcon({ name }: { name: PixelIconName }) {
  const rows = ICONS[name]
  const pixel = pixelSize(useDevicePixelRatio())
  const width = rows[0].length * pixel
  const height = rows.length * pixel
  return (
    <svg className="pixel-icon" width={width} height={height} aria-hidden="true">
      <svg x="50%" y="50%" overflow="visible">
        <path
          d={pixelPath(rows)}
          transform={`translate(${-width / 2} ${-height / 2}) scale(${pixel})`}
          fill="currentColor"
        />
      </svg>
    </svg>
  )
}
