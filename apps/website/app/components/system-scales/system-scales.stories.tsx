import type { Meta, StoryObj } from '@storybook/react-vite';
import { SystemScales } from './system-scales';

const meta: Meta<typeof SystemScales> = {
  title: 'Foundations/System Scales',
  component: SystemScales,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: { page: () => <SystemScales /> },
  },
};

export default meta;
type Story = StoryObj<typeof SystemScales>;
export const Scales: Story = {};
