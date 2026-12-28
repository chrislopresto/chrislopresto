import type { Meta, StoryObj } from '@storybook/react-vite';
import { DotIcon, dotIconNames } from './dot-icon';

const meta = {
  title: 'Primitives & Layout/Brand & Art/Dot Icons',
  id: 'components-dot-icon',
  tags: ['autodocs'],
  component: DotIcon,
  args: { name: 'home', size: 24 },
} satisfies Meta<typeof DotIcon>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Example: Story = {};

export const Catalog: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(6rem, 1fr))',
        gap: '1.25rem',
        color: 'var(--site-ink)',
      }}
    >
      {dotIconNames.map((name) => (
        <div key={name} style={{ display: 'grid', justifyItems: 'center', gap: '0.5rem' }}>
          <DotIcon name={name} size={30} />
          <DotIcon name={name} size={18} />
          <span>{name}</span>
        </div>
      ))}
    </div>
  ),
};
