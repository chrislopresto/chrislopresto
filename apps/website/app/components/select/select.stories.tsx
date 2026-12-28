import type { Meta, StoryObj } from '@storybook/react-vite';
import { Select } from './select';
import { chromaticModes as modes } from '../../../.storybook/color-modes';

const meta: Meta<typeof Select> = {
  title: 'Primitives & Layout/Select',
  id: 'components-select',
  component: Select,
  tags: ['autodocs'],
  parameters: { chromatic: { modes } },
};
export default meta;

type Story = StoryObj<typeof Select>;

const VoiceOptions = () => (
  <>
    <option value="first">First person</option>
    <option value="third">Third person</option>
  </>
);

export const Default: Story = {
  render: () => (
    <Select aria-label="Person" defaultValue="first">
      <VoiceOptions />
    </Select>
  ),
};

export const Inline: Story = {
  render: () => (
    <p>
      … in the{' '}
      <Select variant="inline" aria-label="Bio voice" defaultValue="first">
        <option value="first">1st</option>
        <option value="third">3rd</option>
      </Select>{' '}
      person
    </p>
  ),
};

export const Labeled: Story = {
  render: () => (
    <label
      htmlFor="storybook-bio-voice"
      style={{ display: 'grid', justifyItems: 'start', gap: 'var(--site-spacing-xs)' }}
    >
      Bio voice
      <Select id="storybook-bio-voice" defaultValue="first">
        <VoiceOptions />
      </Select>
    </label>
  ),
};

export const Disabled: Story = {
  render: () => (
    <label
      htmlFor="storybook-disabled-bio-voice"
      style={{ display: 'grid', justifyItems: 'start', gap: 'var(--site-spacing-xs)' }}
    >
      Bio voice
      <Select id="storybook-disabled-bio-voice" defaultValue="third" disabled>
        <VoiceOptions />
      </Select>
    </label>
  ),
};
