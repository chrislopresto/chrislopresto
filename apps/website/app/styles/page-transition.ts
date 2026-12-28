import { useLayoutEffect, useRef } from 'react';
import { useMotionPreference } from './motion-preference';
import { motionScale } from '../../theme/system-scales';

/** Animate only a committed path change, not hydration, hash jumps, search
 * filters, palette changes, or the sticky header. Keep the main landmark
 * mounted so router scroll restoration and focus behavior stay intact. */
export function usePageTransition(pathname: string) {
  const ref = useRef<HTMLElement>(null);
  const previousPath = useRef(pathname);
  const { motion } = useMotionPreference();

  useLayoutEffect(() => {
    const changed = previousPath.current !== pathname;
    previousPath.current = pathname;
    const main = ref.current;
    if (!changed || motion !== 'on' || !main?.animate) return;

    // Opacity changes paint only; no route snapshots, cloned content or
    // positioning/height animation that could disturb a deep-link landing.
    const animation = main.animate([{ opacity: 0.12 }, { opacity: 1 }], {
      id: 'site-page-enter',
      duration: Number.parseFloat(motionScale.page),
      easing: motionScale.pageEasing,
    });

    // Interrupt an in-flight transition if the visitor navigates quickly or
    // changes their motion preference (CSS cannot cancel a WAAPI animation).
    return () => animation.cancel();
  }, [pathname, motion]);

  return ref;
}
