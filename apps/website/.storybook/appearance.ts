import { createElement, useLayoutEffect, useSyncExternalStore, type ComponentProps, type ReactNode } from 'react';
import { DocsContainer } from '@storybook/addon-docs/blocks';
import { addons } from 'storybook/preview-api';
import { GLOBALS_UPDATED, SET_GLOBALS, UPDATE_GLOBALS } from 'storybook/internal/core-events';
import { create } from 'storybook/theming';
import { AppearancePreviewContext } from '../app/styles/appearance-preview-context';
import { PREFERS_REDUCED_MOTION_QUERY } from '../app/styles/motion-preference';
import { PREFERS_DARK_MEDIA_QUERY } from '../app/styles/color-mode';
import { palettes, type PaletteMode } from '../app/styles/palette';
import { normalizeAppearance } from './color-modes';

type Appearance = ReturnType<typeof normalizeAppearance>;

// Direct iframe and docs links can include globals, just like manager URLs.
function getInitialAppearance() {
  const query = new URLSearchParams(window.location.search).get('globals') ?? '';
  const values = Object.fromEntries(query.split(';').map((entry) => entry.split(':')));
  return normalizeAppearance(values);
}

let current = getInitialAppearance();
const listeners = new Set<() => void>();
const channel = addons.getChannel();

function updateAppearance({ globals }: { globals?: Record<string, unknown> }) {
  if (!globals) return;
  const next = normalizeAppearance({ ...current, ...globals });
  if (next.colorMode === current.colorMode && next.palette === current.palette && next.motion === current.motion)
    return;
  current = next;
  for (const notify of listeners) notify();
}

// Docs may include plain React content rather than a Story block. The global
// events keep it in step with the manager and the individual story decorators.
channel.on(SET_GLOBALS, updateAppearance);
channel.on(UPDATE_GLOBALS, updateAppearance);
channel.on(GLOBALS_UPDATED, updateAppearance);

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

function getSnapshot() {
  return current;
}

const mediaQuery = window.matchMedia(PREFERS_DARK_MEDIA_QUERY);
const subscribeSystem = (onChange: () => void) => {
  mediaQuery.addEventListener('change', onChange);
  return () => mediaQuery.removeEventListener('change', onChange);
};
const getSystemMode = (): PaletteMode => (mediaQuery.matches ? 'dark' : 'light');

function useResolvedMode(preference: Appearance['colorMode']) {
  const systemMode = useSyncExternalStore(subscribeSystem, getSystemMode);
  return preference === 'system' ? systemMode : preference;
}

const motionMediaQuery = window.matchMedia(PREFERS_REDUCED_MOTION_QUERY);
const subscribeSystemMotion = (onChange: () => void) => {
  motionMediaQuery.addEventListener('change', onChange);
  return () => motionMediaQuery.removeEventListener('change', onChange);
};
const getSystemMotion = (): 'reduced' | 'on' => (motionMediaQuery.matches ? 'reduced' : 'on');

function changeGlobals(globals: Partial<Appearance>) {
  channel.emit(UPDATE_GLOBALS, { globals });
}

export function AppearanceBoundary({ appearance, children }: { appearance: Appearance; children: ReactNode }) {
  const mode = useResolvedMode(appearance.colorMode);
  const systemMotion = useSyncExternalStore(subscribeSystemMotion, getSystemMotion);
  const motion = appearance.motion === 'system' ? systemMotion : appearance.motion;
  useLayoutEffect(() => {
    document.documentElement.dataset.colorMode = mode;
    document.documentElement.dataset.palette = appearance.palette;
    document.documentElement.dataset.motion = motion;
  }, [mode, appearance.palette, motion]);

  return createElement(AppearancePreviewContext.Provider, {
    value: {
      mode,
      preference: appearance.colorMode,
      palette: appearance.palette,
      motion,
      motionPreference: appearance.motion,
      setMotionPreference: (motion) => changeGlobals({ motion }),
      setMode: (colorMode) => changeGlobals({ colorMode }),
      setPalette: (palette) => changeGlobals({ palette }),
    },
    children,
  });
}

export function AppearanceDocsContainer(props: ComponentProps<typeof DocsContainer>) {
  const appearance = useSyncExternalStore(subscribe, getSnapshot);
  const mode = useResolvedMode(appearance.colorMode);
  const colors = palettes[appearance.palette][mode];
  const theme = create({
    base: mode,
    appBg: colors.background,
    appContentBg: colors.background,
    appBorderColor: colors.rule,
    textColor: colors.ink,
    textMutedColor: colors.muted,
    colorPrimary: colors.link,
    colorSecondary: colors.link,
    barBg: colors.surface,
    barTextColor: colors.ink,
    inputBg: colors.surface,
    inputTextColor: colors.ink,
    inputBorder: colors.rule,
  });

  return createElement(AppearanceBoundary, {
    appearance,
    children: createElement(DocsContainer, { ...props, theme }),
  });
}
