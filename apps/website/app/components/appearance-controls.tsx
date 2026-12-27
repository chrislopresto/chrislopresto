import '../styles/site-navigation.css';
import { useSyncExternalStore } from 'react';
import { RiCheckLine, RiComputerLine, RiMoonLine, RiSunLine } from '@remixicon/react';
import { useColorMode } from '../styles/color-mode';
import { DEFAULT_PALETTE, paletteIds, palettes, primitiveColors, usePalette } from '../styles/palette';

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

const palettePairs = {
  teal: [primitiveColors.teal, primitiveColors.pink],
  turquoise: [primitiveColors.turquoise, primitiveColors.mint],
  sage: [primitiveColors.sage, primitiveColors.gold],
  blackwhite: [primitiveColors.black, primitiveColors.white],
} as const;

type AppearanceControlsProps = { presentation?: 'compact' | 'labeled' };

export function AppearanceControls({ presentation = 'compact' }: AppearanceControlsProps) {
  const { preference, setLight, setDark, matchSystem } = useColorMode();
  const { palette, setPalette } = usePalette();
  // Keep server and first hydration markup consistent; the root script applies
  // the saved colors before paint. Then update the control indicators.
  const hydrated = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
  const activeMode = hydrated ? preference : 'system';
  const activePalette = hydrated ? palette : DEFAULT_PALETTE;

  return (
    <div className={`appearance-controls appearance-controls--${presentation}`}>
      <div className="appearance-group">
        {presentation === 'labeled' && <h2>Color Mode</h2>}
        <div role="group" aria-label="Color mode" className="mode-options">
          <button
            type="button"
            aria-label="Light mode"
            title="Light"
            aria-pressed={activeMode === 'light'}
            onClick={setLight}
          >
            <RiSunLine aria-hidden="true" size={19} />
            {presentation === 'labeled' && <span>Light</span>}
          </button>
          <button
            type="button"
            aria-label="Dark mode"
            title="Dark"
            aria-pressed={activeMode === 'dark'}
            onClick={setDark}
          >
            <RiMoonLine aria-hidden="true" size={19} />
            {presentation === 'labeled' && <span>Dark</span>}
          </button>
          <button
            type="button"
            aria-label="Match system color mode"
            title="System"
            aria-pressed={activeMode === 'system'}
            onClick={matchSystem}
          >
            <RiComputerLine aria-hidden="true" size={18} />
            {presentation === 'labeled' && <span>System</span>}
          </button>
        </div>
      </div>
      <div className="appearance-group">
        {presentation === 'labeled' && <h2>Color Palette</h2>}
        <div role="group" aria-label="Color palette" className="palette-options">
          {paletteIds.map((id) => (
            <button
              key={id}
              type="button"
              aria-label={`${palettes[id].label} palette`}
              title={palettes[id].label}
              aria-pressed={id === activePalette}
              onClick={() => setPalette(id)}
            >
              <span className="appearance-swatch-pair" aria-hidden="true">
                {palettePairs[id].map((color) => (
                  <span key={color} className="appearance-swatch" style={{ background: color }} />
                ))}
              </span>
              {presentation === 'labeled' && (
                <>
                  <span className="appearance-option-label">{palettes[id].label}</span>
                  <RiCheckLine className="appearance-selection-check" aria-hidden="true" size={15} />
                </>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
