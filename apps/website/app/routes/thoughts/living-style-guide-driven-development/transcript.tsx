import type { MetaFunction } from 'react-router';
import { shareLoader, shareMetadata } from '../../../utilities/share-metadata';
import Transcript from '../../../talks/living-style-guide-driven-development.transcript.mdx';
import { TranscriptStyler } from '../../../components/transcript-styler/transcript-styler';

export const loader = shareLoader;
export const meta: MetaFunction<typeof loader> = ({ data }) =>
  shareMetadata('emberTranscript', data?.shareOrigin, data?.sharePalette);

export default function Index() {
  return (
    <TranscriptStyler>
      <Transcript />
    </TranscriptStyler>
  );
}
