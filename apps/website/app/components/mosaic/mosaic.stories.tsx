import { useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Mosaic } from './mosaic';
import { things } from '../../good-things/good-things';
import '../../styles/good-things.css';

const meta: Meta<typeof Mosaic> = {
  title: 'Components/Mosaic',
  component: Mosaic,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof Mosaic>;

function InteractivePrint() {
  const [selection, setSelection] = useState(things[0].name);
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <div className="good-things-page">
      <Mosaic aria-label="Example print" role="list">
        {things.slice(0, 10).map((thing, index) => (
          <Mosaic.Item
            key={thing.name}
            name={thing.name}
            image={thing.image}
            index={index}
            category={thing.tags[0]}
            onClick={() => {
              setSelection(thing.name);
              dialog.current?.showModal();
            }}
          />
        ))}
      </Mosaic>
      <dialog className="thing-detail" ref={dialog} aria-label="Selected item">
        <div className="thing-detail-header">
          <p>{selection}</p>
          <button
            type="button"
            className="thing-detail-close"
            aria-label="Close details"
            onClick={() => dialog.current?.close()}
          >
            ×
          </button>
        </div>
      </dialog>
    </div>
  );
}

export const Interactive: Story = { render: () => <InteractivePrint /> };
