import { atomWithStorage } from 'jotai/utils';
import { useAtom } from 'jotai';
import { useContext, useEffect, useSyncExternalStore } from 'react';
import { AppearancePreviewContext } from './appearance-preview-context';

export const MOTION_PREFERENCE_KEY = '@chrislopresto/website/motionPreference';
export const PREFERS_REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
export const motionPreferences = ['system', 'reduced', 'on'] as const;
export type MotionPreference = (typeof motionPreferences)[number];
type ResolvedMotion = 'reduced' | 'on';

const motionPreferenceAtom = atomWithStorage<MotionPreference>(MOTION_PREFERENCE_KEY, 'system', undefined, {
  getOnInit: true,
});

function subscribe(onChange: () => void) {
  const query = window.matchMedia(PREFERS_REDUCED_MOTION_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

function getSystemMotion(): ResolvedMotion {
  return window.matchMedia(PREFERS_REDUCED_MOTION_QUERY).matches ? 'reduced' : 'on';
}

export function useMotionPreference() {
  const preview = useContext(AppearancePreviewContext);
  const [storedPreference, setMotionPreference] = useAtom(motionPreferenceAtom);
  const preference =
    preview?.motionPreference ?? (motionPreferences.includes(storedPreference) ? storedPreference : 'system');
  const systemMotion = useSyncExternalStore<ResolvedMotion | undefined>(subscribe, getSystemMotion, () => undefined);
  const motion = preview?.motion ?? (preference === 'system' ? systemMotion : preference);

  useEffect(() => {
    if (!preview && motion) document.documentElement.setAttribute('data-motion', motion);
  }, [motion, preview]);

  return {
    motion,
    motionPreference: preference,
    setMotionPreference: preview?.setMotionPreference ?? setMotionPreference,
  };
}
