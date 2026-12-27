import type { FC } from 'react';
import { css } from '../../../../styled-system/css';
import type { SystemStyleObject } from '../../../../styled-system/types';

type Dot = { x: number; y: number };

// A hand-built 5 × 7 bitmap alphabet for the gig triangle's actual labels.
const glyphs: Record<string, string[]> = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  G: ['01111', '10000', '10000', '10111', '10001', '10001', '01111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'],
};

function word(text: string, cx: number, y: number): Dot[] {
  const start = cx - (text.length * 6 - 1) / 2;
  return [...text].flatMap((letter, index) =>
    glyphs[letter].flatMap((row, yy) =>
      [...row].flatMap((pixel, xx) => (pixel === '1' ? [{ x: start + index * 6 + xx, y: y + yy }] : [])),
    ),
  );
}

function edge(a: Dot, b: Dot): Dot[] {
  const steps = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y));
  return Array.from({ length: steps + 1 }, (_, i) => ({
    x: Math.round(a.x + ((b.x - a.x) * i) / steps),
    y: Math.round(a.y + ((b.y - a.y) * i) / steps),
  }));
}

function dotPath(dots: Dot[], r = 0.34) {
  // Each dot is made from two arcs; one SVG path per ink keeps the illustration compact.
  return [...new Map(dots.map((dot) => [`${dot.x},${dot.y}`, dot])).values()]
    .map(({ x, y }) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0z`)
    .join('');
}

const vertices = [
  { x: 55, y: 18 },
  { x: 16, y: 65 },
  { x: 94, y: 65 },
];
const triangle = vertices.flatMap((vertex, i) => edge(vertex, vertices[(i + 1) % vertices.length]));
const cornerDots = vertices.flatMap(({ x, y }) =>
  Array.from({ length: 49 }, (_, i) => ({ x: x + (i % 7) - 3, y: y + Math.floor(i / 7) - 3 })).filter(
    (dot) => Math.hypot(dot.x - x, dot.y - y) <= 3,
  ),
);
const labels = [...word('MUSIC', 55, 3), ...word('MONEY', 19, 75), ...word('HANG', 91, 75)];
const motto = word('2+', 55, 46).map(({ x, y }) => ({ x: 55 + (x - 55) * 1.6, y: 51 + (y - 51) * 1.6 }));

// The interior evokes a little hardware VU-meter: a warm pulse, a
// sequencer-like rhythm, and a ring of ink around the "2+" reminder.
const meter = [2, 4, 7, 5, 3, 6, 8, 4, 2].flatMap((height, index) =>
  Array.from({ length: height }, (_, y) => ({ x: 43 + index * 3, y: 40 - y })),
);
const meterPeaks = [2, 4, 7, 5, 3, 6, 8, 4, 2].map((height, index) => ({ x: 43 + index * 3, y: 41 - height }));
const halo = Array.from({ length: 60 }, (_, i) => {
  const angle = (i * Math.PI * 2) / 60;
  return { x: Math.round(55 + Math.cos(angle) * 14), y: Math.round(51 + Math.sin(angle) * 9) };
}).filter((_, index) => index % 3 !== 1);
const levelMarks = edge({ x: 36, y: 65 }, { x: 74, y: 65 }).filter((_, index) => index % 3 === 0);

/** Three things make a good gig; two of the three is enough. */
export const GigTriangle: FC<{ css?: SystemStyleObject }> = ({ css: cssProp = {} }) => (
  <svg
    viewBox="0 0 110 85"
    role="img"
    aria-label="Dot-matrix gig triangle: Music, Money, and Hang at the corners; 2 or more"
    className={css(
      { display: 'block', width: '100%', maxWidth: '22rem', height: 'auto', marginInline: 'auto' },
      cssProp,
    )}
  >
    <path d={dotPath(triangle)} fill="var(--music-ink-soft)" />
    <path d={dotPath(labels, 0.39)} fill="var(--music-ink)" />
    <path d={dotPath(cornerDots, 0.43)} fill="var(--music-accent)" />
    <path d={dotPath(halo, 0.3)} fill="var(--music-rule)" />
    <path d={dotPath(meter, 0.38)} fill="var(--music-ink)" />
    <path d={dotPath(meterPeaks, 0.44)} fill="var(--music-accent)" />
    <path d={dotPath(levelMarks, 0.43)} fill="var(--music-accent)" />
    <path d={dotPath(motto, 0.62)} fill="var(--music-mahogany)" />
  </svg>
);
