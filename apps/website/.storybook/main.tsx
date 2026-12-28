import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  storySorts: [
    {
      method: 'alphabetical',
      order: [
        'Foundations',
        [
          'System Scales',
          'Color',
          'Typography',
          'Spacing',
          'Sizing and Layout',
          'Borders and Radii',
          'Layers and Elevation',
          'Motion and Animation',
        ],
        'Primitives & Layout',
        'Navigation',
        'Patterns & Music',
      ],
    },
  ],
  stories: ['../app/**/*.stories.@(js|jsx|mjs|ts|tsx)', '../stories/**/*.stories.@(js|jsx|mjs|ts|tsx)'],

  addons: ['@storybook/addon-links', 'storybook-addon-remix-react-router', '@storybook/addon-docs'],

  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
};
export default config;
