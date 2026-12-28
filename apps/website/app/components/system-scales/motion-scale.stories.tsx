import type { Meta, StoryObj } from '@storybook/react-vite';
import { SystemScales, type SystemScaleSection } from './system-scales';

const meta: Meta<typeof SystemScales> = {
  title: 'Foundations/Motion and Animation',
  component: SystemScales,
  tags: ['autodocs'],
  args: { section: 'motion' },
  parameters: { docs: { page: () => <SystemScales section="motion" /> } },
};

export default meta;
type Story = StoryObj<{ section?: SystemScaleSection }>;
export const Tokens: Story = {};
