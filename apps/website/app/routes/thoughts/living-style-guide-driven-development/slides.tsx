import type { MetaFunction } from 'react-router';
import { shareLoader, shareMetadata } from '../../../utilities/share-metadata';
import { RevealJsSlideDeck } from '../../../components/reveal-js-slide-deck/reveal-js-slide-deck';

export const loader = shareLoader;
export const meta: MetaFunction<typeof loader> = ({ data }) =>
  shareMetadata('emberSlides', data?.shareOrigin, data?.sharePalette);

export default function Index() {
  return (
    <RevealJsSlideDeck title="living-style-guide-driven-development" slug="living-style-guide-driven-development" />
  );
}
