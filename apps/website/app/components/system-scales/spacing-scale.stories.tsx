import type { Meta, StoryObj } from '@storybook/react-vite';
import { SystemScales, type SystemScaleSection } from './system-scales';

const meta: Meta<typeof SystemScales> = {
  title: 'Foundations/Spacing',
  component: SystemScales,
  tags: ['autodocs'],
  args: { section: 'spacing' },
  parameters: { docs: { page: () => <SystemScales section="spacing" /> } },
};

export default meta;
type Story = StoryObj<{ section?: SystemScaleSection }>;
export const Tokens: Story = {};
