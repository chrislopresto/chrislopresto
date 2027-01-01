import type { Meta, StoryObj } from '@storybook/react-vite';
import { AppearanceControls, AppearanceDisclosure } from './appearance-controls';
import { chromaticModes } from '../../.storybook/color-modes';

const meta = {
  title: 'Navigation/Appearance Controls',
  component: AppearanceControls,
  tags: ['autodocs'],
  parameters: { chromatic: { modes: chromaticModes } },
} satisfies Meta<typeof AppearanceControls>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Compact: Story = {
  args: { presentation: 'compact' },
};

export const Labeled: Story = {
  args: { presentation: 'labeled' },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '24rem' }}>
        <Story />
      </div>
    ),
  ],
};

export const FooterDisclosure: Story = {
  render: () => (
    <div style={{ maxWidth: '29rem' }}>
      <AppearanceDisclosure />
    </div>
  ),
};

export const FooterDisclosureNarrow: Story = {
  render: () => (
    <div style={{ maxWidth: '18rem' }}>
      <AppearanceDisclosure />
    </div>
  ),
};
