import type { Meta, StoryObj } from '@storybook/react-vite';
import { Select } from './select';
import { chromaticModes as modes } from '../../../.storybook/color-modes';

const meta: Meta<typeof Select> = {
  title: 'Components/Select',
  component: Select,
  tags: ['autodocs'],
  parameters: { chromatic: { modes } },
};
export default meta;

type Story = StoryObj<typeof Select>;

export const Default: Story = {
  render: () => (
    <Select aria-label="Person" defaultValue="first">
      <option value="first">First person</option>
      <option value="third">Third person</option>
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
