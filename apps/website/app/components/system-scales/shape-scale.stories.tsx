import type { Meta, StoryObj } from '@storybook/react-vite';
import { SystemScales, type SystemScaleSection } from './system-scales';

const meta: Meta<typeof SystemScales> = {
  title: 'Foundations/Borders and Radii',
  component: SystemScales,
  tags: ['autodocs'],
  args: { section: 'shape' },
  parameters: { docs: { page: () => <SystemScales section="shape" /> } },
};

export default meta;
type Story = StoryObj<{ section?: SystemScaleSection }>;
export const Tokens: Story = {};
