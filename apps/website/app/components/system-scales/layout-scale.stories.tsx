import type { Meta, StoryObj } from '@storybook/react-vite';
import { SystemScales, type SystemScaleSection } from './system-scales';

const meta: Meta<typeof SystemScales> = {
  title: 'Foundations/Sizing and Layout',
  component: SystemScales,
  tags: ['autodocs'],
  args: { section: 'layout' },
  parameters: { docs: { page: () => <SystemScales section="layout" /> } },
};

export default meta;
type Story = StoryObj<{ section?: SystemScaleSection }>;
export const Tokens: Story = {};
