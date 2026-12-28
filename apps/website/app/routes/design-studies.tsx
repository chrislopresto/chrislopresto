import { wordmarkGeometry } from '../../theme/wordmark';
import { useState, type CSSProperties } from 'react';
import type { MetaFunction } from 'react-router';
import { SiteNavLink as NavLink } from '../styles/page-transition';
import {
  paletteIds,
  palettes,
  primitiveColors,
  primitiveLabels,
  type Palette,
  type PaletteMode,
} from '../styles/palette';

export const meta: MetaFunction = () => [
  { title: 'Chris LoPresto | Design studies' },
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

type WordmarkPosition = 'first' | 'last' | 'both';
type WordmarkTreatment = 'plain' | 'outline' | 'ball-register' | 'name-register';
type WordmarkFont = 'fraunces' | 'marvin';

const wordmarkStudies: { label: string; position: WordmarkPosition; treatment: WordmarkTreatment }[] = [
  { label: 'First o', position: 'first', treatment: 'plain' },
  { label: 'Last o', position: 'last', treatment: 'plain' },
  { label: 'Both o’s', position: 'both', treatment: 'plain' },
  { label: 'Both o’s · outlined disks', position: 'both', treatment: 'outline' },
  { label: 'First o · disk registration', position: 'first', treatment: 'ball-register' },
  { label: 'Last o · name registration', position: 'last', treatment: 'name-register' },
];

function Wordmark({
  position,
  treatment,
  font,
  diskScale,
}: {
  position: WordmarkPosition;
  treatment: WordmarkTreatment;
  font: WordmarkFont;
  diskScale?: number;
}) {
  const first = position === 'first' || position === 'both';
  const last = position === 'last' || position === 'both';
  const disk =
    diskScale === undefined ? (
      <span className="wordmark-disk" />
    ) : (
      <span className="wordmark-disk-slot" style={{ '--disk-scale': diskScale } as CSSProperties}>
        <span className="wordmark-disk" />
      </span>
    );
  return (
    <div className={`wordmark wordmark--${font} wordmark--${treatment}`} role="img" aria-label="Chris LoPresto">
      <span aria-hidden="true">
        Chris{' '}
        <span className="wordmark-surname">
          L{first ? disk : 'o'}Prest{last ? disk : 'o'}
        </span>
      </span>
    </div>
  );
}

function WordmarkStudies() {
  const [mode, setMode] = useState<PaletteMode>('light');
  const registrationColors = {
    '--wordmark-cyan': primitiveColors.turquoise,
    '--wordmark-pink': primitiveColors.pink,
    '--wordmark-gold': primitiveColors.gold,
  } as CSSProperties;

  return (
    <section className="reference-type wordmark-reference" id="wordmarks">
      <div className="wordmark-reference-heading">
        <h2>Wordmarks</h2>
        <span>Turquoise + Mint</span>
        <div className="wordmark-mode" role="group" aria-label="Wordmark preview color mode">
          {(['light', 'dark'] as const).map((value) => (
            <button key={value} type="button" aria-pressed={mode === value} onClick={() => setMode(value)}>
              {value === 'light' ? 'Light' : 'Dark'}
            </button>
          ))}
        </div>
      </div>
      <div className="wordmark-studies" data-palette="turquoise" data-color-mode={mode} style={registrationColors}>
        {wordmarkStudies.map(({ label, position, treatment }) => (
          <div key={label} className="wordmark-study">
            <h3>{label}</h3>
            <div className="reference-specimen-grid">
              <div className="wordmark-specimen">
                <p>Fraunces</p>
                <Wordmark position={position} treatment={treatment} font="fraunces" />
              </div>
              <div className="wordmark-specimen">
                <p>Marvin Visions Big</p>
                <Wordmark position={position} treatment={treatment} font="marvin" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function WordmarkSizes() {
  const [mode, setMode] = useState<PaletteMode>('dark');
  const [flatColor, setFlatColor] = useState<keyof typeof primitiveColors>('orange');
  const registrationColors = {
    '--wordmark-cyan': primitiveColors.turquoise,
    '--wordmark-pink': primitiveColors.pink,
    '--wordmark-gold': primitiveColors.gold,
  } as CSSProperties;

  return (
    <section className="reference-type wordmark-reference" id="wordmark-sizes">
      <div className="wordmark-reference-heading">
        <h2>Wordmark sizes</h2>
        <span>Marvin Visions Big · First o</span>
        <div className="wordmark-mode" role="group" aria-label="Wordmark size preview color mode">
          {(['light', 'dark'] as const).map((value) => (
            <button key={value} type="button" aria-pressed={mode === value} onClick={() => setMode(value)}>
              {value === 'light' ? 'Light' : 'Dark'}
            </button>
          ))}
        </div>
      </div>
      <div className="wordmark-studies" data-palette="turquoise" data-color-mode={mode} style={registrationColors}>
        {[100, 90, 80, 70, 65].map((size) => (
          <div key={size} className="wordmark-study">
            <h3>{size}%</h3>
            <div className="reference-specimen-grid">
              <div className="wordmark-specimen">
                <p>Full-name registration</p>
                <Wordmark position="first" treatment="name-register" font="marvin" diskScale={size / 100} />
              </div>
              <div className="wordmark-specimen">
                <p>Disk-only registration</p>
                <Wordmark position="first" treatment="ball-register" font="marvin" diskScale={size / 100} />
              </div>
            </div>
          </div>
        ))}
      </div>
      <div
        className="wordmark-studies wordmark-flat-studies"
        data-palette="turquoise"
        data-color-mode={mode}
        style={{ '--flat-ball-color': primitiveColors[flatColor] } as CSSProperties}
      >
        <div className="wordmark-flat-heading">
          <h3>Flat wordmarks</h3>
          <div className="wordmark-flat-colors" role="group" aria-label="Flat disk color">
            {(Object.keys(primitiveColors) as (keyof typeof primitiveColors)[]).map((color) => (
              <button
                key={color}
                type="button"
                aria-label={primitiveLabels[color]}
                title={primitiveLabels[color]}
                aria-pressed={flatColor === color}
                style={{ '--flat-swatch': primitiveColors[color] } as CSSProperties}
                onClick={() => setFlatColor(color)}
              />
            ))}
          </div>
        </div>
        <div className="reference-specimen-grid">
          {[100, 90, 80, 70, 65].map((size) => (
            <div className="wordmark-specimen" key={size}>
              <p>{size}%</p>
              <Wordmark position="first" treatment="plain" font="marvin" diskScale={size / 100} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function WordmarkKerning() {
  const [mode, setMode] = useState<PaletteMode>('dark');
  const [color, setColor] = useState<keyof typeof primitiveColors>('orange');
  const sampleStyles = {
    '--wordmark-cyan': primitiveColors.turquoise,
    '--wordmark-pink': primitiveColors.pink,
    '--wordmark-gold': primitiveColors.gold,
    '--wordmark-o-color': primitiveColors[color],
  } as CSSProperties;

  return (
    <section className="reference-type wordmark-reference" id="wordmark-kerning">
      <div className="wordmark-reference-heading">
        <h2>Wordmark kerning</h2>
        <span>Marvin Visions Big · 80% first o</span>
        <div className="wordmark-mode" role="group" aria-label="Kerning preview color mode">
          {(['light', 'dark'] as const).map((value) => (
            <button key={value} type="button" aria-pressed={mode === value} onClick={() => setMode(value)}>
              {value === 'light' ? 'Light' : 'Dark'}
            </button>
          ))}
        </div>
      </div>
      <div className="wordmark-studies" data-palette="turquoise" data-color-mode={mode} style={sampleStyles}>
        <div className="wordmark-flat-heading">
          <h3>First-o color</h3>
          <div className="wordmark-flat-colors" role="group" aria-label="First-o color">
            {(Object.keys(primitiveColors) as (keyof typeof primitiveColors)[]).map((value) => (
              <button
                key={value}
                type="button"
                aria-label={primitiveLabels[value]}
                title={primitiveLabels[value]}
                aria-pressed={color === value}
                style={{ '--flat-swatch': primitiveColors[value] } as CSSProperties}
                onClick={() => setColor(value)}
              />
            ))}
          </div>
        </div>
        <div className="wordmark-study">
          <h3>Reference</h3>
          <div className="reference-specimen-grid">
            <div className="wordmark-specimen">
              <p>Original 80% disk spacing</p>
              <Wordmark position="first" treatment="ball-register" font="marvin" diskScale={0.8} />
            </div>
            <div className="wordmark-specimen">
              <p>Unmodified lettering</p>
              <div className="wordmark wordmark--marvin" role="img" aria-label="Chris LoPresto">
                <span aria-hidden="true">Chris LoPresto</span>
              </div>
            </div>
          </div>
        </div>
        {(
          [
            ['disk', 'Solid disk'],
            ['glyph', 'Marvin letter o'],
          ] as const
        ).map(([shape, label]) => (
          <div className="wordmark-study" key={shape}>
            <h3>{label} · tight spacing</h3>
            <div className="reference-specimen-grid">
              {(
                [
                  ['plain', 'Flat'],
                  ['ball-register', 'Layered o'],
                ] as const
              ).map(([treatment, title]) => (
                <div className="wordmark-specimen" key={treatment}>
                  <p>{title}</p>
                  <div
                    className={`wordmark wordmark--marvin wordmark--${treatment} wordmark--tight`}
                    role="img"
                    aria-label="Chris LoPresto"
                  >
                    <span aria-hidden="true">
                      Chris{' '}
                      <span className="wordmark-surname">
                        L
                        {shape === 'disk' ? (
                          <span className="wordmark-disk-slot" style={{ '--disk-scale': 0.8 } as CSSProperties}>
                            <span className="wordmark-disk" />
                          </span>
                        ) : (
                          <span className="wordmark-glyph-o">o</span>
                        )}
                        Presto
                      </span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

type TuneShape = 'disk' | 'glyph';
type TunePosition = { left: number; right: number; up: number };
type TuneTreatment = 'plain' | 'ball-register' | 'name-register';
type TuneColor = keyof typeof primitiveColors | 'match-text';

const tuneTreatments: Record<TuneTreatment, string> = {
  plain: 'Flat',
  'ball-register': 'O-only registration',
  'name-register': 'Full-name registration',
};

const tunePresets: Record<TuneShape, Record<string, TunePosition>> = {
  disk: {
    Balanced: { left: 1.5, right: 2.5, up: 6 },
    Roomier: { left: 4, right: 5, up: 6 },
    'Previous tight': { left: -2.5, right: -1.5, up: 0 },
  },
  glyph: {
    Balanced: { left: 1.5, right: 2.5, up: 3 },
    Roomier: { left: 4, right: 5, up: 3 },
    'Previous tight': { left: -2.5, right: -2.5, up: 7 },
  },
};

const diskDefaults: Record<TuneTreatment, TunePosition> = {
  plain: {
    left: wordmarkGeometry.flat.left * 100,
    right: wordmarkGeometry.flat.right * 100,
    up: wordmarkGeometry.flat.up * 100,
  },
  'ball-register': {
    left: wordmarkGeometry['o-registration'].left * 100,
    right: wordmarkGeometry['o-registration'].right * 100,
    up: wordmarkGeometry['o-registration'].up * 100,
  },
  'name-register': {
    left: wordmarkGeometry['name-registration'].left * 100,
    right: wordmarkGeometry['name-registration'].right * 100,
    up: wordmarkGeometry['name-registration'].up * 100,
  },
};

function TuningPanel({
  shape,
  color,
  mode,
  guides,
}: {
  shape: TuneShape;
  color: TuneColor;
  mode: PaletteMode;
  guides: boolean;
}) {
  const [treatment, setTreatment] = useState<TuneTreatment>('plain');
  const defaults =
    shape === 'disk'
      ? diskDefaults
      : {
          plain: tunePresets.glyph.Balanced,
          'ball-register': tunePresets.glyph.Balanced,
          'name-register': tunePresets.glyph.Balanced,
        };
  const presets = shape === 'disk' ? { Saved: defaults[treatment], ...tunePresets.disk } : tunePresets.glyph;
  const [positions, setPositions] = useState<Record<TuneTreatment, TunePosition>>(defaults);
  const position = positions[treatment];
  const [copied, setCopied] = useState('');
  const label = shape === 'disk' ? 'Solid disk' : 'Marvin letter o';
  const colorLabel = color === 'match-text' ? `Match text (${palettes.turquoise[mode].ink})` : primitiveLabels[color];
  const settings = `${label} · ${tuneTreatments[treatment]}: 80% · L–O ${position.left}% · O–P ${position.right}% · Up ${position.up}% · ${colorLabel} · ${mode}`;
  function applyPosition(next: TunePosition) {
    setPositions((previous) => ({ ...previous, [treatment]: next }));
    setCopied('');
  }

  return (
    <div className="wordmark-study wordmark-tuning-panel">
      <div className="wordmark-tuning-title">
        <h3>{label}</h3>
        <button type="button" className="wordmark-tuning-button" onClick={() => applyPosition(defaults[treatment])}>
          Reset selected
        </button>
      </div>
      <div className="wordmark-tuning-treatments" role="group" aria-label={`${label} registration treatment`}>
        {(Object.keys(tuneTreatments) as TuneTreatment[]).map((value) => (
          <button
            key={value}
            type="button"
            className="wordmark-tuning-button"
            aria-pressed={treatment === value}
            onClick={() => {
              setTreatment(value);
              setCopied('');
            }}
          >
            {tuneTreatments[value]}
          </button>
        ))}
      </div>
      <div className="wordmark-tuning-presets" role="group" aria-label={`${label} spacing presets`}>
        {Object.entries(presets).map(([name, preset]) => (
          <button
            key={name}
            type="button"
            className="wordmark-tuning-button"
            aria-pressed={Object.keys(preset).every(
              (key) => position[key as keyof TunePosition] === preset[key as keyof TunePosition],
            )}
            onClick={() => applyPosition(preset)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="wordmark-tuning-comparison">
        {(Object.keys(tuneTreatments) as TuneTreatment[]).map((value) => (
          <div
            className="wordmark-specimen"
            key={value}
            data-selected={treatment === value}
            style={
              {
                '--tune-left': positions[value].left / 100,
                '--tune-right': positions[value].right / 100,
                '--tune-up': positions[value].up / 100,
              } as CSSProperties
            }
          >
            <p>{tuneTreatments[value]}</p>
            <div
              className={`wordmark wordmark--marvin wordmark--${value} wordmark--tight wordmark--tunable${guides ? ' wordmark--guides' : ''}`}
              role="img"
              aria-label="Chris LoPresto"
            >
              <span aria-hidden="true">
                Chris{' '}
                <span className="wordmark-surname">
                  L
                  {shape === 'disk' ? (
                    <span className="wordmark-disk-slot" style={{ '--disk-scale': 0.8 } as CSSProperties}>
                      <span className="wordmark-disk" />
                    </span>
                  ) : (
                    <span className="wordmark-glyph-o">o</span>
                  )}
                  <span className="wordmark-tuning-tail">Presto</span>
                </span>
              </span>
            </div>
          </div>
        ))}
      </div>
      <div className="wordmark-tuning-active">Editing: {tuneTreatments[treatment]}</div>
      <div className="wordmark-tuning-controls">
        {(
          [
            ['left', 'L–O spacing', -6, 12],
            ['right', 'O–P spacing', -6, 12],
            ['up', 'Vertical offset (up +)', -10, 14],
          ] as const
        ).map(([key, title, min, max]) => (
          <label key={key}>
            <span>
              {title}
              <output>{position[key]}%</output>
            </span>
            <input
              type="range"
              min={min}
              max={max}
              step={0.5}
              value={position[key]}
              aria-label={`${label}: ${title}`}
              onChange={(event) => applyPosition({ ...position, [key]: Number(event.target.value) })}
            />
          </label>
        ))}
      </div>
      <div className="wordmark-tuning-summary">
        <code>{settings}</code>
        <button
          type="button"
          className="wordmark-tuning-button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(settings);
              setCopied(settings);
            } catch {
              setCopied('');
            }
          }}
        >
          {copied === settings ? 'Copied' : 'Copy settings'}
        </button>
      </div>
    </div>
  );
}

function WordmarkTuning() {
  const [mode, setMode] = useState<PaletteMode>('dark');
  const [guides, setGuides] = useState(false);
  const [color, setColor] = useState<TuneColor>('orange');
  const sampleStyles = {
    '--wordmark-cyan': primitiveColors.turquoise,
    '--wordmark-pink': primitiveColors.pink,
    '--wordmark-gold': primitiveColors.gold,
    '--wordmark-o-color': color === 'match-text' ? palettes.turquoise[mode].ink : primitiveColors[color],
  } as CSSProperties;
  return (
    <section className="reference-type wordmark-reference" id="wordmark-tuning">
      <div className="wordmark-reference-heading">
        <h2>Wordmark positioning</h2>
        <span>80% first o · spacing as % of font size</span>
        <div className="wordmark-mode" role="group" aria-label="Positioning preview color mode">
          {(['light', 'dark'] as const).map((value) => (
            <button key={value} type="button" aria-pressed={mode === value} onClick={() => setMode(value)}>
              {value === 'light' ? 'Light' : 'Dark'}
            </button>
          ))}
        </div>
      </div>
      <div className="wordmark-studies" data-palette="turquoise" data-color-mode={mode} style={sampleStyles}>
        <div className="wordmark-flat-heading">
          <h3>First-o color</h3>
          <div className="wordmark-flat-colors" role="group" aria-label="Positioning first-o color">
            {(Object.keys(primitiveColors) as (keyof typeof primitiveColors)[]).map((value) => (
              <button
                key={value}
                type="button"
                aria-label={primitiveLabels[value]}
                title={primitiveLabels[value]}
                aria-pressed={color === value}
                style={{ '--flat-swatch': primitiveColors[value] } as CSSProperties}
                onClick={() => setColor(value)}
              />
            ))}
            <button
              type="button"
              className="wordmark-match-color"
              aria-label="Match text"
              aria-pressed={color === 'match-text'}
              onClick={() => setColor('match-text')}
            >
              <span style={{ background: palettes.turquoise[mode].ink }} aria-hidden="true" />
              Match text · {palettes.turquoise[mode].ink}
            </button>
          </div>
        </div>
        <div className="wordmark-tuning-guide-control">
          <label>
            <input type="checkbox" checked={guides} onChange={(event) => setGuides(event.target.checked)} />
            Vertical guides
          </label>
          <span>Solid: left O edge · Dashed: right O edge</span>
        </div>
        <TuningPanel shape="disk" color={color} mode={mode} guides={guides} />
        <TuningPanel shape="glyph" color={color} mode={mode} guides={guides} />
      </div>
    </section>
  );
}

export default function DesignStudies() {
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
      <WordmarkTuning />
      <WordmarkKerning />
      <WordmarkSizes />
      <WordmarkStudies />
      <section className="reference-type" id="typography">
        <h2>Typography</h2>
        <div className="reference-specimen-grid">
          <div className="reference-type-specimen">
            <h3>Fraunces</h3>
            <p className="display-type reference-wordmark">Chris LoPresto</p>
          </div>
          <div className="reference-type-specimen">
            <h3>Marvin Visions Big</h3>
            <p className="reference-marvin reference-wordmark">Chris LoPresto</p>
          </div>
        </div>
        <p className="reference-body">Engineering leader. Musician.</p>
        <p>System sans-serif · Text and controls</p>
      </section>

      <section className="reference-type reference-accents" id="accents">
        <h2>Print-inspired accents</h2>
        <div className="reference-specimen-grid">
          <div>
            <h3>Offset border</h3>
            <NavLink
              className="reference-border-example reference-offset"
              style={{
                boxShadow: `4px 4px 0 ${primitiveColors.turquoise}, 8px 8px 0 ${primitiveColors.pink}, 12px 12px 0 ${primitiveColors.gold}`,
              }}
              to="/thoughts"
            >
              <span className="reference-marvin">Thoughts</span>
              <span aria-hidden="true">↗</span>
            </NavLink>
          </div>
          <div>
            <h3>Three-color stripe</h3>
            <NavLink className="reference-border-example reference-stripe" to="/good-things">
              <span className="reference-stripe-bars" aria-hidden="true">
                <span style={{ background: primitiveColors.turquoise }} />
                <span style={{ background: primitiveColors.pink }} />
                <span style={{ background: primitiveColors.gold }} />
              </span>
              <span className="display-type">Good Things</span>
              <span aria-hidden="true">↗</span>
            </NavLink>
          </div>
        </div>
      </section>
    </article>
  );
}
