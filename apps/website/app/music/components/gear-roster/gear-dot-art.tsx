import type { GearArtKind } from '../../content';

type Pixel = { x: number; y: number; accent: boolean };

/** Five small, original dot-matrix illustrations built on one point grid. */
function buildArt(kind: GearArtKind) {
  const points = new Map<string, Pixel>();
  const dot = (x: number, y: number, accent = false) => points.set(`${x},${y}`, { x, y, accent });
  const line = (x1: number, y1: number, x2: number, y2: number, accent = false) => {
    const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1));
    for (let i = 0; i <= steps; i++)
      dot(Math.round(x1 + ((x2 - x1) * i) / (steps || 1)), Math.round(y1 + ((y2 - y1) * i) / (steps || 1)), accent);
  };
  const path = (vertices: [number, number][], accent = false) =>
    vertices.slice(1).forEach(([x, y], i) => line(...vertices[i], x, y, accent));
  const rect = (left: number, top: number, right: number, bottom: number, accent = false) =>
    path(
      [
        [left, top],
        [right, top],
        [right, bottom],
        [left, bottom],
        [left, top],
      ],
      accent,
    );

  if (kind === 'piano') {
    // Grand piano in profile, with an open lid and a little keyboard.
    path([
      [3, 15],
      [3, 10],
      [24, 10],
      [28, 12],
      [28, 15],
      [24, 17],
      [3, 17],
      [3, 15],
    ]);
    path(
      [
        [4, 9],
        [21, 2],
        [24, 3],
      ],
      true,
    );
    line(18, 4, 18, 10);
    line(6, 17, 6, 22);
    line(24, 17, 24, 22);
    line(13, 17, 13, 21);
    line(12, 22, 15, 22, true);
    rect(3, 11, 14, 15);
    for (const x of [5, 7, 9, 11, 13]) line(x, 12, x, 14, x % 4 === 1);
    line(16, 13, 25, 13, true);
  } else if (kind === 'keyboard' || kind === 'past-keyboards') {
    const keyInstrument = (top: number, old = false) => {
      rect(2, top, 29, top + 9);
      line(3, top + 4, 28, top + 4);
      for (let x = 5; x < 28; x += 3) line(x, top + 5, x, top + 8);
      for (const x of [4, 7, 13, 16, 19, 25]) dot(x, top + 5, true);
      for (const x of [5, 8, 11]) dot(x, top + 2, old ? false : true);
      line(18, top + 2, 26, top + 2, true);
    };
    if (kind === 'past-keyboards') {
      keyInstrument(2, true);
      keyInstrument(13);
    } else {
      keyInstrument(7);
      line(4, 18, 27, 18, true);
    }
  } else {
    // Instruments laid horizontally like the keyboards: long neck and fretboard
    // at the right, distinct acoustic/solid-body shapes to the left.
    const bass = kind === 'bass';
    rect(14, 10, 27, 14);
    line(15, 11, 27, 11, true);
    line(15, 13, 27, 13, true);
    for (const x of [17, 20, 23, 26]) line(x, 10, x, 14);
    if (bass) {
      path([
        [27, 10],
        [28, 8],
        [30, 8],
        [31, 10],
        [31, 14],
        [28, 16],
        [27, 14],
      ]);
      path([
        [14, 10],
        [12, 7],
        [9, 7],
        [9, 10],
        [5, 7],
        [2, 8],
        [1, 11],
        [1, 16],
        [4, 19],
        [8, 19],
        [12, 17],
        [14, 14],
      ]);
      rect(9, 11, 10, 15, true);
      rect(5, 11, 6, 15);
      dot(9, 17, true);
      dot(11, 16, true);
    } else {
      rect(28, 9, 31, 15);
      dot(29, 8);
      dot(29, 16);
      path([
        [14, 10],
        [13, 7],
        [10, 6],
        [8, 7],
        [7, 9],
        [4, 6],
        [1, 8],
        [0, 11],
        [0, 15],
        [1, 18],
        [4, 20],
        [7, 17],
        [8, 19],
        [10, 20],
        [13, 18],
        [14, 14],
      ]);
      rect(8, 10, 11, 14, true);
      line(4, 10, 4, 15, true);
    }
  }

  return [...points.values()];
}

const art = Object.fromEntries(
  (['piano', 'keyboard', 'bass', 'guitar', 'past-keyboards'] as const).map((kind) => [kind, buildArt(kind)]),
) as Record<GearArtKind, Pixel[]>;

export function GearDotArt({ kind }: { kind: GearArtKind }) {
  return (
    <svg className="music-gear-art" viewBox="0 0 32 25" width="48" height="38" aria-hidden="true" focusable="false">
      {[false, true].map((accent) => (
        <path
          key={String(accent)}
          data-ink={accent ? 'accent' : 'ink'}
          fill={accent ? 'var(--music-accent)' : 'currentColor'}
          d={art[kind]
            .filter((pixel) => pixel.accent === accent)
            .map(({ x, y }) => `M${x + 0.06} ${y + 0.5}a.44 .44 0 1 0 .88 0a.44 .44 0 1 0 -.88 0z`)
            .join('')}
        />
      ))}
    </svg>
  );
}
