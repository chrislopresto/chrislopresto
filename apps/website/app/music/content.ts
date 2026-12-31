export type VideoContent = {
  provider: 'youtube' | 'vimeo';
  id: string;
  /** Start playback here (seconds) — YouTube only */
  startSeconds?: number;
  reelTag: string;
  title: string;
  caption: string;
  quote?: { text: string; speaker: string };
  /** Poster image URL — imported asset for Vimeo, i.ytimg.com for YouTube */
  posterSrc: string;
  posterAlt: string;
  aspectRatio: '16 / 9' | '4 / 3';
};

export type StreamingRelease = {
  no: string;
  id?: string;
  title: string;
  role: string;
  memo: string;
  /** Optional rich memo with inline links; falls back to `memo` when absent. */
  memoParts?: Array<string | { text: string; href: string }>;
  kind: 'track' | 'album';
  spotifyId: string;
  appleMusicAlbumId: string;
  appleMusicTrackId?: string;
  quote?: { text: string; speaker: string; source: string };
  /** Initials shown on the vinyl label */
  label: string;
  labelVariant: 'mustard' | 'red' | 'olive';
};

export type SoundcloudTrack = {
  no: string;
  title: string;
  role: string;
  memo: string;
  soundcloudTrackId: string;
};

export type GalleryPhoto = {
  src: string;
  alt: string;
  /** Intrinsic pixel dimensions — set so the browser reserves space (no layout shift). */
  width: number;
  height: number;
  /** Typed caption printed on the photo mount. */
  caption: string;
  /** Optional handwritten aside, set in the Caveat pencil hand. Leave off for a quiet print. */
  hand?: string;
  /** Which way the print is tipped in. Alternates by default; set to override. */
  tilt?: 'left' | 'right';
};

export type ContactParts = {
  email: { user: string; domain: string; tld: string };
  phone: { country: string; area: string; prefix: string; line: string };
};

const youtubePoster = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

import vimeoBreadAndButterPoster from './images/vimeo-kimmel-bread-and-butter-poster.jpg';
import vimeoNinetyNineProblemsPoster from './images/vimeo-kimmel-99-problems-poster.jpg';

import galleryPaintedPiano from './images/chris-lopresto-la-vibes.jpg';
import galleryFestival from './images/chris-lopresto-festival.jpg';
import galleryRedWash from './images/chris-lopresto-stage-rig.jpg';
import gallerySynth from './images/chris-lopresto-electro-vibes.jpg';
import galleryWorldCafe from './images/chris-lopresto-delaware-vibes.jpg';
import gallerySoundcheck from './images/chris-lopresto-sound-check-rig.jpg';
import gallerySpotlight from './images/chris-lopresto-stage-frontlit.jpg';
import galleryXFactor from './images/chris-lopresto-x-factor.jpg';
import galleryHeadshot from './images/chris-lopresto-headshot.jpg';

export const flagshipVideo: VideoContent = {
  provider: 'youtube',
  id: 'gHvJZNAp8m0',
  reelTag: 'Reel A1 · Flagship',
  title: 'Hugo — Bread and Butter · Live on Letterman',
  caption: 'Late Show with David Letterman performance with Roc Nation / Epic Records recording artist Hugo.',
  quote: { text: 'I like that!', speaker: 'Dave' },
  posterSrc: youtubePoster('gHvJZNAp8m0'),
  posterAlt: 'Hugo performing Bread and Butter on the Late Show with David Letterman',
  aspectRatio: '16 / 9',
};

export const xFactorVideo: VideoContent = {
  provider: 'youtube',
  id: 'gygo52rk_n8',
  reelTag: 'X Factor',
  title: 'X Factor / US Season 1',
  caption: "Piano for male semifinalists at L.A. Reid's Hamptons home",
  posterSrc: youtubePoster('gygo52rk_n8'),
  posterAlt: 'Performance on X Factor / US Season 1',
  aspectRatio: '16 / 9',
};

export const lenaHallVideo: VideoContent = {
  provider: 'youtube',
  id: '9UvB1X_ku4w',
  reelTag: 'Lena Hall',
  title: 'Lena Hall — Somebody',
  caption: "One of my favorite Depeche Mode songs. Feinstein's/54 Below · New York City",
  posterSrc: youtubePoster('9UvB1X_ku4w'),
  posterAlt: 'Lena Hall performing Somebody at Feinstein’s/54 Below',
  aspectRatio: '16 / 9',
};

export const calebHawleyVideo: VideoContent = {
  provider: 'youtube',
  id: 'inBNf_YfmSM',
  reelTag: 'GIG',
  title: 'GIG with Caleb Hawley — Full Out',
  caption: '',
  posterSrc: youtubePoster('inBNf_YfmSM'),
  posterAlt: 'GIG with Caleb Hawley performing Full Out at Highline Ballroom',
  aspectRatio: '16 / 9',
};

export const reelVideos: VideoContent[] = [
  {
    provider: 'vimeo',
    id: '81288702',
    reelTag: 'A2 · ABC',
    title: 'Hugo — Bread and Butter — Jimmy Kimmel Live!',
    caption: 'Jimmy Kimmel Live! performance with Roc Nation / Epic Records recording artist Hugo.',
    posterSrc: vimeoBreadAndButterPoster,
    posterAlt: 'Jimmy Kimmel Live studio',
    aspectRatio: '4 / 3',
  },
  {
    provider: 'vimeo',
    id: '81288700',
    reelTag: 'A3 · ABC',
    title: 'Hugo — 99 Problems — Jimmy Kimmel Live!',
    caption: 'Jimmy Kimmel Live! performance with Roc Nation / Epic Records recording artist Hugo.',
    posterSrc: vimeoNinetyNineProblemsPoster,
    posterAlt: 'Hugo band on stage at Jimmy Kimmel Live',
    aspectRatio: '4 / 3',
  },
  {
    provider: 'youtube',
    id: 'eQT-dIrLnjU',
    reelTag: 'A4 · BK Shoot',
    title: 'Hugo — Mekong River Delta (music video shoot)',
    caption: 'Music video shoot with Roc Nation / Epic Records recording artist Hugo.',
    posterSrc: youtubePoster('eQT-dIrLnjU'),
    posterAlt: 'Hugo — Mekong River Delta music video shoot',
    aspectRatio: '16 / 9',
  },
  {
    provider: 'youtube',
    id: 'hu55FP2DB5g',
    reelTag: 'A5 · NYC',
    title: 'Hugo — “Rock & Roll Delight” at Rockwood Music Hall',
    caption: 'Residency at Rockwood Music Hall leading up to US tour with Hugo.',
    posterSrc: youtubePoster('hu55FP2DB5g'),
    posterAlt: 'Hugo performing Rock and Roll Delight at Rockwood Music Hall',
    aspectRatio: '16 / 9',
  },
  {
    provider: 'youtube',
    id: 'L-5vFTePPSc',
    startSeconds: 202,
    reelTag: 'A6 · From 3:22',
    title: 'Stephanie White & the Philth Harmonic — Trying to Dream for You',
    caption: 'Intimate, improvised, otherwise-acoustic performance with Stephanie White.',
    posterSrc: youtubePoster('L-5vFTePPSc'),
    posterAlt: 'Stephanie White and the Philth Harmonic performing Trying to Dream for You',
    aspectRatio: '16 / 9',
  },
];

export const streamingReleases: StreamingRelease[] = [
  {
    no: 'B1',
    title: 'Lena Hall — Somebody',
    role: 'piano',
    memo: 'Piano for Lena Hall covering Depeche Mode. One of my favorite singers to play with. One of my favorite bands.',
    kind: 'track',
    spotifyId: '06Qn0JHvLlAjciTyzXL4py',
    appleMusicAlbumId: '1506418468',
    appleMusicTrackId: '1506418472',
    label: 'LH',
    labelVariant: 'mustard',
  },
  {
    no: 'B2',
    title: 'Wes Hutchinson — All the Plans Have Changed',
    role: 'keys · bg vocals',
    memo: 'Keys and backing vocals for an excellent album Wes recorded in 2013.',
    kind: 'album',
    spotifyId: '4YOlNN5cgUApJ55XUsXr1C',
    appleMusicAlbumId: '1550803106',
    label: 'WH',
    labelVariant: 'red',
  },
  {
    no: 'B3',
    title: 'Dave Wanamaker — Shelter EP',
    role: 'keys · bg vocals',
    memo: 'Keys and backing vocals for an EP Dave recorded in Nashville in 2016.',
    kind: 'album',
    spotifyId: '2TZ8h5rme5cfAiDGRzCYwI',
    appleMusicAlbumId: '1141285022',
    label: 'DW',
    labelVariant: 'olive',
  },
  {
    no: 'B4',
    title: 'Mister Rogers & Me (2010) — soundtrack',
    role: 'writing · piano',
    memo: 'Several song starters I recorded overnight for the soundtrack for Mister Rogers & Me (2010), directed by Benjamin Wagner.',
    memoParts: [
      'Several song starters I recorded overnight for the soundtrack for ',
      { text: 'Mister Rogers & Me (2010) - IMDb', href: 'https://www.imdb.com/title/tt1543511/' },
      ', directed by Benjamin Wagner.',
    ],
    kind: 'album',
    spotifyId: '37QgjXfemQeNO5lz8HIrS8',
    appleMusicAlbumId: '511379572',
    label: 'MR',
    labelVariant: 'mustard',
  },
  {
    no: 'B5',
    id: 'recording-forever-young',
    title: 'Benjamin Wagner — Forever Young (2010)',
    role: 'piano',
    memo: 'I played piano on “You’ve Got a Friend” featuring Mai Bloomfield and on the title track, “Forever Young.”',
    kind: 'album',
    spotifyId: '0azw2EOZjPXnt5WUrqWV6I',
    appleMusicAlbumId: '395329016',
    label: 'BW',
    labelVariant: 'red',
    quote: {
      speaker: 'Benjamin Wagner',
      text: 'Chris LoPresto delivered a transcendent piano performance',
      source: 'https://www.benjaminwagner.com/2010/09/29/forever-young-benjamin-wagner/',
    },
  },
];

export const lenaHallPhotoCoverage = {
  title: 'Lena Hall · Feinstein’s/54 Below',
  date: 'Published December 1, 2015',
  credit: 'Stephen Sorokoff / BroadwayWorld',
  source:
    'https://www.broadwayworld.com/article/Photo-Coverage-Tony-Winner-Lena-Hall-Makes-Solo-Debut-at-Feinsteins54-Below-20151201',
  photos: [
    {
      title: 'Full-band performance · photo 10',
      href: 'https://cloudimages2.broadwayworld.com/upload11/1188574/tn-500_stephensorokoff-82.jpg',
    },
    {
      title: 'With Lena Hall at the piano · photo 13',
      href: 'https://cloudimages2.broadwayworld.com/upload11/1188574/tn-500_stephensorokoff-120.jpg',
    },
    {
      title: 'Curtain call · photo 15',
      href: 'https://cloudimages2.broadwayworld.com/upload11/1188574/tn-500_stephensorokoff-246.jpg',
    },
  ],
};

export const soundcloudTracks: SoundcloudTrack[] = [
  {
    no: '×1',
    title: 'Immediately',
    role: 'solo · c. 2010',
    memo: 'Track from an unreleased solo album recorded around 2010.',
    soundcloudTrackId: '29494640',
  },
  {
    no: '×2',
    title: '20251004',
    role: 'sketch · 2025-10-04',
    memo: 'One-take sketch to demo some video game soft synths I grabbed.',
    soundcloudTrackId: '2183084355',
  },
];

/**
 * The photo insert — candid prints tucked in the gatefold. Add or edit an
 * entry to add a photo; `caption` is the typed line and `hand` (optional) is
 * the pencil scrawl beneath it.
 */
export const galleryPhotos: GalleryPhoto[] = [
  {
    src: galleryPaintedPiano,
    alt: 'Chris LoPresto in sunglasses playing a hand-painted upright piano covered in op-art eyes and swirls',
    width: 1440,
    height: 1440,
    caption: 'Painted upright.',
    hand: 'Los Angeles, CA',
  },
  {
    src: galleryFestival,
    alt: 'View from behind the keyboard rig facing a large daytime festival crowd under palm trees',
    width: 720,
    height: 431,
    caption: 'Festival vibes.',
    hand: '101',
  },
  {
    src: galleryRedWash,
    alt: 'Chris LoPresto head down at the keys under a deep red stage wash',
    width: 1365,
    height: 2048,
    caption: 'A red rig',
  },
  {
    src: gallerySynth,
    alt: 'Close-up of two hands working a small synthesizer under deep red light',
    width: 1365,
    height: 2048,
    caption: 'Nord vibes',
  },
  {
    src: galleryWorldCafe,
    alt: 'Trio on stage at World Cafe Live in Wilmington — keys, upright bass, and acoustic guitar',
    width: 960,
    height: 539,
    caption: 'World Cafe Live',
    hand: 'Wilmington, DE',
  },
  {
    src: gallerySoundcheck,
    alt: 'Chris LoPresto in a beanie and scarf at a mic behind a keyboard and rack gear during soundcheck',
    width: 381,
    height: 381,
    caption: 'Soundcheck',
    hand: 'AC on',
  },
  {
    src: gallerySpotlight,
    alt: 'Chris LoPresto singing into a mic at the keys under a single hard side light',
    width: 400,
    height: 500,
    caption: 'One mic, one light.',
  },
  {
    src: galleryXFactor,
    alt: 'A singer performing to a mic on a sunny patio with a grand piano and two people seated, during an X Factor session',
    width: 380,
    height: 286,
    caption: 'X Factor Semifinalists',
    hand: 'Hamptons',
  },
  {
    src: galleryHeadshot,
    alt: 'Black-and-white self-portrait of Chris LoPresto in aviator sunglasses and a henley',
    width: 744,
    height: 841,
    caption: 'Checkpoint',
  },
];

export const tvCredits = [
  { show: 'Late Show with David Letterman', detail: 'Roc Nation / Epic Records recording artist Hugo' },
  { show: 'Jimmy Kimmel Live!', detail: 'Roc Nation / Epic Records recording artist Hugo' },
  { show: 'Hennessy Art Of Mixing / MTV Asia', detail: 'Roc Nation / Epic Records recording artist Hugo' },
  { show: 'X Factor / US Season 1', detail: xFactorVideo.caption },
  { show: 'CBS This Morning', detail: 'Independent recording artist Risa Binder' },
];

export const identityLines = [
  'Session musician.',
  'Songwriter.',
  'Recording artist.',
  'Music director.',
  'Band leader.',
];

export const rider = [
  { term: 'Instruments', detail: 'piano / keyboards / vocals / synths / guitars / bass / flute' },
  { term: 'Genres', detail: 'rock / pop / folk / jazz / latin / more' },
  { term: 'Contexts', detail: 'live / studio / touring / technology' },
];

export const techHighlights = [
  'Show computers, routing tracks, soft synths, clicks, sub-mixes, etc.',
  'Logic · MainStage · Reason · Ableton · Pro Tools',
  'Extensive software background.',
];

import gearPiano from './images/gear/shigeru-kawai-sk-3.webp';
import gearYC88 from './images/gear/yamaha-yc88.webp';
import gearMiniFreak from './images/gear/arturia-minifreak-49.webp';
import gearNordElectro from './images/gear/nord-electro-4.webp';
import gearLakland from './images/gear/lakland-dj-4.webp';
import gearTaylor from './images/gear/taylor-614ce.webp';
import gearNordLead from './images/gear/nord-lead-4.webp';
import gearRoland from './images/gear/roland-a-90ex.webp';
import gearKorg from './images/gear/korg-d1.webp';
import gearAkai from './images/gear/akai-advance-61.webp';
import gearMAudio from './images/gear/m-audio-axiom-pro-61.webp';
import gearMotif from './images/gear/yamaha-motif-xs8.webp';

export type GearArtKind = 'piano' | 'keyboard' | 'bass' | 'guitar' | 'past-keyboards';
export type GearImageCredit = { author: string; source?: string };
export type GearItem = { name: string; url: string; image: string; imageCredit?: GearImageCredit };

export type GearGroup = { kind: string; art: GearArtKind; items: GearItem[]; aside?: string };

export const gear: GearGroup[] = [
  {
    kind: 'Piano',
    art: 'piano',
    items: [{ name: 'Shigeru Kawai SK-3', url: 'https://kawaius.com/shigeru/models/sk-3', image: gearPiano }],
  },
  {
    kind: 'Keyboards',
    art: 'keyboard',
    items: [
      {
        name: 'Yamaha YC88',
        url: 'https://usa.yamaha.com/musical-instruments/keyboards/products/stagekeyboards/yc/',
        image: gearYC88,
        imageCredit: {
          author: 'Yamaha',
          source: 'https://usa.yamaha.com/musical-instruments/keyboards/products/stagekeyboards/yc/',
        },
      },
      {
        name: 'Arturia MiniFreak 49',
        url: 'https://www.arturia.com/products/hardware-synths/minifreak-49/overview',
        image: gearMiniFreak,
        imageCredit: {
          author: 'Arturia',
          source: 'https://www.arturia.com/products/hardware-synths/minifreak-49/overview',
        },
      },
      {
        name: 'Nord Electro 4',
        url: 'https://www.nordkeyboards.com/legacy-products/nord-electro-4/',
        image: gearNordElectro,
        imageCredit: {
          author: 'B&H product archive',
          source: 'https://www.bhphotovideo.com/c/product/909586-REG/nord_ne4_sw73_electro_4_sw73.html',
        },
      },
    ],
  },
  {
    kind: 'Bass',
    art: 'bass',
    items: [
      {
        name: 'Lakland DJ-4',
        url: 'https://www.lakland.com/product-category/basses/4-string-basses/',
        image: gearLakland,
        imageCredit: { author: 'Lakland', source: 'https://www.lakland.com/product/skyline-series-dj-4/' },
      },
    ],
  },
  {
    kind: 'Guitar',
    art: 'guitar',
    items: [
      {
        name: 'Taylor 614ce',
        url: 'https://www.taylorguitars.com/guitars/acoustic/614ce',
        image: gearTaylor,
        imageCredit: { author: 'Taylor', source: 'https://www.taylorguitars.com/guitars/acoustic/614ce' },
      },
    ],
  },
  {
    kind: 'Past keyboards',
    art: 'past-keyboards',
    items: [
      {
        name: 'Nord Lead 4',
        url: 'https://www.nordkeyboards.com/legacy-products/nord-lead-4/',
        image: gearNordLead,
        imageCredit: { author: 'Nord', source: 'https://www.nordkeyboards.com/legacy-products/nord-lead-4/' },
      },
      {
        name: 'Roland A-90EX',
        url: 'https://www.roland.com/us/products/a-90/',
        image: gearRoland,
        imageCredit: { author: 'Roland', source: 'https://www.roland.com/jp/products/A-90EX/' },
      },
      {
        name: 'Korg D1',
        url: 'https://www.korg.com/us/products/digitalpianos/d1/',
        image: gearKorg,
        imageCredit: { author: 'Korg', source: 'https://www.korg.com/us/products/digitalpianos/d1/' },
      },
      {
        name: 'Akai Advance 61 controller',
        url: 'https://www.akaipro.com/downloads-and-support/downloads/?product=Advance+61',
        image: gearAkai,
        imageCredit: {
          author: 'B&H product archive',
          source:
            'https://www.bhphotovideo.com/c/product/1140273-REG/akai_professional_advance_61_61_key_controller.html',
        },
      },
      {
        name: 'M-Audio Axiom Pro 61',
        url: 'https://www.m-audio.com/legacy/axiom-pro-61.html',
        image: gearMAudio,
        imageCredit: { author: 'M-Audio', source: 'https://www.m-audio.com/legacy/axiom-pro-61.html' },
      },
      {
        name: 'Yamaha MOTIF XS8',
        url: 'https://usa.yamaha.com/musical-instruments/keyboards/explore/synth-chronology/',
        image: gearMotif,
        imageCredit: {
          author: 'Yamaha',
          source: 'https://usa.yamaha.com/musical-instruments/keyboards/explore/synth-50th/history/chapter005.html',
        },
      },
    ],
    aside: '(no keytars, sadly)',
  },
];

export const education = {
  school: 'Mason Gross School of the Arts',
  university: 'Rutgers University',
  degrees: [
    { kind: 'Bachelor of Music', detail: 'Jazz Studies (piano)' },
    { kind: 'Bachelor of Science', detail: 'Computer Science' },
  ],
};

/**
 * Stored ONLY as parts — the joined email/phone strings must never appear
 * in source, SSR HTML, or the bundle. Assembled client-side after hydration.
 */
export const contactParts: ContactParts = {
  email: { user: 'chris', domain: 'chrislopresto', tld: 'com' },
  phone: { country: '1', area: '732', prefix: '470', line: '7796' },
};
