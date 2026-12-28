import type { Meta, StoryObj } from '@storybook/react-vite';

import { NameLede } from './name-lede';

type StoryComponent = React.ComponentProps<typeof NameLede>;

const meta: Meta<StoryComponent> = {
  title: 'Primitives & Layout/Legacy Name Lede',
  id: 'components-name-lede',
  component: NameLede,
  tags: ['hideFromSidebar'],
};
export default meta;

type Story = StoryObj<StoryComponent>;

export const Example: Story = {
  render: () => <NameLede />,
};
