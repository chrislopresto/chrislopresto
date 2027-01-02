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

// All five treatments use the same D/E hybrid cadence and artwork animation so
// the enclosure treatment is the only meaningful variable in the comparison.
type ContextTreatment = 'outline' | 'wash' | 'expansion' | 'halo' | 'handoff';

const hybrid = {
  holds: [0.65, 0.75, 0.65, 0.55, 0.48, 0.72, 1.1, 0.75, 1.45, 2.1],
  travel: [0.28, 0.32, 0.26, 0.26, 0.42, 0.28, 0.28, 0.52, 0.48],
  edge: 0.19,
  rise: 0.2,
  release: 0.42,
  dot: 0.54,
  easing: 'cubic-bezier(0.42, 0, 0.58, 1)',
};

export const motionProfiles = {
  'pi-outline': { ...hybrid, label: 'A · Enclosure outline', context: 'outline' },
  'pi-wash': { ...hybrid, label: 'B · Accent wash', context: 'wash' },
  'pi-expansion': { ...hybrid, label: 'C · Software spotlight', context: 'expansion' },
  'pi-halo': { ...hybrid, label: 'D · Soft halo', context: 'halo' },
  'pi-handoff': { ...hybrid, label: 'E · Staged handoff', context: 'handoff' },
} satisfies Record<string, typeof hybrid & { label: string; context: ContextTreatment }>;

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
  // The software container is an expanded view of the Pi. Keep both in context
  // from the end of USB travel through the internal requests and responses.
  // Only paint properties animate, so there is no geometry or content shift.
  const arrival = segments[1][1];
  const departure = segments[7][0];
  const surface = 'var(--site-surface)';
  const accent = 'var(--site-accent)';
  const quiet = 'var(--site-control-border)';
  const tint = (amount: number, base = surface) => `color-mix(in srgb, ${accent} ${amount}%, ${base})`;
  const noShadow = 'inset 0 0 20px 0 transparent';
  const paint = (border: string, background: string, shadow = noShadow) =>
    `border-color: ${border}; background-color: ${background}; box-shadow: ${shadow};`;
  const contextStyle = (part: 'hardware' | 'software') => {
    const software = part === 'software';
    const name = `tap-${variant}-context-${part}`;
    const selector = software ? '.flow-software' : '.flow-node-pi';
    let idle = paint(quiet, surface);
    let lit = paint(accent, surface);
    let enter = arrival;
    let rise = 0.22;
    let leave = departure;
    let release = 0.4;

    switch (profile.context) {
      case 'wash':
        lit = paint(accent, tint(software ? 16 : 12));
        break;
      case 'expansion':
        // Treat the expanded panel like a spotlight that appears on demand.
        // Keep the hardware frame present but quieter.
        idle = paint(
          software ? 'color-mix(in srgb, var(--site-control-border) 45%, transparent)' : quiet,
          software ? 'var(--site-background)' : surface,
        );
        lit = paint(software ? accent : tint(55, quiet), software ? tint(20) : surface);
        rise = 0.35;
        release = 0.46;
        break;
      case 'halo':
        lit = paint(accent, tint(7), `inset 0 0 20px 0 ${tint(24, 'transparent')}`);
        rise = 0.36;
        release = 0.47;
        break;
      case 'handoff':
        // Close the expansion as the final Playback API response completes.
        // The physical Pi carries the highlight until the signal leaves it.
        lit = paint(accent, tint(software ? 15 : 9));
        enter = software ? arrival + 0.09 : arrival - 0.08;
        rise = software ? 0.24 : 0.18;
        leave = software ? departure - 0.32 : departure;
        release = software ? 0.34 : 0.45;
        break;
    }
    rules.push(
      `${scope} ${selector} { animation-name: ${name}; }`,
      keyframes(name, [
        [0, idle],
        [enter, idle],
        [enter + rise, lit],
        [leave, lit],
        [leave + release, idle],
        [cycle, idle],
      ]),
    );
  };
  contextStyle('hardware');
  contextStyle('software');

  // On wide layouts, the dashed expansion guides belong to the same context.
  // They are hidden naturally at narrow widths, where there is one enclosure.
  const guideName = `tap-${variant}-context-guides`;
  const guideIdle = `stroke: ${quiet}; opacity: 0.65;`;
  const guideLit = `stroke: ${accent}; opacity: 1;`;
  const guidesLeave = profile.context === 'handoff' ? departure - 0.32 : departure;
  rules.push(
    `${scope} .flow-expansion-lines path { animation-name: ${guideName}; }`,
    keyframes(guideName, [
      [0, guideIdle],
      [arrival, guideIdle],
      [arrival + 0.24, guideLit],
      [guidesLeave, guideLit],
      [guidesLeave + 0.4, guideIdle],
      [cycle, guideIdle],
    ]),
  );
  return rules.join('\n');
}
