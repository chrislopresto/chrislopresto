import type { Meta, StoryObj } from '@storybook/react-vite';
import { Wordmark } from './wordmark';

const meta: Meta<typeof Wordmark> = {
  title: 'Primitives & Layout/Brand & Art/Wordmark',
  id: 'components-wordmark',
  component: Wordmark,
  tags: ['autodocs'],
  args: { variant: 'flat', layout: 'inline', discColor: 'palette' },
  argTypes: {
    discColor: { description: 'Follows the active palette by default. Orange and ink are explicit overrides.' },
  },
};

export default meta;
type Story = StoryObj<typeof Wordmark>;

export const Flat: Story = {};
export const OOnlyRegistration: Story = { args: { variant: 'o-registration' } };
export const FullNameRegistration: Story = { args: { variant: 'name-registration' } };
export const Hero: Story = {
  args: { variant: 'name-registration', layout: 'stacked', style: { fontSize: 'clamp(3rem, 10vw, 7rem)' } },
};
export const MatchText: Story = { args: { variant: 'flat', discColor: 'ink' } };
export const SignatureOrange: Story = { args: { discColor: 'orange' } };
