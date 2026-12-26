import { useAtom } from 'jotai';
import { atomWithStorage } from 'jotai/utils';
import { useEffect } from 'react';

export const PALETTE_KEY = '@chrislopresto/website/palette';

export const palettes = {
  midnight: {
    label: 'Midnight',
    swatch: '#25294A',
    light: {
      background: '#F6F3EB',
      surface: '#EBE7DC',
      ink: '#202335',
      muted: '#555768',
      rule: '#C5BFB1',
      accent: '#FB7628',
      accentInk: '#23140B',
      link: '#913609',
    },
    dark: {
      background: '#15182D',
      surface: '#24283F',
      ink: '#F5F2E9',
      muted: '#BCC0D1',
      rule: '#414963',
      accent: '#FB7628',
      accentInk: '#23140B',
      link: '#FFAA73',
    },
  },
  moss: {
    label: 'Moss',
    swatch: '#4F7358',
    light: {
      background: '#EFF2E5',
      surface: '#DDE4D2',
      ink: '#1B3025',
      muted: '#4B6252',
      rule: '#B8C5AD',
      accent: '#FB7628',
      accentInk: '#23140B',
      link: '#8D360C',
    },
    dark: {
      background: '#17271F',
      surface: '#24382D',
      ink: '#EDF1E5',
      muted: '#BACBB9',
      rule: '#425D49',
      accent: '#FB7628',
      accentInk: '#23140B',
      link: '#FFAA73',
    },
  },
  fig: {
    label: 'Fig',
    swatch: '#79526C',
    light: {
      background: '#F7EEE9',
      surface: '#ECDDDC',
      ink: '#392537',
      muted: '#6F5264',
      rule: '#CDB5BF',
      accent: '#FB7628',
      accentInk: '#23140B',
      link: '#90360C',
    },
    dark: {
      background: '#2B1D2A',
      surface: '#3D2B3D',
      ink: '#FAEEE8',
      muted: '#D0B6C6',
      rule: '#64475A',
      accent: '#FB7628',
      accentInk: '#23140B',
      link: '#FFAA73',
    },
  },
} as const;

export type Palette = keyof typeof palettes;
export type PaletteMode = 'light' | 'dark';

export const paletteIds = Object.keys(palettes) as Palette[];
export const DEFAULT_PALETTE = 'midnight';

export function paletteDeclaration(palette: Palette, mode: PaletteMode) {
  return Object.entries(palettes[palette][mode])
    .map(([key, hex]) => {
      const name = key.replace(/[A-Z]/g, (letter) => '-' + letter.toLowerCase());
      return `--site-${name}: ${hex};`;
    })
    .join('');
}

export const paletteStylesheet = [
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
  const palette = paletteIds.includes(stored) ? stored : DEFAULT_PALETTE;

  useEffect(() => {
    document.documentElement.setAttribute('data-palette', palette);
  }, [palette]);

  return { palette, setPalette };
}
