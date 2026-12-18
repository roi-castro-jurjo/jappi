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
  return rows
    .flatMap((row, y) => [...row].map((pixel, x) => (pixel === '#' ? `M${x} ${y}h1v1h-1z` : '')))
    .join('')
}

export function PixelIcon({ name }: { name: PixelIconName }) {
  const rows = ICONS[name]
  const width = rows[0].length
  return (
    <svg
      className="pixel-icon"
      viewBox={`0 0 ${width} ${rows.length}`}
      width={width * PIXEL_SIZE}
      height={rows.length * PIXEL_SIZE}
      aria-hidden="true"
    >
      <path d={pixelPath(rows)} fill="currentColor" />
    </svg>
  )
}
