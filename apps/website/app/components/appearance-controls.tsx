import '../styles/site-navigation.css';
import { useId, useSyncExternalStore } from 'react';
import { Collapsible } from '@base-ui/react/collapsible';
import { RiArrowDownSLine, RiCheckLine, RiPauseLine, RiPlayLine } from '@remixicon/react';
import { DotIcon } from './dot-icon/dot-icon';
import { motionPreferences, useMotionPreference, type MotionPreference } from '../styles/motion-preference';
import { colorModeLabels as modeLabels, useColorMode } from '../styles/color-mode';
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

const motionLabels = { system: 'System', reduced: 'Reduced', on: 'On' } as const;
const motionTitles = { system: 'Match system motion preference', reduced: 'Reduced motion', on: 'Motion on' } as const;

export function MotionPreferenceIcon({ preference }: { preference: MotionPreference }) {
  if (preference === 'system') return <DotIcon name="system" size={18} />;
  return preference === 'reduced' ? (
    <RiPauseLine size={18} aria-hidden="true" />
  ) : (
    <RiPlayLine size={18} aria-hidden="true" />
  );
}

function useAppearanceState() {
  const colorMode = useColorMode();
  const paletteState = usePalette();
  const motionState = useMotionPreference();
  // Keep server and first hydration markup consistent; the root script applies
  // the saved colors before paint. Then update the control indicators.
  const hydrated = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
  const activeMode = hydrated ? colorMode.preference : 'system';
  const activePalette = hydrated ? paletteState.palette : DEFAULT_PALETTE;
  const activeMotion = hydrated ? motionState.motionPreference : 'system';
  return { ...colorMode, ...paletteState, ...motionState, activeMode, activePalette, activeMotion };
}

type AppearanceControlsProps = { presentation?: 'compact' | 'labeled' };

export function AppearanceControls({ presentation = 'compact' }: AppearanceControlsProps) {
  const { setLight, setDark, matchSystem, setPalette, activeMode, activePalette, activeMotion, setMotionPreference } =
    useAppearanceState();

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
            <DotIcon name="sun" size={19} />
            {presentation === 'labeled' && <span>Light</span>}
          </button>
          <button
            type="button"
            aria-label="Dark mode"
            title="Dark"
            aria-pressed={activeMode === 'dark'}
            onClick={setDark}
          >
            <DotIcon name="moon" size={19} />
            {presentation === 'labeled' && <span>Dark</span>}
          </button>
          <button
            type="button"
            aria-label="Match system color mode"
            title="System"
            aria-pressed={activeMode === 'system'}
            onClick={matchSystem}
          >
            <DotIcon name="system" size={18} />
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
      <div className="appearance-group">
        {presentation === 'labeled' && <h2>Motion</h2>}
        <div role="group" aria-label="Motion preference" className="mode-options">
          {motionPreferences.map((preference) => (
            <button
              key={preference}
              type="button"
              aria-label={motionTitles[preference]}
              title={motionTitles[preference]}
              aria-pressed={activeMotion === preference}
              onClick={() => setMotionPreference(preference)}
            >
              <MotionPreferenceIcon preference={preference} />
              {presentation === 'labeled' && <span>{motionLabels[preference]}</span>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Compact footer entry point. The opened panel uses the same controls and
 * shared preferences as the navigation drawer. */
export function AppearanceDisclosure() {
  const { activeMode, activePalette, activeMotion } = useAppearanceState();
  const statusId = useId();

  return (
    <Collapsible.Root className="footer-appearance">
      <h2>Appearance</h2>
      <Collapsible.Trigger
        className="footer-appearance-trigger"
        aria-label="Appearance settings"
        aria-describedby={statusId}
      >
        <span className="footer-appearance-status" id={statusId}>
          <span className="footer-appearance-current">
            <span className="footer-appearance-label">Mode</span>
            <span className="footer-appearance-value">{modeLabels[activeMode]}</span>
          </span>
          <span className="footer-appearance-current">
            <span className="footer-appearance-label">
              Palette
              <span className="appearance-swatch-pair" aria-hidden="true">
                {palettePairs[activePalette].map((color) => (
                  <span key={color} className="appearance-swatch" style={{ background: color }} />
                ))}
              </span>
            </span>
            <span className="footer-appearance-value">{palettes[activePalette].label}</span>
          </span>
          <span className="footer-appearance-current" title={motionTitles[activeMotion]}>
            <span className="footer-appearance-label">Motion</span>
            <span className="footer-appearance-value">{motionLabels[activeMotion]}</span>
          </span>
        </span>
        <RiArrowDownSLine className="footer-appearance-chevron" aria-hidden="true" size={20} />
      </Collapsible.Trigger>
      <Collapsible.Panel className="footer-appearance-panel">
        <AppearanceControls presentation="labeled" />
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}
