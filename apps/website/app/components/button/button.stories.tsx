import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './button';

const meta: Meta<typeof Button> = {
  title: 'Primitives & Layout/Button',
  id: 'components-button',
  component: Button,
  tags: ['autodocs'],
  args: { children: 'Show equipment' },
};
export default meta;
type Story = StoryObj<typeof Button>;

export const Primary: Story = {};
export const Disabled: Story = { args: { disabled: true } };
