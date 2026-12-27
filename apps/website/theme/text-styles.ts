import { defineTextStyles } from '@pandacss/dev';

const sans = 'site.sans';
const display = 'site.editorial';

export const textStyles = defineTextStyles({
  title: {
    description: 'Display title',
    value: {
      fontFamily: display,
      fontWeight: 'bold',
      fontSize: 'site.display',
      lineHeight: 1.05,
      letterSpacing: '-0.055em',
    },
  },
  subtitle: {
    description: 'Display subtitle',
    value: {
      fontFamily: display,
      fontWeight: 'bold',
      fontSize: 'site.section',
      lineHeight: 1.1,
      letterSpacing: '-0.04em',
    },
  },
  heading: {
    description: 'Heading',
    value: {
      fontFamily: sans,
      fontWeight: 'bold',
      fontSize: 'site.heading',
      lineHeight: 'snug',
      letterSpacing: '-0.025em',
    },
  },
  subheading: {
    description: 'Small heading',
    value: {
      fontFamily: sans,
      fontWeight: 'semibold',
      fontSize: 'site.small',
      lineHeight: 1.4,
    },
  },
  body: {
    description: 'Body copy',
    value: {
      fontFamily: sans,
      fontSize: 'site.body',
      lineHeight: 1.65,
    },
  },
  deemphasized: {
    description: 'Footnotes and legalese',
    value: {
      fontFamily: sans,
      fontSize: 'site.small',
      lineHeight: 1.5,
    },
  },
});
