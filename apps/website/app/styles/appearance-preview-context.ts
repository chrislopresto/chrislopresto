import { createContext } from 'react';
import type { ColorModePreference } from './color-mode';
import type { Palette, PaletteMode } from './palette';

/** Lets an isolated design-system environment control the same appearance
 * hooks without reading or writing the visitor's website preferences. */
export const AppearancePreviewContext = createContext<{
  mode: PaletteMode;
  preference: ColorModePreference;
  palette: Palette;
  setMode: (preference: ColorModePreference) => void;
  setPalette: (palette: Palette) => void;
} | null>(null);
