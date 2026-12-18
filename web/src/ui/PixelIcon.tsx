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

export function PixelIcon({ name }: { name: PixelIconName }) {
  const rows = ICONS[name]
  const width = rows[0].length
  return (
    <svg
      className="pixel-icon"
      viewBox={`0 0 ${width} ${rows.length}`}
      width={width * PIXEL_SIZE}
      height={rows.length * PIXEL_SIZE}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {rows.flatMap((row, y) =>
        [...row].map((pixel, x) =>
          pixel === '#' ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="currentColor" /> : null,
        ),
      )}
    </svg>
  )
}
