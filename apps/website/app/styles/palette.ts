import { useAtom } from 'jotai';
import { atomWithStorage } from 'jotai/utils';
import { useContext, useEffect } from 'react';
import { AppearancePreviewContext } from './appearance-preview-context';

export const PALETTE_KEY = '@chrislopresto/website/palette';

export const primitiveColors = {
  orange: '#FB7628',
  turquoise: '#30C6C4',
  teal: '#087D78',
  mint: '#BFECD7',
  sage: '#A1B28C',
  gold: '#E6B341',
  pink: '#EE8BB6',
  black: '#121413',
  white: '#FFFDF8',
} as const;

export const primitiveLabels = {
  orange: 'Orange',
  turquoise: 'Turquoise',
  teal: 'Teal',
  mint: 'Mint',
  sage: 'Sage',
  gold: 'Gold',
  pink: 'Pepto pink',
  black: 'Black',
  white: 'Warm white',
} as const;

export const palettes = {
  teal: {
    label: 'Teal + Pink',
    swatch: primitiveColors.teal,
    light: {
      background: '#FCF0F4',
      surface: '#F6DCE7',
      ink: '#173C37',
      muted: '#4C615F',
      rule: '#D7B9C8',
      controlBorder: '#777C80',
      accent: primitiveColors.orange,
      accentInk: '#23140B',
      wordmarkDisc: '#A73E72',
      highlight: primitiveColors.pink,
      highlightInk: primitiveColors.black,
      link: '#006663',
    },
    dark: {
      background: '#103B39',
      surface: '#1B4F4B',
      ink: '#FFF8FC',
      muted: '#C6DEDB',
      rule: '#587A77',
      controlBorder: '#819F9C',
      accent: primitiveColors.orange,
      accentInk: '#23140B',
      wordmarkDisc: primitiveColors.pink,
      highlight: primitiveColors.pink,
      highlightInk: primitiveColors.black,
      link: '#F8ADD0',
    },
  },
  turquoise: {
    label: 'Turquoise + Mint',
    swatch: primitiveColors.turquoise,
    light: {
      background: '#E5F8F0',
      surface: primitiveColors.mint,
      ink: '#153933',
      muted: '#385B53',
      rule: '#96C9BB',
      controlBorder: '#5A8378',
      accent: primitiveColors.orange,
      accentInk: '#23140B',
      wordmarkDisc: primitiveColors.teal,
      highlight: primitiveColors.turquoise,
      highlightInk: primitiveColors.black,
      link: '#005D58',
    },
    dark: {
      background: '#0C3036',
      surface: '#19494D',
      ink: '#F5FFFB',
      muted: '#B5DED5',
      rule: '#487371',
      controlBorder: '#719C97',
      accent: primitiveColors.orange,
      accentInk: '#23140B',
      wordmarkDisc: primitiveColors.turquoise,
      highlight: primitiveColors.turquoise,
      highlightInk: primitiveColors.black,
      link: primitiveColors.mint,
    },
  },
  sage: {
    label: 'Sage + Gold',
    swatch: primitiveColors.sage,
    light: {
      background: '#F0F3EA',
      surface: '#D8E2CD',
      ink: '#263629',
      muted: '#4E5D4A',
      rule: '#AEBDA3',
      controlBorder: '#6E7D67',
      accent: primitiveColors.orange,
      accentInk: '#23140B',
      wordmarkDisc: '#92690B',
      highlight: primitiveColors.gold,
      highlightInk: primitiveColors.black,
      link: '#6A4D02',
    },
    dark: {
      background: '#202D23',
      surface: '#364538',
      ink: '#FFFDF0',
      muted: '#CCD8C1',
      rule: '#627457',
      controlBorder: '#87977C',
      accent: primitiveColors.orange,
      accentInk: '#23140B',
      wordmarkDisc: primitiveColors.gold,
      highlight: primitiveColors.gold,
      highlightInk: primitiveColors.black,
      link: primitiveColors.gold,
    },
  },
  blackwhite: {
    label: 'Black + White',
    swatch: primitiveColors.black,
    light: {
      background: primitiveColors.white,
      surface: '#F0EEE7',
      ink: primitiveColors.black,
      muted: '#545652',
      rule: '#C8C5BB',
      controlBorder: '#82827C',
      accent: primitiveColors.orange,
      accentInk: '#23140B',
      wordmarkDisc: '#D75F1C',
      highlight: primitiveColors.black,
      highlightInk: primitiveColors.white,
      link: '#883607',
    },
    dark: {
      background: primitiveColors.black,
      surface: '#262827',
      ink: primitiveColors.white,
      muted: '#C9CBC5',
      rule: '#555853',
      controlBorder: '#747772',
      accent: primitiveColors.orange,
      accentInk: '#23140B',
      wordmarkDisc: primitiveColors.orange,
      highlight: primitiveColors.white,
      highlightInk: primitiveColors.black,
      link: '#FFAA73',
    },
  },
} as const;

export type Palette = keyof typeof palettes;
export type PaletteMode = 'light' | 'dark';

export const paletteIds = Object.keys(palettes) as Palette[];
export const DEFAULT_PALETTE = 'turquoise';

/** Return only an identifier from the registered palette list, never a cast input value. */
export function parsePalette(value: string | null | undefined): Palette | undefined {
  return paletteIds.find((id) => id === value);
}

export function paletteDeclaration(palette: Palette, mode: PaletteMode) {
  return Object.entries(palettes[palette][mode])
    .map(([key, hex]) => {
      const name = key.replace(/[A-Z]/g, (letter) => '-' + letter.toLowerCase());
      return `--site-${name}: ${hex};`;
    })
    .join('');
}

// Typed and inherited semantic colors let the entire interface change
// together, including SVG art and controls that reference the same tokens.
const animatedColorProperties = Object.entries(palettes[DEFAULT_PALETTE].light).map(([key, hex]) => {
  const name = key.replace(/[A-Z]/g, (letter) => '-' + letter.toLowerCase());
  return { name: '--site-' + name, hex };
});

export const paletteStylesheet = [
  ...animatedColorProperties.map(
    ({ name, hex }) => `@property ${name} { syntax: "<color>"; inherits: true; initial-value: ${hex}; }`,
  ),
  // A palette change within one polarity can blend the paper and ink;
  // light/dark swaps them atomically to avoid illegible mid-tone text.
  `:root[data-theme-ready][data-motion="on"][data-theme-change="palette"] { transition: ${animatedColorProperties
    .filter(({ name }) => !['--site-highlight', '--site-highlight-ink'].includes(name))
    .map(({ name }) => `${name} var(--site-motion-theme, 200ms) ease-in-out`)
    .join(', ')}; }`,
  `:root[data-theme-ready][data-motion="on"][data-theme-change="mode"] {
    transition: --site-wordmark-disc var(--site-motion-theme, 200ms) ease-in-out, --site-rule var(--site-motion-theme, 200ms) ease-in-out;
  }`,
  `:root { ${Object.entries(primitiveColors)
    .map(([name, hex]) => `--site-color-${name}: ${hex};`)
    .join(' ')} }`,
  `:root, [data-color-mode="light"] { ${paletteDeclaration(DEFAULT_PALETTE, 'light')} color-scheme: light; }`,
  `[data-color-mode="dark"] { ${paletteDeclaration(DEFAULT_PALETTE, 'dark')} color-scheme: dark; }`,
  `@media (prefers-color-scheme: dark) { :root:not([data-color-mode]) { ${paletteDeclaration(DEFAULT_PALETTE, 'dark')} color-scheme: dark; } }`,
  ...paletteIds.flatMap((palette) =>
    (['light', 'dark'] as const).map(
      (mode) => `[data-palette="${palette}"][data-color-mode="${mode}"] { ${paletteDeclaration(palette, mode)} }`,
    ),
  ),
].join('\n');

const paletteAtom = atomWithStorage<Palette>(PALETTE_KEY, DEFAULT_PALETTE, undefined, { getOnInit: true });

export function usePalette() {
  const [stored, setPalette] = useAtom(paletteAtom);
  const preview = useContext(AppearancePreviewContext);
  const palette = preview?.palette ?? (paletteIds.includes(stored) ? stored : DEFAULT_PALETTE);

  useEffect(() => {
    if (!preview) document.documentElement.setAttribute('data-palette', palette);
  }, [palette, preview]);

  return { palette, setPalette: preview?.setPalette ?? setPalette };
}
