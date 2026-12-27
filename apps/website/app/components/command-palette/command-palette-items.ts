import { href } from 'react-router';
import { RiTwitterXFill, RiGithubFill, RiLinkedinBoxFill, RiBlueskyFill } from '@remixicon/react';
import type { DotIconName } from '../dot-icon/dot-icon';
export type PageItem = {
  label: string;
  path: string;
  icon: DotIconName;
  keywords?: string[];
  external?: boolean;
};

export type SocialItem = {
  label: string;
  url: string;
  icon: typeof RiTwitterXFill;
};

export const pages: PageItem[] = [
  { label: 'Home', path: href('/'), icon: 'home' },
  { label: 'Good Things', path: href('/good-things'), icon: 'heart', keywords: ['appreciate', 'favorites'] },
  {
    label: 'Music',
    path: href('/music'),
    icon: 'music',
    keywords: ['session', 'piano', 'keys', 'gigs', 'liner notes'],
  },
  { label: 'Thoughts', path: href('/thoughts'), icon: 'thoughts' },
  { label: 'Contact', path: href('/contact'), icon: 'envelope', keywords: ['email', 'booking', 'get in touch'] },
  {
    label: 'Hot Swapping Our Rails Front End in Secret',
    path: href('/thoughts/hot-swapping-our-rails-front-end-in-secret'),
    icon: 'presentation',
    keywords: ['railsconf', 'betterment'],
  },
  {
    label: 'Living Style Guide Driven Development',
    path: href('/thoughts/living-style-guide-driven-development'),
    icon: 'presentation',
    keywords: ['emberconf', 'ember'],
  },
  {
    label: 'Storybook',
    path: '/storybook',
    icon: 'book',
    keywords: ['components', 'design system'],
    external: true,
  },
];

export type ColorModeValue = 'light' | 'dark' | 'system';

export type ColorModeItem = {
  label: string;
  value: ColorModeValue;
  icon: DotIconName;
  keywords?: string[];
};

export const colorModes: ColorModeItem[] = [
  { label: 'Light', value: 'light', icon: 'sun', keywords: ['theme', 'color', 'mode'] },
  { label: 'Dark', value: 'dark', icon: 'moon', keywords: ['theme', 'color', 'mode'] },
  {
    label: 'System',
    value: 'system',
    icon: 'system',
    keywords: ['theme', 'color', 'mode', 'match', 'auto'],
  },
];

export const socials: SocialItem[] = [
  { label: 'Twitter / X', url: 'https://twitter.com/chrislopresto', icon: RiTwitterXFill },
  { label: 'GitHub', url: 'https://github.com/chrislopresto', icon: RiGithubFill },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/chrislopresto', icon: RiLinkedinBoxFill },
  { label: 'Bluesky', url: 'https://bsky.app/profile/chrislopresto.bsky.social', icon: RiBlueskyFill },
];
