import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FilterList } from './filter-list';

const meta: Meta<typeof FilterList> = {
  title: 'Patterns & Music/Filter List',
  id: 'components-filter-list',
  component: FilterList,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof FilterList>;

function InteractiveFilters() {
  const [selected, setSelected] = useState('all');
  return (
    <FilterList aria-label="Filter examples">
      {['all', 'music', 'books', 'travel'].map((tag) => (
        <FilterList.Item key={tag} pressed={selected === tag} onClick={() => setSelected(tag)}>
          {tag}
        </FilterList.Item>
      ))}
    </FilterList>
  );
}

export const Interactive: Story = { render: () => <InteractiveFilters /> };
