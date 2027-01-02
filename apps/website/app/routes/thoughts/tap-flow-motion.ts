// One synchronized timeline coordinates travel, artwork holds, and Pi context.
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

// Separate per-step travel and dwell time; the speaker hold closes the loop.
const timing = {
  holds: [0.65, 0.75, 0.65, 0.55, 0.48, 0.72, 1.1, 0.75, 1.45, 2.1],
  travel: [0.28, 0.32, 0.26, 0.26, 0.42, 0.28, 0.28, 0.52, 0.48],
  edge: 0.19,
  rise: 0.2,
  release: 0.42,
  dot: 0.54,
  easing: 'cubic-bezier(0.42, 0, 0.58, 1)',
};

type Frame = [time: number, declarations: string];

export function flowMotionCss() {
  const windows = new Map<string, Array<[number, number]>>();
  const segments: Array<[number, number]> = [];
  let time = 0.15;

  steps.forEach((node, index) => {
    const arrival = time;
    const departure = arrival + timing.holds[index];
    windows.set(node, [...(windows.get(node) ?? []), [arrival, departure]]);
    if (index < links.length) {
      time = departure + timing.travel[index];
      segments.push([departure, time]);
    } else {
      time = departure;
    }
  });

  // The physical Pi stays highlighted from USB arrival to playback handoff.
  windows.set('pi', [[segments[1][1], segments[7][0]]]);
  const cycle = time + timing.release + 0.55;
  const scope = '.stereo-diagrams';
  const rules = [`${scope} { --signal-cycle: ${cycle}s; --signal-dot-size: ${timing.dot}rem; }`];
  const keyframes = (name: string, frames: Frame[]) =>
    `@keyframes ${name} { ${frames.map(([at, css]) => `${((100 * at) / cycle).toFixed(5)}% { ${css} }`).join(' ')} }`;

  links.forEach((link, index) => {
    const [start, end] = segments[index];
    const duration = end - start;
    const fade = Math.min(0.045, duration / 6);
    const name = `tap-flow-${link}`;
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
          [start + fade, `${property}: 5%; opacity: 1; animation-timing-function: ${timing.easing};`],
          [end - fade, `${property}: 95%; opacity: 1;`],
          [end, `${property}: 100%; opacity: 0;`],
          [cycle, `${property}: 100%; opacity: 0;`],
        ]),
      );
    }
  });

  // Stroke enlarges the actual perimeter dots, never a box or the layout.
  for (const [node, holds] of windows) {
    const name = `tap-flow-art-${node}`;
    const selector = node === 'providers' ? '.flow-provider-logo' : `.flow-node-${node} .flow-icon`;
    const weight = timing.edge * (node === 'music' ? 5.5 : 1);
    const inactive = 'color: var(--site-ink); stroke-width: 0;';
    const active = `color: var(--site-accent); stroke-width: ${weight}px;`;
    const frames: Frame[] = [[0, inactive]];
    for (const [arrival, departure] of holds) {
      frames.push(
        [arrival, inactive],
        [arrival + timing.rise, active],
        [departure, active],
        [departure + timing.release, inactive],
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
  const tint = (amount: number) => `color-mix(in srgb, ${accent} ${amount}%, ${surface})`;
  const paint = (border: string, background: string) => `border-color: ${border}; background-color: ${background};`;
  const contextStyle = (part: 'hardware' | 'software') => {
    const software = part === 'software';
    const name = `tap-flow-context-${part}`;
    const selector = software ? '.flow-software' : '.flow-node-pi';
    const idle = paint(quiet, surface);
    const lit = paint(accent, tint(software ? 16 : 12));
    rules.push(
      `${scope} ${selector} { animation-name: ${name}; }`,
      keyframes(name, [
        [0, idle],
        [arrival, idle],
        [arrival + 0.22, lit],
        [departure, lit],
        [departure + 0.4, idle],
        [cycle, idle],
      ]),
    );
  };
  contextStyle('hardware');
  contextStyle('software');

  // On wide layouts, the dashed expansion guides belong to the same context.
  // They are hidden naturally at narrow widths, where there is one enclosure.
  const guideName = `tap-flow-context-guides`;
  const guideIdle = `stroke: ${quiet}; opacity: 0.65;`;
  const guideLit = `stroke: ${accent}; opacity: 1;`;
  rules.push(
    `${scope} .flow-expansion-lines path { animation-name: ${guideName}; }`,
    keyframes(guideName, [
      [0, guideIdle],
      [arrival, guideIdle],
      [arrival + 0.24, guideLit],
      [departure, guideLit],
      [departure + 0.4, guideIdle],
      [cycle, guideIdle],
    ]),
  );
  // Two staggered ripples radiate from the speakers during their existing hold.
  const speakerArrival = segments[segments.length - 1][1];
  for (let index = 0; index < 3; index += 1) {
    const name = `tap-flow-sound-wave-${index}`;
    const frames: Frame[] = [[0, 'opacity: 0;']];
    for (const pulse of [0, 0.92]) {
      const start = speakerArrival + pulse + 0.04 + index * 0.21;
      frames.push(
        [start, 'opacity: 0;'],
        [start + 0.12, 'opacity: 1;'],
        [start + 0.28, 'opacity: 1;'],
        [start + 0.5, 'opacity: 0;'],
      );
    }
    frames.push([cycle, 'opacity: 0;']);
    rules.push(`${scope} .flow-sound-wave-${index} { animation-name: ${name}; }`, keyframes(name, frames));
  }
  return rules.join('\n');
}
