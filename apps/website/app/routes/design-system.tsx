import type { MetaFunction } from 'react-router';
import { SiteLink } from '../styles/page-transition';
import { SystemScales } from '../components/system-scales/system-scales';

export const meta: MetaFunction = () => [
  { title: 'Chris LoPresto | Design system' },
  { name: 'robots', content: 'noindex, nofollow' },
];

export default function DesignSystem() {
  return (
    <div>
      <SystemScales />
      <nav aria-label="Design resources" className="system-resource-links">
        <a href="/storybook/?path=/docs/foundations-system-scales--docs">Storybook docs ↗</a>
        <SiteLink to="/design-system/studies#wordmark-tuning">Wordmark positioning studies ↗</SiteLink>
      </nav>
    </div>
  );
}
