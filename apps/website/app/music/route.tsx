import type { Route } from './+types/route';
import musicStylesheet from './music.css?url';
import { MusicPage } from './music-page';

const ORIGIN = 'https://chrislopresto.com';

export function loader({ request }: Route.LoaderArgs) {
  return { shareOrigin: new URL(request.url).origin };
}

export function meta({ data }: Route.MetaArgs) {
  const origin = data?.shareOrigin ?? ORIGIN;
  const title = 'Chris LoPresto | Music';
  const description = 'Session musician · keyboards / vocals';
  const image = `${origin}/share-music.jpg`;
  return [
    { title },
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:type', content: 'profile' },
    { property: 'og:url', content: `${ORIGIN}/music` },
    { property: 'og:image', content: image },
    { property: 'og:image:type', content: 'image/jpeg' },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    {
      property: 'og:image:alt',
      content: 'Chris LoPresto wordmark, Music, and Chris playing a Yamaha keyboard onstage',
    },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: image },
  ];
}

export const links: Route.LinksFunction = () => [{ rel: 'stylesheet', href: musicStylesheet }];

const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Chris LoPresto',
  jobTitle: 'Session Musician',
  url: `${ORIGIN}/music`,
  knowsAbout: ['Piano', 'Keyboards', 'Vocals', 'Synthesizers', 'Guitar', 'Bass', 'Flute', 'Music Direction'],
  sameAs: [
    'https://soundcloud.com/chrislopresto',
    'https://open.spotify.com/artist/1VUEj407wXYLBnAwms1o9f',
    'https://www.youtube.com/watch?v=gHvJZNAp8m0',
  ],
};

export default function Music() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
      <MusicPage />
    </>
  );
}
