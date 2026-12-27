import { paletteIds, palettes, primitiveColors, primitiveLabels } from '../../styles/palette';
import {
  borderScale,
  fontScale,
  layoutScale,
  leadingScale,
  printScale,
  radiusScale,
  spacingScale,
  typeScale,
  trackingScale,
  weightScale,
} from '../../../theme/system-scales';
import { Heading } from '../heading/heading';
import { Wordmark } from '../wordmark/wordmark';

const colorModes = ['light', 'dark'] as const;

export function SystemScales() {
  return (
    <article className="system-scales">
      <header className="system-scales-header">
        <h1 className="display-type">Design system</h1>
        <Wordmark variant="flat" />
      </header>
      <section aria-labelledby="system-color">
        <h2 id="system-color">Color</h2>
        <dl className="primitive-swatches">
          {(Object.keys(primitiveColors) as (keyof typeof primitiveColors)[]).map((color) => (
            <div key={color}>
              <dt>
                <span className="primitive-swatch" style={{ background: primitiveColors[color] }} aria-hidden="true" />
                {primitiveLabels[color]}
              </dt>
              <dd>{primitiveColors[color]}</dd>
            </div>
          ))}
        </dl>
        <h3>Semantic palettes</h3>
        <div className="system-palette-list">
          {paletteIds.map((id) => (
            <section key={id} className="system-palette">
              <h4>{palettes[id].label}</h4>
              <div className="palette-pair">
                {colorModes.map((mode) => (
                  <div key={mode} className="system-palette-mode" data-palette={id} data-color-mode={mode}>
                    <div className="system-palette-preview">
                      <span className="system-palette-mode-label">{mode}</span>
                      <Wordmark variant="flat" />
                      <div className="system-palette-mini-controls">
                        <span>Link</span>
                        <span>Highlight</span>
                        <span>Accent</span>
                      </div>
                    </div>
                    <dl className="system-semantic-swatches">
                      {Object.entries(palettes[id][mode]).map(([name, hex]) => (
                        <div key={name}>
                          <dt>
                            <span style={{ background: hex }} aria-hidden="true" />
                            {name.replace(/([A-Z])/g, ' $1')}
                          </dt>
                          <dd>{hex}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>
      <section aria-labelledby="system-type">
        <h2 id="system-type">Typography</h2>
        <div className="system-font-samples">
          {(Object.keys(fontScale) as (keyof typeof fontScale)[]).map((font) => (
            <div key={font}>
              <div className="system-font-sample" style={{ fontFamily: `var(--site-font-${font})` }}>
                Aa 01
              </div>
              <div>
                <strong>{{ brand: 'Marvin Visions Big', heading: 'Space Grotesk', sans: 'System sans' }[font]}</strong>
              </div>
              <code>fonts.site.{font}</code>
            </div>
          ))}
        </div>
        <h3>Typography roles</h3>
        <div className="system-role-samples">
          <div>
            <code>title · fonts.site.brand</code>
            <Heading as="h5" variant="title">
              Good Things
            </Heading>
          </div>
          <div>
            <code>
              section · fonts.site.heading · weight {weightScale.section} · line {leadingScale.section} · tracking{' '}
              {trackingScale.section}
            </code>
            <div
              className="section-type"
              style={{
                fontFamily: 'var(--site-font-heading)',
                fontSize: 'var(--site-type-section)',
                fontWeight: 'var(--site-weight-section)',
                lineHeight: 'var(--site-leading-section)',
                letterSpacing: 'var(--site-tracking-section)',
              }}
            >
              Performances
            </div>
          </div>
          <div>
            <code>
              heading · fonts.site.heading · weight {weightScale.heading} · line {leadingScale.heading} · tracking{' '}
              {trackingScale.heading}
            </code>
            <div
              className="content-heading-type"
              style={{
                fontFamily: 'var(--site-font-heading)',
                fontSize: 'var(--site-type-heading)',
                fontWeight: 'var(--site-weight-heading)',
                lineHeight: 'var(--site-leading-heading)',
                letterSpacing: 'var(--site-tracking-heading)',
              }}
            >
              Conference Talks
            </div>
          </div>
          <div>
            <code>body · fonts.site.sans</code>
            <p>Selected session work. Pick your player.</p>
          </div>
        </div>
        <h3>Font sizes</h3>
        <dl className="system-type-scale">
          {Object.entries(typeScale)
            .reverse()
            .map(([name, value]) => (
              <div key={name}>
                <dt>
                  <code>fontSizes.site.{name}</code>
                  <span>{value}</span>
                </dt>
                <dd style={{ fontSize: `var(--site-type-${name})` }}>Aa Bb 0123</dd>
              </div>
            ))}
        </dl>
      </section>
      <section aria-labelledby="system-spacing">
        <h2 id="system-spacing">Spacing</h2>
        <dl className="system-spacing-scale">
          {Object.entries(spacingScale).map(([name, value]) => (
            <div key={name}>
              <dt>
                <code>spacing.site.{name}</code>
                <span>{value}</span>
              </dt>
              <dd>
                <span style={{ width: `var(--site-spacing-${name})` }} />
              </dd>
            </div>
          ))}
        </dl>
      </section>
      <section aria-labelledby="system-shape">
        <h2 id="system-shape">Borders & radii</h2>
        <div className="system-shape-grid">
          {Object.entries(radiusScale).map(([name, value]) => (
            <div key={name}>
              <div className="system-shape" style={{ borderRadius: `var(--site-radius-${name})` }} />
              <code>radii.site.{name}</code>
              <span>{value}</span>
            </div>
          ))}
          {Object.entries(borderScale).map(([name, value]) => (
            <div key={name}>
              <div className="system-shape" style={{ borderWidth: `var(--site-border-${name})` }} />
              <code>borderWidths.site.{name}</code>
              <span>{value}</span>
            </div>
          ))}
          <div>
            <div className="system-shape system-print-sample" />
            <code>print registration</code>
            <span>{printScale.offset} per step</span>
          </div>
        </div>
      </section>
      <section aria-labelledby="system-layout">
        <h2 id="system-layout">Layout</h2>
        <dl className="system-layout-scale">
          {Object.entries(layoutScale).map(([name, value]) => (
            <div key={name}>
              <dt>
                <code>{name}</code>
              </dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </article>
  );
}
