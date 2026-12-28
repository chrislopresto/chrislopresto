import type { Meta, StoryObj } from '@storybook/react-vite';
import { SystemScales, type SystemScaleSection } from './system-scales';

const meta: Meta<typeof SystemScales> = {
  title: 'Foundations/Layers and Elevation',
  component: SystemScales,
  tags: ['autodocs'],
  args: { section: 'layers' },
  parameters: { docs: { page: () => <SystemScales section="layers" /> } },
};

export default meta;
type Story = StoryObj<{ section?: SystemScaleSection }>;
export const Tokens: Story = {};
