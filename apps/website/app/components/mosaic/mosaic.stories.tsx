import type { Meta, StoryObj } from '@storybook/react-vite';
import { Mosaic } from './mosaic';
import { things } from '../../good-things/good-things';
import { useMosaicSelection } from './mosaic-detail';
import { ThingDetail } from '../../good-things/thing-detail';
import type { Thing } from '../../good-things/good-things';

const meta: Meta<typeof Mosaic> = {
  title: 'Components/Mosaic',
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
