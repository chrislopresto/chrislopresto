import { SiteNavLink as NavLink } from '../styles/page-transition';

export const sitePages = [
  { label: 'Thoughts', to: '/thoughts' },
  { label: 'Music', to: '/music' },
  { label: 'Good Things', to: '/good-things' },
] as const;

export function SiteNavigation({ variant = 'compact' }: { variant?: 'compact' | 'hero' }) {
  return (
    <nav aria-label="Main navigation" className={`site-nav site-nav--${variant}`}>
      {sitePages.map(({ to, label }) => (
        <NavLink key={to} to={to}>
          <span>{label}</span>
          {variant === 'hero' && (
            <span aria-hidden="true" className="site-nav-arrow">
              ↗
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
