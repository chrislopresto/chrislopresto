import type { Preview, Decorator } from '@storybook/react-vite';
import { withThemeByDataAttribute } from '@storybook/addon-themes';
import './storybook-preview.css';
import '../app/app.css';
import '../app/styles/motion-preference.css';
import '../app/styles/site-motion.css';
import '../app/fonts';
import { paletteStylesheet } from '../app/styles/palette';
import { systemScaleStylesheet } from '../theme/system-scales';
import { storybookAddonThemes as themes } from './color-modes';

if (typeof document !== 'undefined' && !document.getElementById('site-system-tokens')) {
  const style = document.createElement('style');
  style.id = 'site-system-tokens';
  style.textContent = paletteStylesheet + '\n' + systemScaleStylesheet;
  document.head.appendChild(style);
}

const preview: Preview = {
  parameters: {
    actions: { argTypesRegex: '^on[A-Z].*' },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;

export const decorators: Decorator[] = [
  withThemeByDataAttribute({
    themes,
    defaultTheme: 'light',
    attributeName: 'data-color-mode',
  }),
];
