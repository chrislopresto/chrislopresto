// Draft-only comparisons: one timeline coordinates travel, node holds and the Pi context.
const steps = [
  'card',
  'reader',
  'service',
  'database',
  'service',
  'music',
  'providers',
  'music',
  'amp',
  'speakers',
] as const;
const links = [
  'tap',
  'usb',
  'database-request',
  'database-return',
  'selection',
  'provider-request',
  'provider-return',
  'network',
  'cables',
] as const;

type MotionProfile = {
  label: string;
  holds: readonly number[];
  travel: readonly number[];
  edge: number;
  rise: number;
  release: number;
  dot: number;
  easing: string;
};

const measured = {
  holds: [0.55, 0.65, 0.55, 0.65, 0.45, 0.65, 0.75, 0.5, 0.95, 1.45],
  travel: [0.36, 0.36, 0.32, 0.32, 0.44, 0.32, 0.32, 0.46, 0.4],
  edge: 0,
  rise: 0.12,
  release: 0.14,
  dot: 0.5,
  easing: 'cubic-bezier(0.35, 0, 0.2, 1)',
};

export const motionProfiles = {
  cadence: { ...measured, label: 'A · Measured cadence' },
  bold: { ...measured, label: 'B · Bold perimeter', edge: 0.22, dot: 0.56 },
  handoff: {
    ...measured,
    label: 'C · Quick handoff',
    holds: [0.55, 0.75, 0.65, 0.7, 0.6, 0.75, 0.85, 0.65, 1.05, 1.5],
    travel: [0.24, 0.24, 0.23, 0.23, 0.34, 0.23, 0.23, 0.34, 0.28],
    edge: 0.14,
    rise: 0.09,
    release: 0.11,
    easing: 'cubic-bezier(0.5, 0, 0.12, 1)',
  },
  afterglow: {
    ...measured,
    label: 'D · Soft afterglow',
    holds: [0.65, 0.8, 0.7, 0.75, 0.6, 0.8, 1, 0.65, 1.12, 1.6],
    edge: 0.14,
    rise: 0.2,
    release: 0.42,
    dot: 0.46,
    easing: 'cubic-bezier(0.42, 0, 0.58, 1)',
  },
  finale: {
    ...measured,
    label: 'E · Playback finale',
    holds: [0.55, 0.58, 0.55, 0.42, 0.38, 0.62, 1.05, 0.7, 1.45, 2.1],
    travel: [0.28, 0.32, 0.26, 0.26, 0.42, 0.28, 0.28, 0.52, 0.48],
    edge: 0.19,
    rise: 0.15,
    release: 0.22,
    dot: 0.54,
  },
} satisfies Record<string, MotionProfile>;

export type MotionVariant = keyof typeof motionProfiles;

export function getMotionVariant(value: string | null): MotionVariant | null {
  return value && Object.hasOwn(motionProfiles, value) ? (value as MotionVariant) : null;
}

type Frame = [time: number, declarations: string];

export function flowMotionCss(variant: MotionVariant) {
  const profile = motionProfiles[variant];
  const windows = new Map<string, Array<[number, number]>>();
  const segments: Array<[number, number]> = [];
  let time = 0.15;

  steps.forEach((node, index) => {
    const arrival = time;
    const departure = arrival + profile.holds[index];
    windows.set(node, [...(windows.get(node) ?? []), [arrival, departure]]);
    if (index < links.length) {
      time = departure + profile.travel[index];
      segments.push([departure, time]);
    } else {
      time = departure;
    }
  });

  // The physical Pi stays highlighted from USB arrival to playback handoff.
  windows.set('pi', [[segments[1][1], segments[7][0]]]);
  const cycle = time + profile.release + 0.55;
  const scope = `.stereo-diagrams[data-signal-variant="${variant}"]`;
  const rules = [`${scope} { --signal-cycle: ${cycle}s; --signal-dot-size: ${profile.dot}rem; }`];
  const keyframes = (name: string, frames: Frame[]) =>
    `@keyframes ${name} { ${frames.map(([at, css]) => `${((100 * at) / cycle).toFixed(5)}% { ${css} }`).join(' ')} }`;

  links.forEach((link, index) => {
    const [start, end] = segments[index];
    const duration = end - start;
    const fade = Math.min(0.045, duration / 6);
    const name = `tap-${variant}-${link}`;
    const selector = link.includes('request') || link.includes('return') ? `.flow-${link}` : `.flow-arrow-${link}`;
    rules.push(`${scope} ${selector} { --flow-travel-x: ${name}-x; --flow-travel-y: ${name}-y; }`);
    for (const [axis, property] of [
      ['x', 'left'],
      ['y', 'top'],
    ] as const) {
      rules.push(
        keyframes(`${name}-${axis}`, [
          [0, `${property}: 0%; opacity: 0;`],
          [start, `${property}: 0%; opacity: 0;`],
          [start + fade, `${property}: 5%; opacity: 1; animation-timing-function: ${profile.easing};`],
          [end - fade, `${property}: 95%; opacity: 1;`],
          [end, `${property}: 100%; opacity: 0;`],
          [cycle, `${property}: 100%; opacity: 0;`],
        ]),
      );
    }
  });

  // Stroke enlarges the actual perimeter dots, never a box or the layout.
  for (const [node, holds] of windows) {
    const name = `tap-${variant}-art-${node}`;
    const selector = node === 'providers' ? '.flow-provider-logo' : `.flow-node-${node} .flow-icon`;
    const weight = profile.edge * (node === 'music' ? 5.5 : 1);
    const inactive = 'color: var(--site-ink); stroke-width: 0;';
    const active = `color: var(--site-accent); stroke-width: ${weight}px;`;
    const frames: Frame[] = [[0, inactive]];
    for (const [arrival, departure] of holds) {
      frames.push(
        [arrival, inactive],
        [arrival + profile.rise, active],
        [departure, active],
        [departure + profile.release, inactive],
      );
    }
    frames.push([cycle, inactive]);
    rules.push(`${scope} ${selector} { animation-name: ${name}; }`, keyframes(name, frames));
  }
  return rules.join('\n');
}
