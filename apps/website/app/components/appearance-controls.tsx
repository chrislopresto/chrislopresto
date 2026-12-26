import { RiComputerLine, RiMoonLine, RiSunLine } from '@remixicon/react';
import { useColorMode } from '../styles/color-mode';
import { paletteIds, palettes, usePalette } from '../styles/palette';

export function AppearanceControls() {
  const { preference, setLight, setDark, matchSystem } = useColorMode();
  const { palette, setPalette } = usePalette();

  return (
    <div className="appearance-controls">
      <div role="group" aria-label="Color mode" className="mode-options">
        <button
          type="button"
          aria-label="Light mode"
          title="Light"
          aria-pressed={preference === 'light'}
          onClick={setLight}
        >
          <RiSunLine aria-hidden="true" size={19} />
        </button>
        <button
          type="button"
          aria-label="Dark mode"
          title="Dark"
          aria-pressed={preference === 'dark'}
          onClick={setDark}
        >
          <RiMoonLine aria-hidden="true" size={19} />
        </button>
        <button
          type="button"
          aria-label="Match system color mode"
          title="System"
          aria-pressed={preference === 'system'}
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
            aria-pressed={id === palette}
            onClick={() => setPalette(id)}
          >
            <span style={{ background: palettes[id].swatch }} aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
}
