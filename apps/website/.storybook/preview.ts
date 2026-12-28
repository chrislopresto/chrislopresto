import type { Preview, Decorator } from '@storybook/react-vite';
import { createElement } from 'react';
import { MINIMAL_VIEWPORTS } from 'storybook/viewport';
import './storybook-preview.css';
import '../app/app.css';
import '../app/styles/motion-preference.css';
import '../app/styles/site-motion.css';
import '../app/fonts';
import { paletteStylesheet } from '../app/styles/palette';
import { systemScaleStylesheet } from '../theme/system-scales';
import { appearanceGlobalTypes, initialAppearance, normalizeAppearance } from './color-modes';
import { AppearanceBoundary, AppearanceDocsContainer } from './appearance';

if (typeof document !== 'undefined' && !document.getElementById('site-system-tokens')) {
  const style = document.createElement('style');
  style.id = 'site-system-tokens';
  style.textContent = paletteStylesheet + '\n' + systemScaleStylesheet;
  document.head.appendChild(style);
}

const preview: Preview = {
  globalTypes: appearanceGlobalTypes,
  initialGlobals: initialAppearance,
  parameters: {
    docs: { container: AppearanceDocsContainer },
    actions: { argTypesRegex: '^on[A-Z].*' },
    viewport: {
      options: {
        ...MINIMAL_VIEWPORTS,
        mobile1: { ...MINIMAL_VIEWPORTS.mobile1, styles: { width: '390px', height: '844px' } },
      },
    },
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
  (Story, context) =>
    createElement(AppearanceBoundary, {
      appearance: normalizeAppearance(context.globals),
      children: createElement(Story),
    }),
];
