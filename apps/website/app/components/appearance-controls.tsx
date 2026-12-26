import { useSyncExternalStore } from 'react';
import { RiComputerLine, RiMoonLine, RiSunLine } from '@remixicon/react';
import { useColorMode } from '../styles/color-mode';
import { DEFAULT_PALETTE, paletteIds, palettes, usePalette } from '../styles/palette';

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function AppearanceControls() {
  const { preference, setLight, setDark, matchSystem } = useColorMode();
  const { palette, setPalette } = usePalette();
  // Keep server and first hydration markup consistent; the root script applies
  // the saved colors before paint. Then update the control indicators.
  const hydrated = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
  const activeMode = hydrated ? preference : 'system';
  const activePalette = hydrated ? palette : DEFAULT_PALETTE;

  return (
    <div className="appearance-controls">
      <div role="group" aria-label="Color mode" className="mode-options">
        <button
          type="button"
          aria-label="Light mode"
          title="Light"
          aria-pressed={activeMode === 'light'}
          onClick={setLight}
        >
          <RiSunLine aria-hidden="true" size={19} />
        </button>
        <button
          type="button"
          aria-label="Dark mode"
          title="Dark"
          aria-pressed={activeMode === 'dark'}
          onClick={setDark}
        >
          <RiMoonLine aria-hidden="true" size={19} />
        </button>
        <button
          type="button"
          aria-label="Match system color mode"
          title="System"
          aria-pressed={activeMode === 'system'}
          onClick={matchSystem}
        >
          <RiComputerLine aria-hidden="true" size={18} />
        </button>
      </div>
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
            <span style={{ background: palettes[id].swatch }} aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
}
