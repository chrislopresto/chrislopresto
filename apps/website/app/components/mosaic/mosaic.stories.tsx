import { useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Mosaic } from './mosaic';
import { things } from '../../good-things/good-things';
import { useMosaicSelection } from './mosaic-detail';
import { ThingDetail } from '../../good-things/thing-detail';
import type { Thing } from '../../good-things/good-things';
import notebookImage from '../../images/good-things/lochby-pocket-notebook.png';

const meta: Meta<typeof Mosaic> = {
  title: 'Patterns & Music/Mosaic',
  id: 'components-mosaic',
  subcomponents: { 'Mosaic.Detail': Mosaic.Detail },
  component: Mosaic,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof Mosaic>;

function InteractivePrint() {
  const { selected, showDetail, closeDetail } = useMosaicSelection<Thing>();

  return (
    <div className="mosaic-palette">
      <Mosaic aria-label="Example print" role="list">
        {things.slice(0, 10).map((thing, index) => (
          <Mosaic.Item
            key={thing.id}
            itemId={thing.id}
            name={thing.name}
            image={thing.image}
            index={index}
            category={thing.tags[0]}
            selected={selected?.id === thing.id}
            onClick={(event) => showDetail(thing, event.currentTarget)}
          />
        ))}
      </Mosaic>
      {selected && <ThingDetail thing={selected} onClose={closeDetail} />}
    </div>
  );
}

export const Interactive: Story = { render: () => <InteractivePrint /> };

function StandaloneDetail({ initiallyOpen }: { initiallyOpen: boolean }) {
  const [open, setOpen] = useState(initiallyOpen);
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <div className="mosaic-palette">
      <button type="button" ref={trigger} aria-haspopup="dialog" className="thing-link" onClick={() => setOpen(true)}>
        View notebook details
      </button>
      {open && (
        <Mosaic.Detail
          name="Lochby Pocket Notebooks (Dot Grid)"
          category="everyday"
          categoryLabel="Everyday"
          image={notebookImage}
          imageAlt="Lochby Pocket Notebook"
          description="Pocket-size notebook with dot-grid paper."
          imageCredit="LOCHBY product image"
          onClose={() => {
            setOpen(false);
            trigger.current?.focus({ preventScroll: true });
          }}
        >
          <a
            className="thing-link"
            href="https://www.lochby.com/collections/notebooks/products/pocket-size-notebooks"
            target="_blank"
            rel="noopener noreferrer"
          >
            Learn more <span aria-hidden="true">↗</span>
          </a>
        </Mosaic.Detail>
      )}
    </div>
  );
}

export const Detail: Story = {
  render: (_args, context) => <StandaloneDetail initiallyOpen={context.viewMode === 'story'} />,
  parameters: {
    docs: {
      description: {
        story: 'Use the trigger to inspect the detail dialog. Escape or Close returns focus to the trigger.',
      },
    },
  },
};
