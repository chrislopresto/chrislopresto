import { useEffect, useRef, useState, type FC } from 'react';
import './gig-triangle.css';
import { useMotionPreference } from '../../../styles/motion-preference';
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
  { x: 60, y: 19 },
  { x: 16, y: 75 },
  { x: 104, y: 75 },
];
const triangle = vertices.flatMap((vertex, i) => edge(vertex, vertices[(i + 1) % vertices.length]));
const labels = [...word('MUSIC', 60, 3), ...word('MONEY', 18, 84), ...word('HANG', 102, 84)];
const motto = word('2+', 60, 28);

const cornerColors = [
  'var(--site-color-turquoise, #30C6C4)',
  'var(--site-color-gold, #E6B341)',
  'var(--site-color-pink, #EE8BB6)',
] as const;

function bitmap(rows: string[], x: number, y: number): Dot[] {
  return rows.flatMap((row, yy) => [...row].flatMap((pixel, xx) => (pixel === '1' ? [{ x: x + xx, y: y + yy }] : [])));
}

const ornaments = [
  // Eighth note, dollar sign, and person silhouette, centered in the ink squares.
  bitmap(['0000111', '0000101', '0000100', '0000100', '0111100', '1111100', '0111000'], 57, 16),
  bitmap(['00100', '01111', '10100', '01110', '00101', '11110', '00100'], 14, 72),
  bitmap(['0011100', '0011100', '0011100', '0001000', '0111110', '1111111', '1111111'], 101, 72),
];

// A hardware-style EQ display, with staggered lit columns. Each cell remains
// square as the animation changes level; the surrounding graphic never moves.
const meterHeights = [4, 6, 8, 10, 12, 13, 12, 10, 8, 6, 4];
const meterColors = [
  'var(--site-color-turquoise, #30C6C4)',
  'var(--site-color-gold, #E6B341)',
  'var(--site-color-pink, #EE8BB6)',
] as const;
const meterX = (index: number) => 34 + index * 5;
const meterY = (level: number) => 69 - level * 2.45;

function meterColor(level: number, height: number) {
  const ratio = level / (height - 1);
  return meterColors[ratio < 0.55 ? 0 : ratio < 0.8 ? 1 : 2];
}

/** Three things make a good gig; two of the three is enough. */
export const GigTriangle: FC<{ css?: SystemStyleObject }> = ({ css: cssProp = {} }) => {
  const { motion } = useMotionPreference();
  const ref = useRef<SVGSVGElement>(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  useEffect(() => {
    const update = () => setPageVisible(document.visibilityState === 'visible');
    update();
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className="gig-eq"
      data-eq-running={visible && pageVisible && !paused && motion !== 'reduced' ? 'true' : 'false'}
    >
      <svg
        ref={ref}
        data-eq-visible={visible ? 'true' : 'false'}
        viewBox="0 0 120 93"
        role="img"
        aria-label="Dot-matrix gig triangle: Music, Money, and Hang at the corners; 2 or more"
        className={css(
          { display: 'block', width: '100%', maxWidth: '22rem', height: 'auto', marginInline: 'auto' },
          cssProp,
        )}
      >
        <path d={dotPath(triangle, 0.4)} fill="var(--music-ink-soft)" />
        <path d={dotPath(labels, 0.44)} fill="var(--music-ink)" />
        {vertices.map(({ x, y }, index) => (
          <g key={index}>
            <rect
              x={x - 5.5}
              y={y - 5.5}
              width={11}
              height={11}
              fill={cornerColors[index]}
              stroke="var(--music-ink)"
              strokeWidth={0.65}
            />
            <path d={dotPath(ornaments[index], 0.46)} fill="var(--site-color-black, #121413)" />
          </g>
        ))}
        <path d={dotPath(motto, 0.45)} fill="var(--music-ink)" />
        {meterHeights.map((height, index) => (
          <g key={index} className={`gig-eq-column gig-eq-column--${index % 5}`}>
            {Array.from({ length: height }, (_, level) => (
              <rect
                key={level}
                x={meterX(index)}
                y={meterY(level)}
                width={2}
                height={1.65}
                rx={0.15}
                fill="var(--music-rule)"
                opacity={0.6}
              />
            ))}
            <g className="gig-eq-active">
              {Array.from({ length: height }, (_, level) => (
                <rect
                  key={level}
                  x={meterX(index)}
                  y={meterY(level)}
                  width={2}
                  height={1.65}
                  rx={0.15}
                  fill={meterColor(level, height)}
                />
              ))}
            </g>
          </g>
        ))}
        <path
          d={dotPath(
            edge({ x: 34, y: 73 }, { x: 86, y: 73 }).filter((_, index) => index % 3 === 0),
            0.42,
          )}
          fill="var(--music-ink-soft)"
        />
      </svg>
      <button
        className="gig-eq-toggle"
        type="button"
        aria-label={paused ? 'Resume animation' : 'Pause animation'}
        title={paused ? 'Resume animation' : 'Pause animation'}
        onClick={() => setPaused((value) => !value)}
      >
        <svg aria-hidden="true" focusable="false" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          {paused ? <path d="M8 5v14l11-7z" /> : <path d="M7 5h4v14H7zM13 5h4v14h-4z" />}
        </svg>
      </button>
    </div>
  );
};
