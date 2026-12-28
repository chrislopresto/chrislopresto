const siteOrigin = 'https://chrislopresto.com';
const shareVersion = 'v2';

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

function talkPages(
  path: string,
  title: string,
  event: string,
  description: string,
  image: string,
  imageAlt: string,
) {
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
    imageAlt: 'Chris LoPresto wordmark and dot-matrix artwork of Chris’s headshot',
  },
  music: {
    path: '/music',
    title: 'Chris LoPresto | Music',
    description: 'Session musician · keyboards / vocals',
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
    description: 'Conference talks, slides, and transcripts on software engineering and design systems.',
    image: 'thoughts',
    imageAlt: 'Chris LoPresto wordmark and a composition of photos and slides from his conference talks',
  },
  contact: {
    path: '/contact',
    title: 'Chris LoPresto | Contact',
    description: 'Contact Chris LoPresto by email or phone. Humans only. Please no bots.',
    image: 'contact',
    imageAlt: 'Chris LoPresto wordmark, Contact, and a dot-matrix envelope',
  },
  railsTalk: rails.overview,
  railsTranscript: rails.transcript,
  railsSlides: rails.slides,
  emberTalk: ember.overview,
  emberTranscript: ember.transcript,
  emberSlides: ember.slides,
} satisfies Record<string, SharePage>;

// The image host follows the request so a preview’s crawler can see its new
// artwork. Canonical and og:url always refer to the production page.
export function shareLoader({ request }: { request: Request }) {
  return { shareOrigin: new URL(request.url).origin };
}

export function shareMetadata(key: keyof typeof sharePages, origin = siteOrigin) {
  const page: SharePage = sharePages[key];
  const title = page.shareTitle ?? page.title;
  const image = new URL('/sharing/' + page.image + '-' + shareVersion + '.jpg', origin).href;
  return [
    { title: page.title },
    { name: 'description', content: page.description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: page.description },
    { property: 'og:type', content: page.type ?? 'website' },
    { property: 'og:site_name', content: 'Chris LoPresto' },
    { property: 'og:locale', content: 'en_US' },
    { property: 'og:url', content: new URL(page.path, siteOrigin).href },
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
  ];
}
