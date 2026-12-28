import { colorModeLabels, colorModePreferences, type ColorModePreference } from '../app/styles/color-mode';
import { motionPreferences, type MotionPreference } from '../app/styles/motion-preference';
import { DEFAULT_PALETTE, paletteIds, palettes, type Palette } from '../app/styles/palette';

export const initialAppearance = {
  colorMode: 'system' as ColorModePreference,
  palette: DEFAULT_PALETTE as Palette,
  motion: 'system' as MotionPreference,
};

export const appearanceGlobalTypes = {
  colorMode: {
    name: 'Color mode',
    description: 'Light, dark or the system preference',
    toolbar: {
      title: 'Color mode',
      icon: 'circlehollow' as const,
      items: colorModePreferences.map((value) => ({ value, title: colorModeLabels[value] })),
      dynamicTitle: true,
    },
  },
  motion: {
    name: 'Motion',
    description: 'Site motion preference',
    toolbar: {
      title: 'Motion',
      icon: 'play' as const,
      items: motionPreferences.map((value) => ({
        value,
        title: { system: 'System', reduced: 'Reduced', on: 'On' }[value],
      })),
      dynamicTitle: true,
    },
  },
  palette: {
    name: 'Color palette',
    description: 'Site color scheme',
    toolbar: {
      title: 'Color palette',
      icon: 'paintbrush' as const,
      items: paletteIds.map((value) => ({ value, title: palettes[value].label })),
      dynamicTitle: true,
    },
  },
};

export function normalizeAppearance(globals: Record<string, unknown>) {
  return {
    colorMode: colorModePreferences.includes(globals.colorMode as ColorModePreference)
      ? (globals.colorMode as ColorModePreference)
      : initialAppearance.colorMode,
    motion: motionPreferences.includes(globals.motion as MotionPreference)
      ? (globals.motion as MotionPreference)
      : initialAppearance.motion,
    palette: paletteIds.includes(globals.palette as Palette) ? (globals.palette as Palette) : initialAppearance.palette,
  };
}

export const chromaticModes = {
  light: { colorMode: 'light', palette: DEFAULT_PALETTE },
  dark: { colorMode: 'dark', palette: DEFAULT_PALETTE },
};
