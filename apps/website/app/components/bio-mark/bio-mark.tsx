type BioMarkKind = 'software' | 'music' | 'misc';

const labels: Record<BioMarkKind, string> = {
  software: 'Dot-matrix computer terminal',
  music: 'Dot-matrix piano keyboard with musical notes',
  misc: 'Dot-matrix compass rose',
};

// Original, hand-drawn dot grids: each character denotes a single ink dot,
// and + is the orange signature color. SVG keeps the small marks crisp.
const marks: Record<BioMarkKind, string[]> = {
  software: [
    '...................',
    '..###############..',
    '.#...............#.',
    '.#.##............#.',
    '.#...#...........#.',
    '.#....#..........#.',
    '.#...#...........#.',
    '.#.##...++++++...#.',
    '.#...............#.',
    '..###############..',
    '.......#...#.......',
    '......#######......',
    '...................',
  ],
  music: [
    '...........+++.....',
    '...........+..+....',
    '.......+++.+.......',
    '.......+...+.......',
    '.......+..++.......',
    '......++...........',
    '..###############..',
    '.#.#.#.#.#.#.#.#.#.',
    '.###.###.###.###.#.',
    '.#.#.#.#.#.#.#.#.#.',
    '.#.#.#.#.#.#.#.#.#.',
    '..###############..',
    '...................',
  ],
  misc: [
    '.........+.........',
    '........+++........',
    '......###.###......',
    '.....#...+...#.....',
    '....#...+++...#....',
    '...#...++#++...#...',
    '...#..++###++..#...',
    '...#...#####...#...',
    '....#...###...#....',
    '.....#...#...#.....',
    '......#######......',
    '...................',
    '...................',
  ],
};

const icons: Record<BioMarkKind, string[]> = {
  software: ['.#.......', '..#......', '...#.....', '....#....', '...#.....', '..#..####', '.#.......'],
  music: ['....####.', '....#..#.', '....#..#.', '....#..#.', '..###.##.', '.###..##.', '..#......'],
  misc: [
    '....#....',
    '..#####..',
    '.#..#..#.',
    '#..###..#',
    '####.####',
    '#..###..#',
    '.#..#..#.',
    '..#####..',
    '....#....',
  ],
};

export function BioMark({ kind, small = false }: { kind: BioMarkKind; small?: boolean }) {
  const pixels = small ? icons[kind] : marks[kind];

  return (
    <svg
      className={small ? 'home-bio-mark-small' : 'home-bio-mark'}
      viewBox={`0 0 ${pixels[0].length} ${pixels.length}`}
      role={small ? undefined : 'img'}
      aria-hidden={small ? true : undefined}
      aria-label={small ? undefined : labels[kind]}
      fill="currentColor"
      focusable="false"
    >
      {pixels.flatMap((row, y) =>
        Array.from(row, (pixel, x) =>
          pixel === '.' ? null : (
            <circle
              key={`${x}-${y}`}
              cx={x + 0.5}
              cy={y + 0.5}
              r={small ? 0.42 : 0.34}
              data-accent={pixel === '+' ? '' : undefined}
            />
          ),
        ),
      )}
    </svg>
  );
}
