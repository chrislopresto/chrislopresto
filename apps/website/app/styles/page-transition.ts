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
    // When the drawer selected a different page, its solid panel is the
    // transition. Running a second fade beneath it would flash the new page.
    if (!changed || motion !== 'on' || !main?.animate || document.documentElement.dataset.drawerRouteHandoff) return;

    // Keep the new content substantially opaque from its very first paint.
    // No route snapshots (including video), blank frame, position or height
    // animation that could disturb a direct-link landing.
    const animation = main.animate([{ opacity: 0.88 }, { opacity: 1 }], {
      id: 'site-page-enter',
      duration: Number.parseFloat(motionScale.page),
      easing: motionScale.pageEasing,
      fill: 'both',
    });
    animation.currentTime = 0;
    animation.onfinish = () => animation.cancel();

    // Interrupt an in-flight transition if the visitor navigates quickly or
    // changes their motion preference (CSS cannot cancel a WAAPI animation).
    return () => animation.cancel();
  }, [pathname, motion]);

  return ref;
}
