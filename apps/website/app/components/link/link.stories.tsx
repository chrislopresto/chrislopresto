import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentProps } from 'react';
import { css } from '../../../styled-system/css';
import { Link } from './link';
import { NavLink } from 'react-router';
import { withRouter, reactRouterParameters } from 'storybook-addon-remix-react-router';
import { chromaticModes } from '../../../.storybook/color-modes';

type StoryComponent = ComponentProps<typeof Link> & { demoText?: string };

const meta: Meta<StoryComponent> = {
  title: 'Primitives & Layout/Link',
  id: 'components-link',
  component: Link,
  tags: ['autodocs'],
  parameters: { chromatic: { modes: chromaticModes } },
  render: ({ demoText, ...args }) => (
    <Link href="https://example.com" {...args}>
      {demoText}
    </Link>
  ),
  argTypes: {
    demoText: { type: 'string', name: 'Link text' },
  },
  args: {
    demoText: 'Read more',
  },
};
export default meta;
type Story = StoryObj<StoryComponent>;

export const Interactive: Story = {};

export const Showcase: Story = {
  render: ({ demoText }) => (
    <div className={css({ display: 'grid', gap: 'site.md', maxWidth: '32rem' })}>
      <div>
        <p className={css({ textStyle: 'deemphasized', color: 'muted', mb: 'site.xs' })}>Inline</p>
        <p>
          Selected talks and notes about software. <Link href="https://example.com">{demoText}</Link>
        </p>
      </div>
      <div className={css({ background: 'surface', p: 'site.md', borderRadius: 'site.subtle' })}>
        <p className={css({ textStyle: 'deemphasized', color: 'muted', mb: 'site.xs' })}>Surface</p>
        <Link href="https://example.com">{demoText}</Link>
      </div>
      <div>
        <p className={css({ textStyle: 'deemphasized', color: 'muted', mb: 'site.xs' })}>External</p>
        <Link href="https://example.com" rel="noopener noreferrer" target="_blank">
          Open website <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </div>
  ),
};

export const UsingReactRouterLink: Story = {
  render: ({ ...args }) => (
    <nav aria-label="Example navigation" className={css({ display: 'flex', flexWrap: 'wrap', gap: 'site.md' })}>
      <Link {...args} render={<NavLink to="/foo">Current page</NavLink>} />
      <Link {...args} render={<NavLink to="/fuf">Another page</NavLink>} />
    </nav>
  ),
  decorators: [withRouter],
  parameters: {
    reactRouter: reactRouterParameters({
      routing: {
        path: '/foo',
        handle: 'Foo',
      },
    }),
  },
};
