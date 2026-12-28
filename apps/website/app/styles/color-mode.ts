import { atomWithStorage, RESET } from 'jotai/utils';
import { useAtom } from 'jotai';
import { useCallback, useContext, useEffect, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { AppearancePreviewContext } from './appearance-preview-context';

export type ColorMode = 'light' | 'dark';
export const colorModeLabels = { light: 'Light', dark: 'Dark', system: 'System' } as const;
export type ColorModePreference = keyof typeof colorModeLabels;
export const colorModePreferences = Object.keys(colorModeLabels) as ColorModePreference[];
export const COLOR_MODE_KEY = '@chrislopresto/website/colorScheme';
export const PREFERS_DARK_MEDIA_QUERY = '(prefers-color-scheme: dark)';

export type UseColorModeResult = {
  colorMode: ColorMode;
  preference: ColorModePreference;
  toggle: () => void;
  setLight: () => void;
  setDark: () => void;
  setColorMode: (colorMode: ColorMode) => void;
  matchSystem: () => void;
};

const preferredColorModeAtom = atomWithStorage<ColorMode | undefined>(COLOR_MODE_KEY, undefined, undefined, {
  getOnInit: true,
});

function subscribeToSystemColorScheme(onChange: () => void) {
  const systemColorSchemeMediaQuery = window.matchMedia(PREFERS_DARK_MEDIA_QUERY);
  systemColorSchemeMediaQuery.addEventListener('change', onChange);
  return () => systemColorSchemeMediaQuery.removeEventListener('change', onChange);
}

function getSystemColorMode(): ColorMode {
  const systemColorSchemeMediaQuery = window.matchMedia(PREFERS_DARK_MEDIA_QUERY);
  return systemColorSchemeMediaQuery.matches ? 'dark' : 'light';
}

const getColorModeServerSnapshot = () => undefined as unknown as ColorMode;

let themeRequest = 0;
let activeThemeTransition: ViewTransition | undefined;

export function useColorMode(): UseColorModeResult {
  const [preferredColorMode, setPreferredColorMode] = useAtom(preferredColorModeAtom);
  const preview = useContext(AppearancePreviewContext);

  const systemColorMode = useSyncExternalStore<ColorMode>(
    subscribeToSystemColorScheme,
    getSystemColorMode,
    getColorModeServerSnapshot,
  );
  const resolvedColorMode = preview?.mode ?? preferredColorMode ?? systemColorMode;

  const applyPreference = useCallback(
    (preference: ColorMode | typeof RESET) => {
      if (preview) {
        preview.setMode(preference === RESET ? 'system' : preference);
        return;
      }
      const id = ++themeRequest;
      const root = document.documentElement;
      const nextMode = preference === RESET ? getSystemColorMode() : preference;
      const commit = () => {
        if (id === themeRequest) setPreferredColorMode(preference);
      };
      activeThemeTransition?.skipTransition();
      // Keep system/reduced/no-native environments an immediate, matching
      // ink-and-paper change. A supported browser instead reveals one complete
      // readable theme over the other, not a low-contrast color tween.
      if (
        root.dataset.motion !== 'on' ||
        !root.dataset.themeReady ||
        root.dataset.colorMode === nextMode ||
        typeof document.startViewTransition !== 'function'
      ) {
        commit();
        return;
      }
      root.dataset.themeViewTransition = 'old';
      try {
        const transition = document.startViewTransition(() => {
          root.dataset.themeViewTransition = 'new';
          flushSync(commit);
        });
        activeThemeTransition = transition;
        void transition.ready.catch(() => undefined);
        void transition.finished
          .catch(() => undefined)
          .finally(() => {
            if (activeThemeTransition !== transition) return;
            activeThemeTransition = undefined;
            delete root.dataset.themeViewTransition;
          });
      } catch {
        delete root.dataset.themeViewTransition;
        commit();
      }
    },
    [preview, setPreferredColorMode],
  );
  const matchSystem = useCallback(() => applyPreference(RESET), [applyPreference]);
  const setLight = useCallback(() => applyPreference('light'), [applyPreference]);
  const setDark = useCallback(() => applyPreference('dark'), [applyPreference]);
  const toggle = useCallback(
    () => applyPreference(resolvedColorMode === 'light' ? 'dark' : 'light'),
    [applyPreference, resolvedColorMode],
  );

  useEffect(() => {
    if (!preview && resolvedColorMode) document.documentElement.setAttribute('data-color-mode', resolvedColorMode);
  }, [preview, resolvedColorMode]);

  return {
    colorMode: resolvedColorMode,
    preference: preview?.preference ?? preferredColorMode ?? 'system',
    toggle,
    setLight,
    setDark,
    setColorMode: applyPreference,
    matchSystem,
  };
}
