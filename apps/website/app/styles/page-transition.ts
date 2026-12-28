import { useEffect, useLayoutEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { useMotionPreference } from './motion-preference';
import { motionScale } from '../../theme/system-scales';

const HANDOFF_OPACITY = 0.55;
const directLinkSelector = 'a[data-discover]:is(main a, .site-global-header a, .site-breadcrumb a)';

/** A two-part paint-only handoff for normal internal links. Fade the old
 * page before navigation, keep that paint until the router commits, and
 * reveal the destination from the same opacity. This works in WebKit
 * without taking snapshots or moving the sticky navigation. */
export function usePageTransition(pathname: string) {
  const ref = useRef<HTMLElement>(null);
  const previousPath = useRef(pathname);
  const animationRef = useRef<Animation | null>(null);
  const pendingTimer = useRef<number | undefined>(undefined);
  const navigate = useNavigate();
  const { motion } = useMotionPreference();

  useLayoutEffect(() => {
    const changed = previousPath.current !== pathname;
    previousPath.current = pathname;
    const main = ref.current;
    animationRef.current?.cancel();
    animationRef.current = null;
    window.clearTimeout(pendingTimer.current);
    pendingTimer.current = undefined;
    if (!changed || motion !== 'on' || !main?.animate || document.documentElement.dataset.drawerRouteHandoff) return;

    const animation = main.animate([{ opacity: HANDOFF_OPACITY }, { opacity: 1 }], {
      id: 'site-page-enter',
      duration: Number.parseFloat(motionScale.page),
      easing: motionScale.pageEasing,
      fill: 'both',
    });
    animation.currentTime = 0;
    animationRef.current = animation;
    animation.onfinish = () => {
      if (animationRef.current === animation) animationRef.current = null;
      animation.cancel();
    };

    return () => animation.cancel();
  }, [pathname, motion]);

  useEffect(() => {
    if (motion !== 'on') return;
    function onClick(event: MouseEvent) {
      // Do not intercept modified clicks, native/external links, same-page
      // jumps or overlay navigation. React Router's Link marks discoverable
      // routes; prevent its default navigation only for these links.
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      const anchor =
        event.target instanceof Element ? event.target.closest<HTMLAnchorElement>(directLinkSelector) : null;
      const main = ref.current;
      if (!anchor || !main?.animate || (anchor.target && anchor.target !== '_self') || anchor.hasAttribute('download'))
        return;
      const destination = new URL(anchor.href, window.location.href);
      if (destination.origin !== location.origin || destination.pathname === location.pathname) return;
      if (document.documentElement.dataset.drawerRouteHandoff || document.querySelector('.site-menu-popup[data-open]'))
        return;
      event.preventDefault();
      const opacity = Number(getComputedStyle(main).opacity);
      animationRef.current?.cancel();
      window.clearTimeout(pendingTimer.current);
      const animation = main.animate([{ opacity: Math.max(HANDOFF_OPACITY, opacity) }, { opacity: HANDOFF_OPACITY }], {
        id: 'site-page-exit',
        duration: Number.parseFloat(motionScale.pageExit),
        easing: 'ease-out',
        fill: 'both',
      });
      animation.currentTime = 0;
      animationRef.current = animation;
      // A short, bounded exit gives touch users immediate feedback; the
      // route commit owns the entrance, never a second independent timer.
      pendingTimer.current = window.setTimeout(() => {
        pendingTimer.current = undefined;
        void navigate(destination.pathname + destination.search + destination.hash);
      }, Number.parseFloat(motionScale.pageExit));
    }
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [motion, navigate]);

  return ref;
}
