import './music-dot-art.css';

export type MusicMarkKind =
  | 'keyboard'
  | 'cassette'
  | 'record'
  | 'broadcast'
  | 'camera'
  | 'gear'
  | 'contact'
  | 'technology'
  | 'background';

type Ink = 'ink' | 'accent' | 'highlight';

type Pixel = { x: number; y: number; ink: Ink };

// A deliberately finite, high-resolution dot display, not a raster image.
// The keyboard is individually laid out with real grouped black keys,
// oscillators, an LCD readout and the sliders of an imagined synthesizer.
function keyboardPixels() {
  const pixels = new Map<string, Pixel>();
  const dot = (x: number, y: number, ink: Ink = 'ink') => pixels.set(`${x},${y}`, { x, y, ink });
  const line = (x1: number, y1: number, x2: number, y2: number, ink: Ink = 'ink') => {
    const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x1 + ((x2 - x1) * i) / (steps || 1)), Math.round(y1 + ((y2 - y1) * i) / (steps || 1)), ink);
    }
  };
  const rect = (x: number, y: number, width: number, height: number, ink: Ink = 'ink') => {
    line(x, y, x + width, y, ink);
    line(x, y + height, x + width, y + height, ink);
    line(x, y, x, y + height, ink);
    line(x + width, y, x + width, y + height, ink);
  };
  const knob = (x: number, y: number, ink: Ink = 'ink') => {
    for (const [dx, dy] of [
      [-1, -2],
      [0, -2],
      [1, -2],
      [-2, -1],
      [2, -1],
      [-2, 0],
      [2, 0],
      [-2, 1],
      [2, 1],
      [-1, 2],
      [0, 2],
      [1, 2],
      [0, -1],
      [0, 0],
    ]) {
      dot(x + dx, y + dy, ink);
    }
  };

  // Chassis, panel and keybed.
  rect(2, 3, 65, 24);
  line(4, 14, 65, 14);
  line(4, 28, 65, 28, 'highlight');
  rect(5, 16, 59, 9);
  for (const x of [9, 16, 23]) knob(x, 9);
  rect(29, 6, 15, 6, 'highlight');
  line(31, 9, 33, 9, 'accent');
  line(34, 8, 36, 10, 'accent');
  line(37, 10, 39, 7, 'accent');
  line(40, 8, 42, 8, 'accent');
  for (const [i, x] of [49, 53, 57, 61].entries()) {
    line(x, 6, x, 12);
    line(x - 1, [8, 10, 7, 11][i], x + 1, [8, 10, 7, 11][i], 'accent');
  }
  for (let key = 1; key < 19; key++) line(5 + key * 3, 16, 5 + key * 3, 25);
  for (let key = 0; key < 19; key++) {
    if ([0, 1, 3, 4, 5].includes(key % 7)) {
      line(7 + key * 3, 17, 7 + key * 3, 21);
      line(8 + key * 3, 17, 8 + key * 3, 21);
    }
  }
  line(17, 23, 17, 24, 'accent');
  line(18, 23, 18, 24, 'accent');
  return [...pixels.values()];
}

// Compact visual index for the media sections.
const symbols: Record<Exclude<MusicMarkKind, 'keyboard'>, string[]> = {
  cassette: [
    '..#################..',
    '.#.................#.',
    '.#..#############..#.',
    '.#..#+++...+++#..#.#.',
    '.#..#+++...+++#..#.#.',
    '.#..#############..#.',
    '.#.................#.',
    '.#....#########....#.',
    '.#...#.........#...#.',
    '..#################..',
  ],
  record: [
    '.......................',
    '........#######........',
    '......###.....###......',
    '.....##.#######.##.....',
    '....#.##.......##.#....',
    '...#.##.#######.##.#...',
    '..####.#.......#.####..',
    '..#.#.#...+++...#.#.#..',
    '.###.#...+++++...#.###.',
    '.#.#.#..+++++++..#.#.#.',
    '.#.#.#.+++++++++.#.#.#.',
    '.#.#.#.++++.++++.#.#.#.',
    '.#.#.#.+++++++++.#.#.#.',
    '.#.#.#..+++++++..#.#.#.',
    '.###.#...+++++...#.###.',
    '..#.#.#...+++...#.#.#..',
    '..####.#.......#.####..',
    '...#.##.#######.##.#...',
    '....#.##.......##.#....',
    '.....##.#######.##.....',
    '......###.....###......',
    '........#######........',
    '.......................',
  ],
  broadcast: [
    '........#.........#........',
    '.........#.......#.........',
    '..........#.....#..........',
    '...........#...#...........',
    '............#.#............',
    '.............#.............',
    '...#####################...',
    '..#.....................#..',
    '..#..#############......#..',
    '..#..#...........#..++..#..',
    '..#..#...........#.+..+.#..',
    '..#..#..##.......#.+..+.#..',
    '..#..#.#..#......#..++..#..',
    '..#..##....##....#......#..',
    '..#..#.......#...#..##..#..',
    '..#..#...........#..##..#..',
    '..#..#...........#......#..',
    '..#..#############..###.#..',
    '..#.....................#..',
    '...#####################...',
    '.....##.............##.....',
    '.....##.............##.....',
  ],
  gear: [
    '........#####........',
    '...################..',
    '..#...............#..',
    '..#.+++..###..+++.#..',
    '..#.+.+..#.#..+.+.#..',
    '..#.+++..###..+++.#..',
    '..#...............#..',
    '..#...#########...#..',
    '..#...#.......#...#..',
    '..#...#########...#..',
    '..#...............#..',
    '..#......+++......#..',
    '..#.......+.......#..',
    '..#.....#####.....#..',
    '..#....#.....#....#..',
    '..#....#.....#....#..',
    '..#.....#####.....#..',
    '..#...............#..',
    '...###############...',
    '.....................',
  ],
  technology: [
    '...............',
    '..###########..',
    '..#.........#..',
    '..#.#..#..#.#..',
    '..#.##.#..#.#..',
    '..#.++.++.#.#..',
    '..#.#..++.#.#..',
    '..#.#..#..#.#..',
    '..#.#..#..###..',
    '..#.#..#..###..',
    '..#.#..#..#.#..',
    '..#.........#..',
    '..###########..',
    '...............',
    '...............',
  ],
  background: [
    '...............',
    '.......#.......',
    '.....#####.....',
    '...#########...',
    '.#############.',
    '...++++++++#...',
    '.....++++#..#..',
    '....#..#..#.#..',
    '....#.....#.#..',
    '....##...##.#..',
    '.....#####..#..',
    '............#..',
    '...........###.',
    '...............',
    '...............',
  ],
  contact: [
    '.....................',
    '..#################..',
    '.#.................#.',
    '.##...............##.',
    '.#.#.............#.#.',
    '.#..#...........#..#.',
    '.#...#.........#...#.',
    '.#....#.......#....#.',
    '.#.....#..+..#.....#.',
    '.#......#+++#......#.',
    '.#.......+++.......#.',
    '.#......#...#......#.',
    '.#.....#.....#.....#.',
    '.#....#.......#....#.',
    '..#################..',
  ],
  camera: [
    '.......................',
    '......######...........',
    '......#....#...........',
    '..###################..',
    '.#.......#####.......#.',
    '.#......##...##..+++.#.',
    '.#.....#.#####.#.....#.',
    '.#....####...####....#.',
    '.#....#.#.+++.#.#....#.',
    '.#....#.#.+.+.#.#....#.',
    '.#....#.#.+++.#.#....#.',
    '.#....####...####....#.',
    '.#.....#.#####.#.....#.',
    '.#......##...##......#.',
    '.#.......#####.......#.',
    '..###################..',
    '.......................',
  ],
};

function symbolPixels(kind: Exclude<MusicMarkKind, 'keyboard'>): Pixel[] {
  return symbols[kind].flatMap<Pixel>((row, y) =>
    [...row].flatMap<Pixel>((dot, x) =>
      dot === '#' || dot === '+' ? [{ x, y, ink: dot === '+' ? 'accent' : 'ink' }] : [],
    ),
  );
}

const labels: Record<MusicMarkKind, string> = {
  keyboard: 'Dot-matrix synthesizer keyboard with oscillators, display and sliders',
  cassette: 'Dot-matrix cassette tape',
  record: 'Dot-matrix vinyl record',
  broadcast: 'Dot-matrix retro cathode-ray television with antenna and controls',
  gear: 'Dot-matrix effects pedal',
  technology: 'Dot-matrix mixing console',
  background: 'Dot-matrix graduation cap',
  contact: 'Dot-matrix envelope',
  camera: 'Dot-matrix camera',
};

const keyboard = keyboardPixels();
const keyboardNotes = [1, 4, 7, 9, 12, 15, 17];

function notePath(key: number) {
  const x = 6.5 + key * 3;
  return [23.5, 24.5]
    .flatMap((y) => [x, x + 1].map((cx) => `M${cx - 0.34} ${y}a.34 .34 0 1 0 .68 0a.34 .34 0 1 0 -.68 0z`))
    .join('');
}

export function MusicDotArt({ kind, decorative = false }: { kind: MusicMarkKind; decorative?: boolean }) {
  const isKeyboard = kind === 'keyboard';
  const pixels = isKeyboard ? keyboard : symbolPixels(kind);
  const width = isKeyboard ? 70 : symbols[kind][0].length;
  const height = isKeyboard ? 31 : symbols[kind].length;
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={isKeyboard ? 240 : 54}
      height={isKeyboard ? 106 : Math.round((54 * height) / width)}
      className={`music-dot-art music-dot-art--${kind}`}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : labels[kind]}
      focusable="false"
    >
      {(['ink', 'accent', 'highlight'] as const).map((ink) => (
        <path
          key={ink}
          data-ink={ink}
          fill={ink === 'ink' ? 'currentColor' : ink === 'accent' ? 'var(--music-accent)' : 'var(--music-mahogany)'}
          d={pixels
            .filter((pixel) => pixel.ink === ink)
            .map(({ x, y }) => {
              const cx = x + 0.5;
              const cy = y + 0.5;
              const r = isKeyboard ? 0.34 : 0.42;
              return `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0z`;
            })
            .join('')}
        />
      ))}
      {isKeyboard && (
        <g className="music-keyboard-notes" aria-hidden="true" fill="var(--music-accent)">
          {keyboardNotes.map((key) => (
            <path key={key} className="music-keyboard-light" d={notePath(key)} />
          ))}
        </g>
      )}
    </svg>
  );
}
