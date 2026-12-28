import { forwardRef } from 'react';
import {
  Link as RouterLink,
  NavLink as RouterNavLink,
  useLocation,
  useResolvedPath,
  type LinkProps,
  type NavLinkProps,
  type To,
} from 'react-router';
import { useMotionPreference } from './motion-preference';

/** Let the router and compositor own a single transition around the actual
 * route commit and scroll restoration. Ordinary links (including same-page
 * sections, modified clicks and unsupported browsers) stay ordinary links.
 * The drawer keeps its own coordinated reveal instead. */
function useRouteTransition(to: To, reloadDocument?: boolean) {
  const current = useLocation();
  const destination = useResolvedPath(to);
  const { motion } = useMotionPreference();
  return (
    !reloadDocument &&
    motion === 'on' &&
    current.pathname !== destination.pathname &&
    typeof document !== 'undefined' &&
    typeof document.startViewTransition === 'function'
  );
}

export const SiteLink = forwardRef<HTMLAnchorElement, LinkProps>(function SiteLink(props, ref) {
  const transition = useRouteTransition(props.to, props.reloadDocument);
  return <RouterLink {...props} ref={ref} viewTransition={transition} />;
});

export const SiteNavLink = forwardRef<HTMLAnchorElement, NavLinkProps>(function SiteNavLink(props, ref) {
  const transition = useRouteTransition(props.to, props.reloadDocument);
  return <RouterNavLink {...props} ref={ref} viewTransition={transition} />;
});
