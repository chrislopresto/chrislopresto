import { defineConfig } from '@pandacss/dev';
import { cssReset } from './theme/css-reset';
import pandaPreset from '@pandacss/preset-panda';
import { textStyles } from './theme/text-styles';

export default defineConfig({
  outExtension: 'js',
  outdir: 'styled-system',
  jsxFramework: 'react',

  include: ['./app/**/*.{ts,tsx}'],
  exclude: [],

  prefix: 'clop',
  preflight: true,

  conditions: {
    extend: {
      light: '[data-color-mode=light] &',
      dark: '[data-color-mode=dark] &',
    },
  },

  theme: {
    extend: {
      textStyles,
      tokens: {
        fonts: {
          marvinVisionsBig: { value: 'Marvin Visions Big, sans-serif' },
        },
      },
      semanticTokens: {
        colors: {
          default: { value: { base: 'var(--site-ink, #202335)', _dark: 'var(--site-ink, #F5F2E9)' } },
          background: { value: { base: 'var(--site-background, #F6F3EB)', _dark: 'var(--site-background, #15182D)' } },
          backgroundSecondary: {
            value: { base: 'var(--site-surface, #EBE7DC)', _dark: 'var(--site-surface, #24283F)' },
          },
          border: { value: { base: 'var(--site-rule, #C5BFB1)', _dark: 'var(--site-rule, #414963)' } },
          accent: { value: 'var(--site-accent, #FB7628)' },
          accentSecondary: { value: { base: 'var(--site-surface, #EBE7DC)', _dark: 'var(--site-surface, #24283F)' } },
          link: { value: { base: 'var(--site-link, #913609)', _dark: 'var(--site-link, #FFAA73)' } },
        },
      },
    },
  },

  utilities: {
    extend: {
      truncate: {
        className: 'truncate',
        values: { type: 'boolean' },
        transform(value) {
          if (!value) return {};
          return {
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          };
        },
      },
      verticalRhythm: {
        className: 'verticalRhythm',
        shorthand: 'vr',
        values: { type: 'boolean' },
        transform(value, { token }) {
          if (!value) return {};
          return {
            marginBottom: token('spacing.2'),
            '@breakpoint sm': {
              marginBottom: token('spacing.3'),
            },
            '@breakpoint md': {
              marginBottom: token('spacing.4'),
            },
            '@breakpoint lg': {
              marginBottom: token('spacing.5'),
            },
          };
        },
      },
    },
  },

  globalCss: {
    body: {
      color: 'default',
    },
  },

  presets: [pandaPreset, cssReset],
});
