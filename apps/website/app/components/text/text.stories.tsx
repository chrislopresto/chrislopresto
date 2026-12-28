import type { Meta, StoryObj } from '@storybook/react-vite';

import { chromaticModes as modes } from '../../../.storybook/color-modes';

import { TextScaleShowcase } from './text-scale-showcase';

type StoryComponent = { demoText?: string };

const meta: Meta<StoryComponent> = {
  title: 'Primitives & Layout/Typography Playground',
  id: 'scales-text',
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
  },
};
export default meta;

type Story = StoryObj<StoryComponent>;

export const Showcase: Story = {
  args: {
    demoText: "Don't panic",
  },
};
