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
  lead: 'clamp(1.125rem, 1.8vw, 1.35rem)',
  heading: 'clamp(1.35rem, 2.3vw, 2rem)',
  section: 'clamp(2rem, 3.7vw, 3.25rem)',
  display: 'clamp(2.75rem, 6vw, 5rem)',
} as const;

export const fontScale = {
  sans: 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
  editorial: "'Site Fraunces', Georgia, serif",
  brand: "'Marvin Visions Big', sans-serif",
} as const;

export const radiusScale = { none: '0px', subtle: '0.25rem', control: '0.5rem', round: '999px' } as const;
export const borderScale = { fine: '1px', strong: '2px', accent: '3px' } as const;
export const layoutScale = {
  gutter: 'clamp(1.25rem, 5.4vw, 5rem)',
  shell: '82rem',
  content: '70rem',
  reading: '42rem',
  sectionGap: 'clamp(2rem, 6vw, 5rem)',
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
  radii: { site: tokenValues(radiusScale) },
  borderWidths: { site: tokenValues(borderScale) },
};

export const systemScaleGroups = {
  spacing: spacingScale,
  type: typeScale,
  font: fontScale,
  radius: radiusScale,
  border: borderScale,
  layout: layoutScale,
} as const;

export const systemScaleStylesheet = `:root { ${Object.entries(systemScaleGroups)
  .flatMap(([group, values]) => Object.entries(values).map(([key, value]) => `--site-${group}-${key}: ${value};`))
  .join(' ')} --site-print-offset: ${printScale.offset}; }`;
