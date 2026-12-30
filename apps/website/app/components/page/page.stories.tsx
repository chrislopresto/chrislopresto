import type { Meta, StoryObj } from '@storybook/react-vite';
import { Page } from './page';

const meta: Meta<typeof Page> = {
  title: 'Primitives & Layout/Page',
  id: 'components-page',
  component: Page,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof Page>;

export const Example: Story = {
  render: () => (
    <Page>
      <Page.Header compact title="Thoughts">
        <p>Conference talks</p>
      </Page.Header>
      <Page.Section>
        <p>Living Style Guide Driven Development</p>
      </Page.Section>
    </Page>
  ),
};
