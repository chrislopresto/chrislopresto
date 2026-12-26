import type { MetaFunction } from 'react-router';
import { NavLink } from 'react-router';
import {
  paletteIds,
  palettes,
  primitiveColors,
  primitiveLabels,
  type Palette,
  type PaletteMode,
} from '../styles/palette';

export const meta: MetaFunction = () => [
  { title: 'Chris LoPresto | Design system' },
  { name: 'robots', content: 'noindex, nofollow' },
];

function PaletteSample({ palette, mode }: { palette: Palette; mode: PaletteMode }) {
  const tokens = palettes[palette][mode];
  return (
    <section className="palette-sample" data-palette={palette} data-color-mode={mode}>
      <h3>{mode === 'light' ? 'Light' : 'Dark'}</h3>
      <div className="palette-sample-heading">
        <span className="display-type">Chris LoPresto</span>
        <span className="site-dot" aria-hidden="true" />
      </div>
      <p className="sample-body">Engineering leader. Musician.</p>
      <div className="sample-controls">
        <NavLink className="sample-text-link" to="/thoughts">
          Thoughts ↗
        </NavLink>
        <NavLink className="sample-button" to="/music">
          Music ↗
        </NavLink>
      </div>
      <div className="sample-surface">About Chris</div>
      <dl className="sample-swatches">
        {Object.entries(tokens).map(([token, hex]) => (
          <div key={token}>
            <dt>
              <span style={{ background: hex }} aria-hidden="true" />
              {token === 'accentInk' ? 'On accent' : token === 'highlightInk' ? 'On highlight' : token}
            </dt>
            <dd>{hex}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default function DesignSystem() {
  return (
    <article className="site-reference">
      <h1 className="display-type">Color palettes</h1>
      <section className="reference-primitives">
        <h2>Core colors</h2>
        <dl className="primitive-swatches">
          {(Object.keys(primitiveColors) as (keyof typeof primitiveColors)[]).map((key) => (
            <div key={key}>
              <dt>
                <span style={{ background: primitiveColors[key] }} className="primitive-swatch" aria-hidden="true" />
                {primitiveLabels[key]}
              </dt>
              <dd>{primitiveColors[key]}</dd>
            </div>
          ))}
        </dl>
      </section>
      {paletteIds.map((id) => (
        <section key={id} className="palette-comparison">
          <h2>{palettes[id].label}</h2>
          <div className="palette-pair">
            <PaletteSample palette={id} mode="light" />
            <PaletteSample palette={id} mode="dark" />
          </div>
        </section>
      ))}
      <section className="reference-type">
        <h2>Typography</h2>
        <p className="display-type reference-display">Chris LoPresto</p>
        <p>Fraunces · Display</p>
        <p className="reference-body">Engineering leader. Musician.</p>
        <p>System sans-serif · Text and controls</p>
      </section>
    </article>
  );
}
