import type { Meta, StoryObj } from '@storybook/react-vite';

import { VisuallyHidden } from './visually-hidden';
import { DotIcon } from '../dot-icon/dot-icon';

type StoryComponent = React.ComponentProps<typeof VisuallyHidden>;

const meta: Meta<StoryComponent> = {
  title: 'Primitives & Layout/Visually Hidden',
  id: 'components-visually-hidden',
  component: VisuallyHidden,
  tags: ['autodocs'],
};
export default meta;

type Story = StoryObj<StoryComponent>;

export const Example: Story = {
  render: () => (
    <button type="button" className="site-menu-icon">
      <DotIcon name="menu" size={24} />
      <VisuallyHidden>Open menu</VisuallyHidden>
    </button>
  ),
};
