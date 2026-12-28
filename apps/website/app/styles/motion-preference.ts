import { atomWithStorage } from 'jotai/utils';
import { useAtom } from 'jotai';
import { useEffect, useSyncExternalStore } from 'react';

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
  const [storedPreference, setMotionPreference] = useAtom(motionPreferenceAtom);
  const preference = motionPreferences.includes(storedPreference) ? storedPreference : 'system';
  const systemMotion = useSyncExternalStore<ResolvedMotion | undefined>(subscribe, getSystemMotion, () => undefined);
  const motion = preference === 'system' ? systemMotion : preference;

  useEffect(() => {
    if (motion) document.documentElement.setAttribute('data-motion', motion);
  }, [motion]);

  return { motion, motionPreference: preference, setMotionPreference };
}
