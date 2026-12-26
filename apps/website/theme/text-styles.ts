import { defineTextStyles } from '@pandacss/dev';

const sans = 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, sans-serif';
const display = 'Site Fraunces, Georgia, serif';

export const textStyles = defineTextStyles({
  title: {
    description: 'Display title',
    value: {
      fontFamily: display,
      fontWeight: 'bold',
      fontSize: { base: '5xl', md: '7xl' },
      lineHeight: 1.05,
      letterSpacing: '-0.055em',
    },
  },
  subtitle: {
    description: 'Display subtitle',
    value: {
      fontFamily: display,
      fontWeight: 'bold',
      fontSize: { base: '2xl', md: '4xl' },
      lineHeight: 1.1,
      letterSpacing: '-0.04em',
    },
  },
  heading: {
    description: 'Heading',
    value: {
      fontFamily: sans,
      fontWeight: 'bold',
      fontSize: 'xl',
      lineHeight: 'snug',
      letterSpacing: '-0.025em',
    },
  },
  subheading: {
    description: 'Small heading',
    value: {
      fontFamily: sans,
      fontWeight: 'semibold',
      fontSize: 'sm',
      lineHeight: 1.4,
    },
  },
  body: {
    description: 'Body copy',
    value: {
      fontFamily: sans,
      fontSize: 'md',
      lineHeight: 1.65,
    },
  },
  deemphasized: {
    description: 'Footnotes and legalese',
    value: {
      fontFamily: sans,
      fontSize: 'sm',
      lineHeight: 1.5,
    },
  },
});
