import type { Meta, StoryObj } from '@storybook/react-vite';
import { AnimationToggle } from './animation-toggle';

const meta: Meta<typeof AnimationToggle> = {
  title: 'Primitives & Layout/Animation Toggle',
  id: 'components-animation-toggle',
  component: AnimationToggle,
  tags: ['autodocs'],
  args: { paused: false, onToggle: () => undefined },
};

export default meta;
type Story = StoryObj<typeof AnimationToggle>;

export const Playing: Story = {};
export const Paused: Story = { args: { paused: true } };
