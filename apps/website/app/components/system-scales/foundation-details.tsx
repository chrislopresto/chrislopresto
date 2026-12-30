import { useState, type CSSProperties } from 'react';
import { token } from '../../../styled-system/tokens';
import type { Token } from '../../../styled-system/types';
import { css } from '../../../styled-system/css';
import {
  layerScale,
  layoutScale,
  motionScale,
  leadingScale,
  trackingScale,
  weightScale,
} from '../../../theme/system-scales';
import { textStyles } from '../../../theme/text-styles';
import type { SystemScaleSection } from './system-scales';

// Panda's existing preset keys, resolved through the generated token API (never hardcoded token values).
const steps = [
  '0',
  '0.5',
  '1',
  '1.5',
  '2',
  '2.5',
  '3',
  '3.5',
  '4',
  '4.5',
  '5',
  '5.5',
  '6',
  '7',
  '8',
  '9',
  '10',
  '11',
  '12',
  '14',
  '16',
  '20',
  '24',
  '28',
  '32',
  '36',
  '40',
  '44',
  '48',
  '52',
  '56',
  '60',
  '64',
  '72',
  '80',
  '96',
];
const widths = [
  'xs',
  'sm',
  'md',
  'lg',
  'xl',
  '2xl',
  '3xl',
  '4xl',
  '5xl',
  '6xl',
  '7xl',
  '8xl',
  'prose',
  'full',
  'min',
  'max',
  'fit',
  'breakpoint-sm',
  'breakpoint-md',
  'breakpoint-lg',
  'breakpoint-xl',
  'breakpoint-2xl',
];
const breakpointKeys = ['sm', 'md', 'lg', 'xl', '2xl'];
const aspectRatioKeys = ['square', 'landscape', 'portrait', 'wide', 'ultrawide', 'golden'];
const colorFamilies = [
  'rose',
  'pink',
  'fuchsia',
  'purple',
  'violet',
  'indigo',
  'blue',
  'sky',
  'cyan',
  'teal',
  'emerald',
  'green',
  'lime',
  'yellow',
  'amber',
  'orange',
  'red',
  'neutral',
  'stone',
  'zinc',
  'gray',
  'slate',
];
const shades = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'];
const shadowKeys = ['2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', 'inset-2xs', 'inset-xs', 'inset-sm'];

function tokenValue(group: string, key: string) {
  return token(`${group}.${key}` as Token);
}

function TokenTable({
  group,
  keys,
  heading,
  bars = false,
}: {
  group: string;
  keys: readonly string[];
  heading: string;
  bars?: boolean;
}) {
  return (
    <>
      <h3>{heading}</h3>
      <dl className="system-layout-scale">
        {keys.map((key) => {
          const value = tokenValue(group, key);
          return (
            <div key={key}>
              <dt>
                <code>
                  {group}.{key}
                </code>
              </dt>
              <dd>
                {value}
                {bars && value && <span className="foundation-size-bar" style={{ width: value }} aria-hidden="true" />}
              </dd>
            </div>
          );
        })}
      </dl>
    </>
  );
}

function PresetColorFamilies() {
  return (
    <details className="foundation-disclosure">
      <summary>Inherited Panda colors (not semantic site colors)</summary>
      {colorFamilies.map((family) => (
        <div key={family} className="foundation-color-family">
          <h4>{family}</h4>
          <dl>
            {shades.map((shade) => {
              const value = tokenValue('colors', family + '.' + shade);
              return (
                <div key={shade}>
                  <dt>
                    <span style={{ background: value }} aria-hidden="true" />
                    {shade}
                  </dt>
                  <dd>{value}</dd>
                </div>
              );
            })}
          </dl>
        </div>
      ))}
      <TokenTable group="colors" keys={['current', 'black', 'white', 'transparent']} heading="Base colors" />
    </details>
  );
}

function TypographyDetails() {
  return (
    <>
      <h3>Text style recipes</h3>
      <div className="system-type-scale">
        {Object.keys(textStyles).map((name) => (
          <div key={name}>
            <code>textStyle: '{name}'</code>
            <span className={css({ textStyle: name })}>The quick brown fox</span>
          </div>
        ))}
      </div>
      <h3>Site weights, line heights and tracking</h3>
      <dl className="system-layout-scale">
        {Object.entries({ weight: weightScale, leading: leadingScale, tracking: trackingScale }).flatMap(
          ([group, values]) =>
            Object.entries(values).map(([key, value]) => (
              <div key={group + key}>
                <dt>
                  <code>
                    {group}.{key}
                  </code>
                </dt>
                <dd>{value}</dd>
              </div>
            )),
        )}
      </dl>
      <details className="foundation-disclosure">
        <summary>Inherited Panda typography values</summary>
        <TokenTable group="fonts" keys={['sans', 'serif', 'mono', 'marvinVisionsBig']} heading="Font families" />
        <TokenTable
          group="fontSizes"
          keys={['2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl', '6xl', '7xl', '8xl', '9xl']}
          heading="Font sizes"
        />
        <TokenTable
          group="fontWeights"
          keys={['thin', 'extralight', 'light', 'normal', 'medium', 'semibold', 'bold', 'extrabold', 'black']}
          heading="Font weights"
        />
        <TokenTable
          group="lineHeights"
          keys={['none', 'tight', 'snug', 'normal', 'relaxed', 'loose']}
          heading="Line heights"
        />
        <TokenTable
          group="letterSpacings"
          keys={['tighter', 'tight', 'normal', 'wide', 'wider', 'widest']}
          heading="Letter spacing"
        />
      </details>
    </>
  );
}

function MotionDetails() {
  const [end, setEnd] = useState(false);
  return (
    <>
      <h3>Compare durations</h3>
      <button type="button" className="foundation-motion-button" onClick={() => setEnd((current) => !current)}>
        {end ? 'Replay in reverse' : 'Play motion samples'}
      </button>
      <div className="foundation-motion-list">
        {Object.entries(motionScale)
          .filter(([, value]) => /ms$/.test(value))
          .map(([name, value]) => (
            <div key={name}>
              <code>
                {name} · {value}
              </code>
              <div className="foundation-motion-track">
                <span
                  style={{ '--duration': value, '--position': end ? 'calc(100% - 1rem)' : '0%' } as CSSProperties}
                />
              </div>
            </div>
          ))}
      </div>
      <details className="foundation-disclosure">
        <summary>Inherited Panda motion values</summary>
        <TokenTable
          group="durations"
          keys={['fastest', 'faster', 'fast', 'normal', 'slow', 'slower', 'slowest']}
          heading="Durations"
        />
        <TokenTable group="easings" keys={['default', 'linear', 'in', 'out', 'in-out']} heading="Easing" />
        <TokenTable group="animations" keys={['spin', 'ping', 'pulse', 'bounce']} heading="Animations" />
      </details>
    </>
  );
}

const layerUsage: Record<keyof typeof layerScale, string> = {
  base: 'Local background',
  local: 'Local artwork',
  raised: 'Local foreground',
  focus: 'Mosaic focus and selection',
  sticky: 'Docked navigation',
  overlay: 'Dialog backdrop',
  panel: 'Menu and command palette',
  skipLink: 'Keyboard skip link',
};

function LayersDetails() {
  return (
    <>
      <div className="foundation-stack" aria-label="Site stacking layers from background to skip link">
        {Object.entries(layerScale).map(([name, value], index) => (
          <div
            key={name}
            style={{
              zIndex: Number(value),
              marginInlineStart: `${index * 0.65}rem`,
              marginTop: index ? '-0.5rem' : '0',
            }}
          >
            <strong>{name}</strong>
            <code>{value}</code>
          </div>
        ))}
      </div>
      <dl className="system-layout-scale">
        {(Object.keys(layerScale) as (keyof typeof layerScale)[]).map((name) => (
          <div key={name}>
            <dt>
              <code>--site-layer-{name}</code>
            </dt>
            <dd>
              {layerScale[name]} · {layerUsage[name]}
            </dd>
          </div>
        ))}
      </dl>
      <p>The native dialog top layer sits above these document stacking contexts; it is not a z-index token.</p>
      <h3>Inherited Panda elevation</h3>
      <div className="system-shape-grid">
        {shadowKeys.map((name) => (
          <div key={name}>
            <div className="system-shape" style={{ boxShadow: tokenValue('shadows', name) }} />
            <code>shadows.{name}</code>
            <span>{tokenValue('shadows', name)}</span>
          </div>
        ))}
      </div>
      <TokenTable group="blurs" keys={['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl']} heading="Blur radius" />
    </>
  );
}

function SizingDetails() {
  return (
    <>
      <h3>Content widths</h3>
      <div className="foundation-width-scale">
        {(['reading', 'content', 'shell'] as const).map((name) => (
          <div key={name}>
            <code>
              {name} · {layoutScale[name]}
            </code>
            <span style={{ width: `${(parseFloat(layoutScale[name]) / parseFloat(layoutScale.shell)) * 100}%` }} />
          </div>
        ))}
      </div>
      <TokenTable group="breakpoints" keys={breakpointKeys} heading="Responsive breakpoints" />
      <h3>Aspect ratios</h3>
      <div className="system-shape-grid">
        {aspectRatioKeys.map((key) => (
          <div key={key}>
            <div
              className="system-shape foundation-aspect-preview"
              style={{ aspectRatio: tokenValue('aspectRatios', key), width: '100%' }}
            />
            <code>aspectRatios.{key}</code>
            <span>{tokenValue('aspectRatios', key)}</span>
          </div>
        ))}
      </div>
      <details className="foundation-disclosure">
        <summary>Inherited Panda sizing tokens</summary>
        <TokenTable group="sizes" keys={steps} heading="Numeric sizing" bars />
        <TokenTable group="sizes" keys={widths} heading="Named widths" />
      </details>
    </>
  );
}

export function FoundationDetails({ section }: { section: SystemScaleSection }) {
  switch (section) {
    case 'color':
      return <PresetColorFamilies />;
    case 'type':
      return <TypographyDetails />;
    case 'spacing':
      return (
        <details className="foundation-disclosure">
          <summary>Inherited Panda spacing</summary>
          <TokenTable group="spacing" keys={steps} heading="Numeric spacing" bars />
        </details>
      );
    case 'shape':
      return (
        <details className="foundation-disclosure">
          <summary>Inherited Panda shape tokens</summary>
          <TokenTable
            group="radii"
            keys={['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl', 'full']}
            heading="Radii"
          />
          <TokenTable group="borders" keys={['none']} heading="Border reset" />
        </details>
      );
    case 'motion':
      return <MotionDetails />;
    case 'layout':
      return <SizingDetails />;
    case 'layers':
      return <LayersDetails />;
  }
}
