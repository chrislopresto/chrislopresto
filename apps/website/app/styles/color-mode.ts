import { atomWithStorage, RESET } from 'jotai/utils';
import { useAtom } from 'jotai';
import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';

type ColorMode = 'light' | 'dark';
export const COLOR_MODE_KEY = '@chrislopresto/website/colorScheme';
export const PREFERS_DARK_MEDIA_QUERY = '(prefers-color-scheme: dark)';

export type UseColorModeResult = {
  colorMode: ColorMode;
  preference: ColorMode | 'system';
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

  const systemColorMode = useSyncExternalStore<ColorMode>(
    subscribeToSystemColorScheme,
    getSystemColorMode,
    getColorModeServerSnapshot,
  );
  const resolvedColorMode = preferredColorMode ?? systemColorMode;

  const applyPreference = useCallback(
    (preference: ColorMode | typeof RESET) => {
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
    [setPreferredColorMode],
  );
  const matchSystem = useCallback(() => applyPreference(RESET), [applyPreference]);
  const setLight = useCallback(() => applyPreference('light'), [applyPreference]);
  const setDark = useCallback(() => applyPreference('dark'), [applyPreference]);
  const toggle = useCallback(
    () => applyPreference(resolvedColorMode === 'light' ? 'dark' : 'light'),
    [applyPreference, resolvedColorMode],
  );

  useEffect(() => {
    if (resolvedColorMode) document.documentElement.setAttribute('data-color-mode', resolvedColorMode);
  }, [resolvedColorMode]);

  return {
    colorMode: resolvedColorMode,
    preference: preferredColorMode ?? 'system',
    toggle,
    setLight,
    setDark,
    setColorMode: applyPreference,
    matchSystem,
  };
}
