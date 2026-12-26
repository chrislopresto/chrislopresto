import type { MetaFunction } from 'react-router';
import { NavLink } from 'react-router';
import { paletteIds, palettes, type Palette, type PaletteMode } from '../styles/palette';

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
              {token === 'accentInk' ? 'On accent' : token}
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
