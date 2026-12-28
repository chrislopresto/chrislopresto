import type { Meta, StoryObj } from '@storybook/react-vite';

import { css } from '../../../../styled-system/css';
import { musicRootCss } from '../../theme';
import { MusicSection, SectionHeading, SectionNote, TippedPhoto } from './music-section';
import '../../music.css';
import earlyGigPhoto from '../../images/chris-lopresto-early-gig.jpg';

const meta: Meta<typeof MusicSection> = {
  title: 'Patterns & Music/Music/Music Section',
  id: 'music-musicsection',
  component: MusicSection,
  tags: ['autodocs'],
  // Music section specimens use the same semantic site palette.
  decorators: [
    (Story) => (
      <div className={css(musicRootCss)}>
        <Story />
      </div>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof MusicSection>;

export const Categories: Story = {
  render: () => (
    <>
      <MusicSection aria-label="Performances">
        <SectionHeading mark="broadcast">Performances</SectionHeading>
      </MusicSection>
      <MusicSection aria-label="Recordings">
        <SectionHeading mark="record">Recordings</SectionHeading>
        <SectionNote>Selected session work. Pick your player.</SectionNote>
      </MusicSection>
      <MusicSection aria-label="Gear">
        <SectionHeading mark="gear">Gear</SectionHeading>
      </MusicSection>
      <MusicSection aria-label="Photos">
        <SectionHeading mark="camera">Photos</SectionHeading>
      </MusicSection>
      <MusicSection aria-label="Contact">
        <SectionHeading mark="contact">Contact</SectionHeading>
      </MusicSection>
    </>
  ),
};

export const TippedInPhoto: Story = {
  render: () => (
    <MusicSection tone="paper" aria-label="Tipped-in photo">
      <div
        className={css({
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(16rem, 1fr))',
          gap: '3rem',
          paddingTop: '1.5rem',
        })}
      >
        <TippedPhoto
          src={earlyGigPhoto}
          alt="A 1970s Kodachrome photo of Chris LoPresto as a baby, reaching up to the keys of a mahogany upright piano"
          width={689}
          height={519}
          caption="Upright, sheet music, first residency."
          hand="started early."
        />
        <TippedPhoto
          src={earlyGigPhoto}
          alt="A 1970s Kodachrome photo of Chris LoPresto as a baby, reaching up to the keys of a mahogany upright piano"
          width={689}
          height={519}
          tilt="left"
          hand="field recording, no overdubs"
        />
      </div>
    </MusicSection>
  ),
};
