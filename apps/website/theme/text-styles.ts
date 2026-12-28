import type { defineTextStyles } from '@pandacss/dev';

const sans = 'site.sans';
const display = 'site.brand';
const heading = 'site.heading';

export const textStyles = {
  title: {
    description: 'Display title',
    value: {
      fontFamily: display,
      fontWeight: 'bold',
      fontSize: 'site.display',
      lineHeight: 1.05,
      letterSpacing: '-0.02em',
    },
  },
  subtitle: {
    description: 'Display subtitle',
    value: {
      fontFamily: display,
      fontWeight: 'bold',
      fontSize: 'site.section',
      lineHeight: 1.1,
      letterSpacing: '-0.02em',
    },
  },
  section: {
    description: 'Expressive section heading',
    value: {
      fontFamily: heading,
      fontWeight: 'site.section',
      fontSize: 'site.section',
      lineHeight: 'site.section',
      letterSpacing: 'site.section',
    },
  },
  heading: {
    description: 'Content heading',
    value: {
      fontFamily: heading,
      fontWeight: 'site.heading',
      fontSize: 'site.heading',
      lineHeight: 'site.heading',
      letterSpacing: 'site.heading',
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
} satisfies Parameters<typeof defineTextStyles>[0];
