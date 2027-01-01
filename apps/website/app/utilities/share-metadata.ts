import type { MetaDescriptor } from 'react-router';
import { DEFAULT_PALETTE, parsePalette, type Palette } from '../styles/palette';

export const siteOrigin = 'https://chrislopresto.com';
export const shareVersion = 'v3';
const shareVersionFor = (image: string) => {
  if (image === 'home' || image === 'thoughts') return 'v6';
  if (image === 'music' || image === 'contact') return 'v4';
  return shareVersion;
};

export function shareImagePath(image: string, palette: Palette = DEFAULT_PALETTE) {
  return '/sharing/' + image + '-' + shareVersionFor(image) + '-' + palette + '.jpg';
}

type SharePage = {
  path: string;
  title: string;
  shareTitle?: string;
  description: string;
  image: string;
  imageAlt: string;
  type?: 'website' | 'profile';
};

const railsTitle = 'Hot Swapping Our Rails Front End in Secret';
const emberTitle = 'Living Style Guide Driven Development';
const railsPath = '/thoughts/hot-swapping-our-rails-front-end-in-secret';
const emberPath = '/thoughts/living-style-guide-driven-development';
const railsAlt = 'Chris LoPresto speaking at RailsConf 2018 and a slide from the Betterment rebranding talk';
const emberAlt = 'Chris LoPresto speaking at EmberConf 2016 and a slide about living style guides';

function talkPages(path: string, title: string, event: string, description: string, image: string, imageAlt: string) {
  return {
    overview: {
      path,
      title: 'Chris LoPresto | ' + title,
      shareTitle: title,
      description,
      image,
      imageAlt,
    },
    transcript: {
      path: path + '/transcript',
      title: 'Chris LoPresto | ' + title + ' | Transcript',
      shareTitle: title + ' · Transcript',
      description: 'Read the full transcript of Chris LoPresto’s ' + event + ' talk.',
      image,
      imageAlt,
    },
    slides: {
      path: path + '/slides',
      title: 'Chris LoPresto | ' + title + ' | Slides',
      shareTitle: title + ' · Slides',
      description: 'Explore the slides from Chris LoPresto’s ' + event + ' talk.',
      image,
      imageAlt,
    },
  };
}

const rails = talkPages(
  railsPath,
  railsTitle,
  'RailsConf 2018',
  'How Betterment launched a new brand and replaced its responsive front end in eight weeks. RailsConf 2018.',
  'rails-conf',
  railsAlt,
);
const ember = talkPages(
  emberPath,
  emberTitle,
  'EmberConf 2016',
  'Building a living design system to simplify web design and shorten feedback cycles. EmberConf 2016.',
  'ember-conf',
  emberAlt,
);

export const sharePages = {
  home: {
    path: '/',
    title: 'Chris LoPresto | Engineering leader. Musician.',
    shareTitle: 'Chris LoPresto',
    description: 'Engineering leader. Musician.',
    image: 'home',
    imageAlt: 'Chris LoPresto wordmark and a portrait of Chris against an integrated palette background',
  },
  music: {
    path: '/music',
    title: 'Chris LoPresto | Music',
    description: 'Keyboards / vocals',
    image: 'music',
    imageAlt: 'Chris LoPresto wordmark over a dark panoramic photo of Chris performing at a Yamaha keyboard',
    type: 'profile',
  },
  goodThings: {
    path: '/good-things',
    title: 'Chris LoPresto | Good Things',
    shareTitle: 'Good Things | Chris LoPresto',
    description: 'A few good things I appreciate in life: food, books, music, places, gear, and more.',
    image: 'good-things',
    imageAlt: 'Print-inspired mosaic of favorite things including a watch, WALL-E, books, sneakers, and coffee',
  },
  thoughts: {
    path: '/thoughts',
    title: 'Chris LoPresto | Thoughts',
    shareTitle: 'Thoughts | Chris LoPresto',
    description:
      'Deep Thoughts. Allegedly. Conference talks, slides, and transcripts on software engineering and design systems.',
    image: 'thoughts',
    imageAlt: 'Chris LoPresto wordmark, portrait, and the tagline Deep Thoughts. Allegedly.',
  },
  contact: {
    path: '/contact',
    title: 'Chris LoPresto | Contact',
    description: 'Contact Chris LoPresto by email or phone. Humans only. Please no bots.',
    image: 'contact',
    imageAlt: 'Chris LoPresto wordmark, public email and phone, and human and crossed-out robot dot art',
  },
  railsTalk: rails.overview,
  railsTranscript: rails.transcript,
  railsSlides: rails.slides,
  emberTalk: ember.overview,
  emberTranscript: ember.transcript,
  emberSlides: ember.slides,
} satisfies Record<string, SharePage>;

const person = {
  '@type': 'Person',
  '@id': siteOrigin + '/#person',
  name: 'Chris LoPresto',
  url: siteOrigin + '/',
  jobTitle: ['Engineering Leader', 'Musician'],
  worksFor: { '@type': 'Organization', name: 'Betterment', url: 'https://www.betterment.com/' },
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'Rutgers University', url: 'https://www.rutgers.edu/' },
  knowsAbout: ['Software Engineering', 'Piano', 'Keyboards', 'Vocals', 'Synthesizers', 'Music Direction'],
  sameAs: [
    'https://www.linkedin.com/in/chrislopresto',
    'https://github.com/chrislopresto',
    'https://twitter.com/chrislopresto',
    'https://bsky.app/profile/chrislopresto.bsky.social',
    'https://soundcloud.com/chrislopresto',
    'https://open.spotify.com/artist/1VUEj407wXYLBnAwms1o9f',
  ],
};

function structuredDataFor(key: keyof typeof sharePages, page: SharePage): MetaDescriptor[] {
  const url = new URL(page.path, siteOrigin).href;
  const personReference = { '@id': person['@id'] };
  if (key === 'home' || key === 'music') {
    return [
      {
        'script:ld+json': {
          '@context': 'https://schema.org',
          '@graph': [
            person,
            {
              '@type': key === 'home' ? 'ProfilePage' : 'WebPage',
              '@id': url + '#webpage',
              url,
              name: page.title,
              description: page.description,
              mainEntity: personReference,
            },
          ],
        },
      },
    ];
  }
  if (!page.path.startsWith('/thoughts/')) return [];

  const talk = key.startsWith('rails') ? rails.overview : ember.overview;
  const talkUrl = new URL(talk.path, siteOrigin).href;
  const isTranscript = page.path.endsWith('/transcript');
  const isSlides = page.path.endsWith('/slides');
  const title = page.shareTitle ?? page.title;
  const work = {
    '@type': isTranscript ? 'Article' : isSlides ? 'PresentationDigitalDocument' : 'CreativeWork',
    '@id': url + '#work',
    url,
    name: title,
    description: page.description,
    author: personReference,
    image: new URL(shareImagePath(page.image), siteOrigin).href,
    ...(isTranscript ? { headline: title, isBasedOn: talkUrl } : {}),
    ...(isSlides ? { isBasedOn: talkUrl } : {}),
  };
  // The standalone slide decks don't display the site's breadcrumb navigation.
  const breadcrumbItems = [
    { name: 'Thoughts', item: siteOrigin + '/thoughts' },
    { name: 'Talks', item: siteOrigin + '/thoughts#talks' },
    { name: talk.shareTitle, item: talkUrl },
    ...(isTranscript ? [{ name: 'Transcript', item: url }] : []),
  ];
  return [
    {
      'script:ld+json': {
        '@context': 'https://schema.org',
        '@graph': [
          person,
          work,
          ...(isSlides
            ? []
            : [
                {
                  '@type': 'BreadcrumbList',
                  itemListElement: breadcrumbItems.map((item, index) => ({
                    '@type': 'ListItem',
                    position: index + 1,
                    ...item,
                  })),
                },
              ]),
        ],
      },
    },
  ];
}

// The image host follows the request so a preview’s crawler can see its new
// artwork. Canonical stays clean; explicit palette OG URLs retain the palette
// to give crawlers distinct cache identities.
export function shareLoader({ request }: { request: Request }) {
  const url = new URL(request.url);
  const sharePalette = parsePalette(url.searchParams.get('palette'));
  return { shareOrigin: url.origin, sharePalette };
}

export function shareMetadata(key: keyof typeof sharePages, origin = siteOrigin, palette?: Palette): MetaDescriptor[] {
  const page: SharePage = sharePages[key];
  const title = page.shareTitle ?? page.title;
  const image = new URL(shareImagePath(page.image, palette), origin).href;
  const socialUrl = new URL(page.path, siteOrigin);
  if (palette) socialUrl.searchParams.set('palette', palette);
  return [
    { title: page.title },
    { name: 'description', content: page.description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: page.description },
    { property: 'og:type', content: page.type ?? 'website' },
    { property: 'og:site_name', content: 'Chris LoPresto' },
    { property: 'og:locale', content: 'en_US' },
    { property: 'og:url', content: socialUrl.href },
    { property: 'og:image', content: image },
    { property: 'og:image:type', content: 'image/jpeg' },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { property: 'og:image:alt', content: page.imageAlt },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: page.description },
    { name: 'twitter:image', content: image },
    { name: 'twitter:image:alt', content: page.imageAlt },
    ...structuredDataFor(key, page),
  ];
}
