import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentProps } from 'react';
import { Card, cardImageCss } from './card';
import { Heading } from '../heading/heading';
import railsConf2018Still from '../../images/chris-lopresto-speaking-at-rails-conf-2018.jpg';
import { css } from '../../../styled-system/css';

type StoryComponent = ComponentProps<typeof Card> & Pick<ComponentProps<typeof Card.Image>, 'variant'>;

const meta: Meta<StoryComponent> = {
  title: 'Primitives & Layout/Card',
  id: 'components-card',
  component: Card,
  subcomponents: { 'Card.Body': Card.Body, 'Card.Image': Card.Image },
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Compose a surface with Card.Body for content and an optional Card.Image. The image supports a print-like stylized variant.',
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '32rem' }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;
type Story = StoryObj<StoryComponent>;

const TalkSummary = () => (
  <>
    <Heading as="h3" variant="heading">
      Hot Swapping Our Rails Front End in Secret
    </Heading>
    <p className={css({ textStyle: 'body', color: 'muted', mt: 'site.xs' })}>RailsConf 2018</p>
  </>
);

export const Simple: Story = {
  render: () => (
    <Card>
      <Card.Body>
        <TalkSummary />
      </Card.Body>
    </Card>
  ),
};

export const WithImage: Story = {
  render: ({ variant }) => (
    <Card>
      <Card.Image variant={variant} alt="Chris LoPresto speaking at RailsConf 2018" src={railsConf2018Still} />
      <Card.Body>
        <TalkSummary />
      </Card.Body>
    </Card>
  ),
  argTypes: {
    variant: {
      options: cardImageCss.variantMap.variant,
      control: { type: 'select' },
    },
  },
  args: {
    variant: 'default',
  },
};

export const CardImageShowcase: Story = {
  render: () => (
    <div className={css({ display: 'grid', gap: 'site.lg' })}>
      {cardImageCss.variantMap.variant.map((variant) => (
        <div key={variant}>
          <p className={css({ textStyle: 'deemphasized', mb: 'site.xs' })}>{variant}</p>
          <Card>
            <Card.Image variant={variant} alt="Chris LoPresto speaking at RailsConf 2018" src={railsConf2018Still} />
            <Card.Body>
              <TalkSummary />
            </Card.Body>
          </Card>
        </div>
      ))}
    </div>
  ),
};
