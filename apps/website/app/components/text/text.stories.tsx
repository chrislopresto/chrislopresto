import type { Meta, StoryObj } from '@storybook/react-vite';

import { chromaticModes as modes } from '../../../.storybook/color-modes';

import { TextScaleShowcase } from './text-scale-showcase';
import { SystemScales } from '../system-scales/system-scales';

type StoryComponent = { demoText?: string };

const meta: Meta<StoryComponent> = {
  title: 'Foundations/Typography',
  id: 'scales-text',
  tags: ['autodocs'],
  component: TextScaleShowcase,
  argTypes: {
    demoText: {
      type: 'string',
      name: 'Demo text',
    },
  },
  args: {
    demoText: 'I am a sensationalistic headline',
  },
  parameters: {
    chromatic: { modes },
    docs: { page: () => <SystemScales section="type" /> },
  },
};
export default meta;

type Story = StoryObj<StoryComponent>;

export const Showcase: Story = {
  args: {
    demoText: "Don't panic",
  },
};
