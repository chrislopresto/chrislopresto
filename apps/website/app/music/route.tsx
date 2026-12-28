import type { Route } from './+types/route';
import musicStylesheet from './music.css?url';
import { MusicPage } from './music-page';
import { shareLoader, shareMetadata } from '../utilities/share-metadata';

const ORIGIN = 'https://chrislopresto.com';

export const loader = shareLoader;

export function meta({ data }: Route.MetaArgs) {
  return shareMetadata('music', data?.shareOrigin, data?.sharePalette);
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
