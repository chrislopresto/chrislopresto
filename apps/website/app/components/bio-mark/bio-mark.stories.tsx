import type { Meta, StoryObj } from '@storybook/react-vite';
import { BioMark } from './bio-mark';
import '../../styles/homepage.css';

const kinds = ['software', 'music', 'misc'] as const;

const meta = {
  title: 'Primitives & Layout/Brand & Art/Bio Mark',
  id: 'foundations-art-bio-mark',
  component: BioMark,
  tags: ['autodocs'],
  args: { kind: 'software', small: false },
  argTypes: { kind: { options: kinds, control: 'select' } },
} satisfies Meta<typeof BioMark>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Example: Story = {
  render: (args) => (
    <div style={{ display: 'flow-root' }}>
      <BioMark {...args} />
    </div>
  ),
};

export const Catalog: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(8rem, 1fr))',
        gap: 'var(--site-spacing-md)',
      }}
    >
      {kinds.map((kind) => (
        <figure
          key={kind}
          style={{ margin: 0, display: 'grid', justifyItems: 'center', gap: 'var(--site-spacing-sm)' }}
        >
          <div style={{ display: 'flow-root' }}>
            <BioMark kind={kind} />
          </div>
          <BioMark kind={kind} small />
          <figcaption>{kind}</figcaption>
        </figure>
      ))}
    </div>
  ),
};
