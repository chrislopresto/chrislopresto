import type { Meta, StoryObj } from '@storybook/react-vite';
import { css } from '../../../../styled-system/css';
import { gear } from '../../content';
import { musicRootCss } from '../../theme';
import { GearRoster } from './gear-roster';

const meta: Meta<typeof GearRoster> = {
  title: 'Patterns & Music/Music/Gear Roster',
  id: 'music-gearroster',
  component: GearRoster,
  decorators: [
    (Story) => (
      <div className={css({ ...musicRootCss, maxWidth: '42rem', mx: 'auto', p: '4' })}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof GearRoster>;
export const Instruments: Story = { args: { groups: gear } };
