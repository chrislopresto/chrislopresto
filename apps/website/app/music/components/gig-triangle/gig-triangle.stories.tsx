import type { Meta, StoryObj } from '@storybook/react-vite';

import { css } from '../../../../styled-system/css';
import { musicRootCss } from '../../theme';
import { GigTriangle } from './gig-triangle';

const meta: Meta<typeof GigTriangle> = {
  title: 'Patterns & Music/Music/Gig Triangle',
  id: 'music-gigtriangle',
  component: GigTriangle,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className={css(musicRootCss, { padding: '2.5rem', maxWidth: '30rem' })}>
        <Story />
      </div>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof GigTriangle>;

export const DotMatrix: Story = {
  render: () => <GigTriangle />,
};

export const WithCaption: Story = {
  name: 'Reduced motion',
  globals: { motion: 'reduced' },
  render: () => <GigTriangle />,
};
