import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router';
import { CategoryIndicator, CategoryNavigation, homeCategories, thoughtsCategories } from './category-navigation';
import { musicCategories } from '../../music/music-navigation';
import '../../styles/site-navigation.css';

const meta = {
  title: 'Navigation/Category Navigation',
  id: 'components-category-navigation',
  component: CategoryNavigation,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
  args: { items: homeCategories, activeSection: 'bio', label: 'Home sections' },
} satisfies Meta<typeof CategoryNavigation>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Home: Story = {
  render: (args) => (
    <>
      <CategoryNavigation {...args} />
      <div className="site-category-dock">
        <CategoryIndicator page="home" item={homeCategories[0]} />
      </div>
    </>
  ),
};

export const Music: Story = {
  args: { items: musicCategories, activeSection: 'performances', label: 'Music sections' },
  render: (args) => (
    <>
      <CategoryNavigation {...args} />
      <div className="site-category-dock">
        <CategoryIndicator page="music" item={musicCategories[0]} />
      </div>
    </>
  ),
};

export const Thoughts: Story = {
  args: { items: thoughtsCategories, activeSection: 'talks', label: 'Thoughts sections' },
  render: (args) => (
    <>
      <CategoryNavigation {...args} />
      <div className="site-category-dock">
        <CategoryIndicator page="thoughts" item={thoughtsCategories[0]} />
      </div>
    </>
  ),
};
