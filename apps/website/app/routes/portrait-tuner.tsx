import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import type { MetaFunction } from 'react-router';
import { Page } from '../components/page/page';
import { Select } from '../components/select/select';
import { Wordmark } from '../components/wordmark/wordmark';
import { DEFAULT_PALETTE, palettes, parsePalette, primitiveColors, type Palette } from '../styles/palette';
import portrait from '../images/share-natural-headshot.jpg';
import '../styles/portrait-tuner.css';

export const meta: MetaFunction = () => [
  { title: 'Chris LoPresto | Portrait tuner' },
  { name: 'robots', content: 'noindex, nofollow, noimageindex' },
];

type Treatment = {
  detail: number;
  ink: number;
  spacing: number;
  dotSize: number;
  registration: 'off' | 'color' | 'ink';
  offset: number;
  registrationOpacity: number;
  smoothing: number;
  threshold: number;
};

const presets = {
  'Selected treatment': {
    detail: 64,
    ink: 50,
    spacing: 7,
    dotSize: 2.2,
    registration: 'color',
    offset: 6,
    registrationOpacity: 69,
    smoothing: 4,
    threshold: 237,
  },
  Natural: {
    detail: 100,
    ink: 0,
    spacing: 4,
    dotSize: 0.9,
    registration: 'off',
    offset: 6,
    registrationOpacity: 70,
    smoothing: 4,
    threshold: 237,
  },
  'Subtle print': {
    detail: 96,
    ink: 34,
    spacing: 4,
    dotSize: 0.9,
    registration: 'off',
    offset: 6,
    registrationOpacity: 70,
    smoothing: 4,
    threshold: 237,
  },
  'Coarse dots': {
    detail: 64,
    ink: 95,
    spacing: 7,
    dotSize: 2.2,
    registration: 'off',
    offset: 6,
    registrationOpacity: 70,
    smoothing: 4,
    threshold: 237,
  },
  Registration: {
    detail: 82,
    ink: 70,
    spacing: 6,
    dotSize: 1.7,
    registration: 'color',
    offset: 7,
    registrationOpacity: 72,
    smoothing: 5,
    threshold: 237,
  },
} satisfies Record<string, Treatment>;

const WIDTH = 275;
const HEIGHT = 295;

/** The white, edge-connected paper is excluded; highlights inside the subject
 * are retained. A box average smooths the actual outer contour, not the photo. */
function silhouette(image: HTMLImageElement, threshold: number, smoothing: number) {
  const surface = document.createElement('canvas');
  surface.width = WIDTH;
  surface.height = HEIGHT;
  const ctx = surface.getContext('2d', { willReadFrequently: true });
  if (!ctx) return new Uint8Array(WIDTH * HEIGHT);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  const scale = Math.min(WIDTH / image.naturalWidth, HEIGHT / image.naturalHeight);
  const w = image.naturalWidth * scale;
  const h = image.naturalHeight * scale;
  ctx.drawImage(image, (WIDTH - w) / 2, HEIGHT - h, w, h);
  const pixels = ctx.getImageData(0, 0, WIDTH, HEIGHT).data;
  const count = WIDTH * HEIGHT;
  const background = new Uint8Array(count);
  const queue = new Int32Array(count);
  let end = 0;
  function visit(i: number) {
    if (background[i]) return;
    const n = i * 4;
    const light = (pixels[n] + pixels[n + 1] + pixels[n + 2]) / 3;
    if (light < threshold) return;
    background[i] = 1;
    queue[end++] = i;
  }
  for (let x = 0; x < WIDTH; x++) {
    visit(x);
    visit((HEIGHT - 1) * WIDTH + x);
  }
  for (let y = 0; y < HEIGHT; y++) {
    visit(y * WIDTH);
    visit(y * WIDTH + WIDTH - 1);
  }
  for (let cursor = 0; cursor < end; cursor++) {
    const i = queue[cursor];
    const x = i % WIDTH;
    if (x > 0) visit(i - 1);
    if (x < WIDTH - 1) visit(i + 1);
    if (i >= WIDTH) visit(i - WIDTH);
    if (i < count - WIDTH) visit(i + WIDTH);
  }
  const subject = background.map((value) => 1 - value);
  const radius = Math.round(smoothing / 2);
  if (!radius) return subject;
  const stride = WIDTH + 1;
  const integral = new Uint32Array(stride * (HEIGHT + 1));
  for (let y = 0; y < HEIGHT; y++) {
    let row = 0;
    for (let x = 0; x < WIDTH; x++) {
      row += subject[y * WIDTH + x];
      integral[(y + 1) * stride + x + 1] = row + integral[y * stride + x + 1];
    }
  }
  return subject.map((_, i) => {
    const x = i % WIDTH;
    const y = Math.floor(i / WIDTH);
    const x0 = Math.max(0, x - radius);
    const x1 = Math.min(WIDTH, x + radius + 1);
    const y0 = Math.max(0, y - radius);
    const y1 = Math.min(HEIGHT, y + radius + 1);
    const sum =
      integral[y1 * stride + x1] - integral[y0 * stride + x1] - integral[y1 * stride + x0] + integral[y0 * stride + x0];
    return sum / ((x1 - x0) * (y1 - y0)) > 0.51 ? 1 : 0;
  });
}

function RegistrationContour({
  image,
  treatment,
  palette,
}: {
  image: HTMLImageElement | null;
  treatment: Treatment;
  palette: Palette;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { registration, offset, registrationOpacity, smoothing, threshold } = treatment;
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    if (!image || registration === 'off') return;
    const mask = silhouette(image, threshold, smoothing);
    const output = ctx.createImageData(WIDTH, HEIGHT);
    const step = Math.max(1, Math.round(offset / 2));
    const colors =
      registration === 'color'
        ? [primitiveColors.turquoise, primitiveColors.pink, primitiveColors.gold]
        : [palettes[palette].light.ink];
    const rgb = colors.map((hex) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16)));
    function present(x: number, y: number) {
      return x >= 0 && x < WIDTH && y >= 0 && y < HEIGHT && mask[y * WIDTH + x];
    }
    for (let y = 0; y < HEIGHT; y++) {
      for (let x = 0; x < WIDTH; x++) {
        const i = y * WIDTH + x;
        if (mask[i]) continue;
        let color: number[] | undefined;
        if (registration === 'ink') {
          if (present(x - step, y) || present(x + step, y) || present(x, y - step) || present(x, y + step))
            color = rgb[0];
        } else {
          for (let layer = 0; layer < rgb.length; layer++) {
            const distance = Math.max(1, Math.round((step * (layer + 1)) / rgb.length));
            if (present(x - distance, y - distance)) {
              color = rgb[layer];
              break;
            }
          }
        }
        if (color) {
          output.data.set(color, i * 4);
          output.data[i * 4 + 3] = Math.round(registrationOpacity * 2.55);
        }
      }
    }
    ctx.putImageData(output, 0, 0);
  }, [image, palette, registration, offset, registrationOpacity, smoothing, threshold]);
  return (
    <canvas aria-hidden="true" className="portrait-tuner-registration" ref={canvas} width={WIDTH} height={HEIGHT} />
  );
}

function Range({
  label,
  value,
  min,
  max,
  step = 1,
  suffix = '',
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  onChange: (value: number) => void;
}) {
  const id = useId();
  return (
    <label className="portrait-tuner-range" htmlFor={id}>
      <span>
        {label}
        <output aria-hidden="true">
          {value}
          {suffix}
        </output>
      </span>
      <input
        id={id}
        type="range"
        aria-label={label}
        aria-valuetext={String(value) + suffix}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

export default function PortraitTuner() {
  const [palette, setPalette] = useState<Palette>(DEFAULT_PALETTE);
  const [page, setPage] = useState<'home' | 'thoughts'>('home');
  const [treatment, setTreatment] = useState<Treatment>(presets['Selected treatment']);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [status, setStatus] = useState('');
  const update = <K extends keyof Treatment>(key: K, value: Treatment[K]) =>
    setTreatment((previous) => ({ ...previous, [key]: value }));

  useEffect(() => {
    const asset = new Image();
    asset.onload = () => setImage(asset);
    asset.src = portrait;
    return () => {
      asset.onload = null;
    };
  }, []);

  const settings = { palette, page, ...treatment };
  const grid = treatment.spacing / 12;
  const dot = treatment.dotSize / 12;
  const style = {
    '--portrait-detail': treatment.detail / 100,
    '--portrait-ink': treatment.ink / 100,
    '--portrait-grid': grid + 'cqw',
    '--portrait-dot': dot + 'cqw',
    '--portrait-dot-feather': dot + 0.0375 + 'cqw',
  } as CSSProperties;

  return (
    <Page className="portrait-tuner">
      <Page.Header title="Portrait tuner">
        <p>
          Fine-tune the print treatment directly on your original portrait. This is an unlisted design study. Anyone
          with its URL can access it.
        </p>
        <a href="/press-kit">Back to press kit</a>
      </Page.Header>
      <Page.Section aria-label="Live card preview" className="portrait-tuner-layout">
        <div className="portrait-tuner-preview-shell">
          <div className="portrait-tuner-preview" data-palette={palette} data-color-mode="light" style={style}>
            <div className="portrait-tuner-preview-copy">
              <Wordmark variant="name-registration" />
              <p>
                {page === 'home' ? (
                  <>
                    Engineering leader.
                    <br />
                    Musician.
                  </>
                ) : (
                  <>
                    Deep Thoughts.
                    <br />
                    Allegedly.
                  </>
                )}
              </p>
            </div>
            <div className="portrait-tuner-subject">
              <RegistrationContour image={image} treatment={treatment} palette={palette} />
              <img
                className="portrait-tuner-natural"
                src={portrait}
                alt="Original monochrome portrait of Chris LoPresto"
              />
              <img className="portrait-tuner-dots" src={portrait} alt="" aria-hidden="true" />
            </div>
          </div>
          <p className="portrait-tuner-caption">Live card composition · 1200 × 630 reference</p>
        </div>
        <div className="portrait-tuner-controls">
          <div className="portrait-tuner-options">
            <label htmlFor="portrait-palette">
              Palette
              <Select
                id="portrait-palette"
                value={palette}
                aria-label="Preview palette"
                onChange={(event) => {
                  const selected = parsePalette(event.target.value);
                  if (selected) setPalette(selected);
                }}
              >
                {Object.entries(palettes).map(([id, value]) => (
                  <option key={id} value={id}>
                    {value.label}
                  </option>
                ))}
              </Select>
            </label>
            <label htmlFor="portrait-card">
              Card
              <Select
                id="portrait-card"
                value={page}
                aria-label="Card"
                onChange={(event) => setPage(event.target.value as 'home' | 'thoughts')}
              >
                <option value="home">Home</option>
                <option value="thoughts">Thoughts</option>
              </Select>
            </label>
          </div>
          <fieldset>
            <legend>Presets</legend>
            <div className="portrait-tuner-presets">
              {Object.entries(presets).map(([name, values]) => (
                <button
                  type="button"
                  key={name}
                  className="portrait-tuner-button"
                  aria-pressed={JSON.stringify(values) === JSON.stringify(treatment)}
                  onClick={() => setTreatment(values)}
                >
                  {name}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Photographic print</legend>
            <Range
              label="Photo detail"
              value={treatment.detail}
              min={0}
              max={100}
              suffix="%"
              onChange={(value) => update('detail', value)}
            />
            <Range
              label="Dot ink"
              value={treatment.ink}
              min={0}
              max={100}
              suffix="%"
              onChange={(value) => update('ink', value)}
            />
            <Range
              label="Dot grid spacing"
              value={treatment.spacing}
              min={2}
              max={16}
              suffix=" px"
              onChange={(value) => update('spacing', value)}
            />
            <Range
              label="Dot radius"
              value={treatment.dotSize}
              min={0.3}
              max={5}
              step={0.1}
              suffix=" px"
              onChange={(value) => update('dotSize', value)}
            />
          </fieldset>
          <fieldset>
            <legend>Contour registration</legend>
            <label className="portrait-tuner-registration-select" htmlFor="portrait-registration">
              Treatment
              <Select
                id="portrait-registration"
                aria-label="Registration treatment"
                value={treatment.registration}
                onChange={(event) => update('registration', event.target.value as Treatment['registration'])}
              >
                <option value="off">Off</option>
                <option value="color">Color registration</option>
                <option value="ink">Ink contour</option>
              </Select>
            </label>
            {treatment.registration !== 'off' && (
              <>
                <Range
                  label="Offset"
                  value={treatment.offset}
                  min={2}
                  max={24}
                  suffix=" px"
                  onChange={(value) => update('offset', value)}
                />
                <Range
                  label="Registration opacity"
                  value={treatment.registrationOpacity}
                  min={10}
                  max={100}
                  suffix="%"
                  onChange={(value) => update('registrationOpacity', value)}
                />
                <Range
                  label="Contour smoothing"
                  value={treatment.smoothing}
                  min={0}
                  max={20}
                  suffix=" px"
                  onChange={(value) => update('smoothing', value)}
                />
                <Range
                  label="Paper threshold"
                  value={treatment.threshold}
                  min={190}
                  max={250}
                  onChange={(value) => update('threshold', value)}
                />
              </>
            )}
            <p>Higher smoothing rounds off fine hair spikes. The contour stays outside the photograph.</p>
          </fieldset>
          <div className="portrait-tuner-copy">
            <button
              type="button"
              className="portrait-tuner-button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(JSON.stringify(settings, null, 2));
                  setStatus('Settings copied.');
                } catch {
                  setStatus('Select the settings below and copy them.');
                }
              }}
            >
              Copy settings
            </button>
            <span role="status">{status}</span>
            <details>
              <summary>View settings</summary>
              <pre>{JSON.stringify(settings, null, 2)}</pre>
            </details>
          </div>
        </div>
      </Page.Section>
    </Page>
  );
}
