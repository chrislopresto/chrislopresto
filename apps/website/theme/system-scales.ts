export const spacingScale = {
  xxs: '0.25rem',
  xs: '0.5rem',
  sm: '0.75rem',
  md: '1rem',
  lg: '1.5rem',
  xl: '2rem',
  '2xl': '3rem',
  '3xl': '4rem',
  '4xl': '6rem',
} as const;

export const typeScale = {
  micro: '0.75rem',
  small: '0.875rem',
  body: '1rem',
  lead: 'clamp(1.125rem, 1.5vw, 1.25rem)',
  heading: 'clamp(1.25rem, 1.8vw, 1.5rem)',
  section: 'clamp(1.5rem, 2.7vw, 2.5rem)',
  display: 'clamp(1.875rem, 3.8vw, 3.5rem)',
} as const;

export const fontScale = {
  sans: 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
  brand: "'Marvin Visions Big', sans-serif",
  heading: "'Space Grotesk', ui-sans-serif, system-ui, sans-serif",
} as const;

export const weightScale = { section: '700', heading: '650' } as const;
export const leadingScale = { section: '1.12', heading: '1.25' } as const;
export const trackingScale = { section: '-0.045em', heading: '-0.025em' } as const;

export const radiusScale = { none: '0px', subtle: '0.25rem', control: '0.5rem', round: '999px' } as const;
export const borderScale = { fine: '1px', strong: '2px', accent: '3px' } as const;
export const layoutScale = {
  gutter: 'clamp(1rem, 3.2vw, 3rem)',
  shell: '82rem',
  content: '70rem',
  reading: '42rem',
  sectionGap: 'clamp(1rem, 2.7vw, 2.75rem)',
} as const;

/** Short, reusable motion timings. Page and theme timings are used by native view transitions. */
export const motionScale = {
  fast: '120ms',
  standard: '160ms',
  panel: '240ms',
  drawer: '280ms',
  routeHandoff: '160ms',
  sectionMin: '580ms',
  sectionMax: '900ms',
  page: '280ms',
  theme: '200ms',
  themeReveal: '240ms',
  pageEasing: 'cubic-bezier(0.25, 0.1, 0.25, 1)',
  easing: 'cubic-bezier(0.2, 0.75, 0.25, 1)',
} as const;

/** Shared stacking contexts; local art layers are intentionally scoped to their parent. */
export const layerScale = {
  base: '0',
  local: '1',
  raised: '2',
  focus: '3',
  sticky: '10',
  overlay: '100',
  panel: '101',
  skipLink: '110',
} as const;

export const printScale = {
  offset: '3px',
} as const;

function tokenValues<T extends Record<string, string>>(values: T) {
  return Object.fromEntries(Object.entries(values).map(([key, value]) => [key, { value }])) as {
    [K in keyof T]: { value: T[K] };
  };
}

export const systemTokens = {
  spacing: { site: tokenValues(spacingScale) },
  fontSizes: { site: tokenValues(typeScale) },
  fonts: { site: tokenValues(fontScale) },
  fontWeights: { site: tokenValues(weightScale) },
  lineHeights: { site: tokenValues(leadingScale) },
  letterSpacings: { site: tokenValues(trackingScale) },
  radii: { site: tokenValues(radiusScale) },
  borderWidths: { site: tokenValues(borderScale) },
};

export const systemScaleGroups = {
  spacing: spacingScale,
  type: typeScale,
  font: fontScale,
  weight: weightScale,
  leading: leadingScale,
  tracking: trackingScale,
  radius: radiusScale,
  border: borderScale,
  layout: layoutScale,
  motion: motionScale,
  layer: layerScale,
} as const;

export const systemScaleStylesheet = `:root { ${Object.entries(systemScaleGroups)
  .flatMap(([group, values]) => Object.entries(values).map(([key, value]) => `--site-${group}-${key}: ${value};`))
  .join(' ')} --site-print-offset: ${printScale.offset}; }`;
