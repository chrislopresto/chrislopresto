import { defineConfig } from '@pandacss/dev';
import { cssReset } from './theme/css-reset';
import pandaPreset from '@pandacss/preset-panda';
import basePreset from '@pandacss/preset-base';
import { textStyles } from './theme/text-styles';
import { systemTokens } from './theme/system-scales';

export default defineConfig({
  outExtension: 'js',
  outdir: 'styled-system',
  jsxFramework: 'react',

  include: ['./app/**/*.{ts,tsx}'],
  exclude: [],

  prefix: 'clop',
  preflight: true,
  optimize: { propertyFallback: true },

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
        ...systemTokens,
        sizes: { prose: { value: '65ch' } },
        fonts: {
          ...systemTokens.fonts,
          marvinVisionsBig: { value: 'Marvin Visions Big, sans-serif' },
        },
      },
      semanticTokens: {
        colors: {
          ink: { value: 'var(--site-ink)' },
          surface: { value: 'var(--site-surface)' },
          muted: { value: 'var(--site-muted)' },
          rule: { value: 'var(--site-rule)' },
          highlight: { value: 'var(--site-highlight)' },
          highlightInk: { value: 'var(--site-highlight-ink)' },
          accentInk: { value: 'var(--site-accent-ink)' },
          default: { value: { base: 'var(--site-ink, #173C37)', _dark: 'var(--site-ink, #FFF8FC)' } },
          background: { value: { base: 'var(--site-background, #FCF0F4)', _dark: 'var(--site-background, #103B39)' } },
          backgroundSecondary: {
            value: { base: 'var(--site-surface, #F6DCE7)', _dark: 'var(--site-surface, #1B4F4B)' },
          },
          border: { value: { base: 'var(--site-rule, #D7B9C8)', _dark: 'var(--site-rule, #587A77)' } },
          accent: { value: 'var(--site-accent, #FB7628)' },
          accentSecondary: { value: { base: 'var(--site-surface, #F6DCE7)', _dark: 'var(--site-surface, #1B4F4B)' } },
          link: { value: { base: 'var(--site-link, #006663)', _dark: 'var(--site-link, #EE8BB6)' } },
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

  presets: [basePreset, pandaPreset, cssReset],
});
