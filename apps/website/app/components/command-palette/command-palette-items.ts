import { href } from 'react-router';
import { RiTwitterXFill, RiGithubFill, RiLinkedinBoxFill, RiBlueskyFill } from '@remixicon/react';
import type { DotIconName } from '../dot-icon/dot-icon';
import {
  homeCategories,
  homeBioCategories,
  publishedThoughtsCategories,
  type CategoryItem,
} from '../category-navigation/category-navigation';
import { musicCategories } from '../../music/music-navigation';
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
  handle: string;
  category: 'work' | 'conversation';
};

export const pages: PageItem[] = [
  { label: 'Home', path: href('/'), icon: 'home' },
  {
    label: 'Music',
    path: href('/music'),
    icon: 'keyboard',
    keywords: ['session', 'piano', 'keys', 'gigs', 'liner notes'],
  },
  { label: 'Good Things', path: href('/good-things'), icon: 'heart', keywords: ['appreciate', 'favorites'] },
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

export type SectionItem = PageItem & {
  sectionId: string;
  parentLabel: string;
  sectionLabel: string;
};

// Labels carry their page context, so neither the homepage Music preview nor
// Contact on the music page competes with its standalone page.
function categoryCommands(
  path: string,
  parentLabel: string,
  categories: readonly CategoryItem[],
  aliases: Record<string, string[]>,
): SectionItem[] {
  return categories.map(({ id, label, icon }) => ({
    label: `${parentLabel} / ${label}`,
    parentLabel,
    sectionLabel: label,
    path,
    sectionId: id,
    icon,
    keywords: [`${parentLabel} / ${label}`, ...parentLabel.split(' / '), label, ...(aliases[id] ?? [])],
  }));
}
export const sections: SectionItem[] = [
  ...categoryCommands(href('/'), 'Home', homeCategories, {
    bio: ['about', 'biography', 'about Chris'],
    music: ['music preview', 'musician', 'session'],
    'good-things': ['favorites', 'appreciate', 'good things preview'],
    thoughts: ['writing', 'talks', 'thoughts preview'],
  }),
  ...categoryCommands(href('/'), 'Home / Bio', homeBioCategories, {
    software: ['engineering', 'career', 'tech', 'computer science', 'software bio'],
    'bio-music': ['musician', 'piano', 'keyboardist', 'music bio'],
    misc: ['misc', 'personal', 'family', 'fun facts', 'miscellaneous bio'],
  }),
  ...categoryCommands(href('/music'), 'Music', musicCategories, {
    performances: ['shows', 'gigs', 'live', 'television', 'TV', 'video', 'timeline'],
    recordings: ['albums', 'tracks', 'sessions', 'Spotify', 'Apple Music', 'discography'],
    gear: ['instruments', 'keyboard', 'synth', 'piano', 'rig', 'equipment'],
    technology: ['software', 'show computers', 'mixing', 'Logic', 'MainStage', 'Ableton', 'Pro Tools'],
    background: ['education', 'experience', 'Rutgers', 'Mason Gross', 'degrees'],
    photos: ['photography', 'pictures', 'gallery'],
    contact: ['booking', 'email', 'gig triangle', 'get in touch'],
  }),
  ...categoryCommands(href('/thoughts'), 'Thoughts', publishedThoughtsCategories, {
    talks: ['presentations', 'conferences', 'slides', 'transcripts', 'speaking'],
  }),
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
  {
    label: 'Twitter / X',
    url: 'https://twitter.com/chrislopresto',
    icon: RiTwitterXFill,
    handle: '@chrislopresto',
    category: 'conversation',
  },
  {
    label: 'GitHub',
    url: 'https://github.com/chrislopresto',
    icon: RiGithubFill,
    handle: '@chrislopresto',
    category: 'work',
  },
  {
    label: 'LinkedIn',
    url: 'https://www.linkedin.com/in/chrislopresto',
    icon: RiLinkedinBoxFill,
    handle: 'chrislopresto',
    category: 'work',
  },
  {
    label: 'Bluesky',
    url: 'https://bsky.app/profile/chrislopresto.bsky.social',
    icon: RiBlueskyFill,
    handle: '@chrislopresto.bsky.social',
    category: 'conversation',
  },
];
