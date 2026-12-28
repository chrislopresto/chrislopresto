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
    // Upright silhouettes: four-string offset solid-body bass vs hollow
    // acoustic guitar. Shared neck scale, different body and pickups.
    const bass = kind === 'bass';
    const neck = bass ? 12 : 13;
    rect(neck, 2, neck + 4, 12);
    line(neck + 1, 3, neck + 1, 12, true);
    line(neck + 3, 3, neck + 3, 12, true);
    for (const y of [4, 6, 8, 10]) line(neck, y, neck + 4, y);
    if (bass) {
      path([
        [12, 2],
        [11, 1],
        [10, 1],
        [10, 3],
        [12, 4],
      ]);
      path([
        [16, 2],
        [18, 1],
        [19, 2],
        [17, 4],
        [16, 4],
      ]);
      path([
        [12, 12],
        [10, 10],
        [7, 10],
        [7, 14],
        [4, 16],
        [4, 19],
        [7, 22],
        [12, 23],
        [18, 23],
        [23, 21],
        [25, 18],
        [22, 15],
        [21, 11],
        [18, 11],
        [16, 13],
      ]);
      rect(12, 15, 17, 16, true);
      rect(12, 19, 17, 20);
      dot(21, 19, true);
      dot(22, 17, true);
    } else {
      rect(12, 0, 18, 2);
      dot(11, 1);
      dot(19, 1);
      path([
        [13, 12],
        [9, 11],
        [6, 13],
        [6, 15],
        [9, 16],
        [5, 19],
        [6, 22],
        [10, 23],
        [20, 23],
        [24, 21],
        [25, 19],
        [21, 16],
        [24, 14],
        [22, 12],
        [17, 12],
      ]);
      rect(13, 14, 17, 17, true);
      line(12, 20, 18, 20, true);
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
