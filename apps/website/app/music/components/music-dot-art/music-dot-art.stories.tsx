import type { Meta, StoryObj } from '@storybook/react-vite';
import { MusicDotArt, type MusicMarkKind } from './music-dot-art';
import { css } from '../../../../styled-system/css';
import { musicRootCss } from '../../theme';
import '../../music.css';

const kinds: MusicMarkKind[] = [
  'keyboard',
  'broadcast',
  'record',
  'gear',
  'technology',
  'background',
  'camera',
  'contact',
  'cassette',
];

const meta = {
  title: 'Primitives & Layout/Brand & Art/Music Dot Art',
  id: 'foundations-art-music-dot-art',
  component: MusicDotArt,
  tags: ['autodocs'],
  args: { kind: 'keyboard', decorative: false },
  argTypes: { kind: { options: kinds, control: 'select' } },
  decorators: [
    (Story) => (
      <div className={css(musicRootCss)}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof MusicDotArt>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Example: Story = {};

export const Catalog: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(8rem, 1fr))',
        gap: 'var(--site-spacing-md)',
        alignItems: 'start',
      }}
    >
      {kinds.map((kind) => (
        <figure
          key={kind}
          style={{
            margin: 0,
            display: 'grid',
            justifyItems: 'center',
            gap: 'var(--site-spacing-sm)',
            gridColumn: kind === 'keyboard' ? '1 / -1' : undefined,
          }}
        >
          <MusicDotArt kind={kind} />
          <figcaption>{kind}</figcaption>
        </figure>
      ))}
    </div>
  ),
};
