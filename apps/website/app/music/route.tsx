import type { Route } from './+types/route';
import musicStylesheet from './music.css?url';
import { MusicPage } from './music-page';
import { shareLoader, shareMetadata } from '../utilities/share-metadata';

export const loader = shareLoader;

export function meta({ data }: Route.MetaArgs) {
  return shareMetadata('music', data?.shareOrigin, data?.sharePalette);
}

export const links: Route.LinksFunction = () => [{ rel: 'stylesheet', href: musicStylesheet }];

export default function Music() {
  return <MusicPage />;
}
