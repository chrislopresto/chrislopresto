import { css } from '../../styled-system/css';
import type { SystemStyleObject } from '../../styled-system/types';

/**
 * Musical liner-note components inherit the site palette, type and spacing.
 * Aliases keep isolated stories usable and allow themed panels without
 * replacing the shared site chrome or persisted appearance settings.
 */
export const musicVars: SystemStyleObject = {
  '--music-paper': 'var(--site-background, #E5F8F0)',
  '--music-paper-deep': 'var(--site-surface, #BFECD7)',
  '--music-paper-lift': 'var(--site-background, #E5F8F0)',
  '--music-ink': 'var(--site-ink, #153933)',
  '--music-ink-soft': 'var(--site-muted, #385B53)',
  '--music-mahogany': 'var(--site-link, #005D58)',
  '--music-rule': 'var(--site-rule, #96C9BB)',
  '--music-mustard': 'var(--site-link, #005D58)',
  '--music-red': 'var(--site-link, #005D58)',
  '--music-olive': 'var(--site-muted, #385B53)',
  '--music-inner': 'var(--site-surface, #BFECD7)',
  '--music-cream-dk': 'var(--site-ink, #153933)',
  '--music-cream-dim': 'var(--site-muted, #385B53)',
  '--music-accent': 'var(--site-accent, #FB7628)',
  '--music-accent-ink': 'var(--site-accent-ink, #23140B)',
  '--music-highlight': 'var(--site-highlight, #30C6C4)',
  '--music-highlight-ink': 'var(--site-highlight-ink, #121413)',
  '--music-font-display': 'var(--site-font-brand, Marvin Visions Big, sans-serif)',
  '--music-font-body': 'var(--site-font-sans, system-ui, sans-serif)',
  '--music-font-mono': 'ui-monospace, SFMono-Regular, Consolas, monospace',
  '--music-font-pencil': 'var(--site-font-sans, system-ui, sans-serif)',
};

export const displayType: SystemStyleObject = {
  fontFamily: 'var(--music-font-display)',
  fontWeight: 700,
  letterSpacing: '-.025em',
};

/** Root style shared by the route and standalone component stories. */
export const musicRootCss: SystemStyleObject = {
  ...musicVars,
  background: 'var(--music-paper)',
  color: 'var(--music-ink)',
  fontFamily: 'var(--music-font-body)',
  fontSize: 'var(--site-type-body, 1rem)',
  lineHeight: 1.55,
  minWidth: 0,
  '& :focus-visible': {
    outline: '2px solid var(--music-mahogany)',
    outlineOffset: '3px',
  },
};

/** Common content width; mobile gutters are already supplied by site-main. */
export const wrapCss: SystemStyleObject = {
  maxWidth: '68rem',
  marginInline: 'auto',
  minWidth: 0,
};

export const musicRootClassName = () => css(musicRootCss);
