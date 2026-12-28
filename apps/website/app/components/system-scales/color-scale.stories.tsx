import type { Meta, StoryObj } from '@storybook/react-vite';
import { SystemScales, type SystemScaleSection } from './system-scales';

const meta: Meta<typeof SystemScales> = {
  title: 'Foundations/Color',
  component: SystemScales,
  tags: ['autodocs'],
  args: { section: 'color' },
  parameters: { docs: { page: () => <SystemScales section="color" /> } },
};

export default meta;
type Story = StoryObj<{ section?: SystemScaleSection }>;
export const Tokens: Story = {};
