import '../../styles/site-navigation.css';
import { useEffect, useState } from 'react';
import { Command } from 'cmdk';
import { DotIcon } from '../dot-icon/dot-icon';
import { useNavigate, useLocation } from 'react-router';
import { css } from '../../../styled-system/css';
import { pages, socials, colorModes } from './command-palette-items';
import { MotionPreferenceIcon } from '../appearance-controls';
import { motionPreferences, useMotionPreference } from '../../styles/motion-preference';
import { useColorMode } from '../../styles/color-mode';
import { paletteIds, palettes, usePalette } from '../../styles/palette';

const ICON_SIZE = 16;

const overlayStyle = css({
  position: 'fixed',
  inset: 0,
  bg: 'rgba(0, 0, 0, 0.5)',
  zIndex: 100,
});

const contentStyle = css({
  position: 'fixed',
  top: '20%',
  left: '50%',
  transform: 'translateX(-50%)',
  width: '90vw',
  maxWidth: '480px',
  bg: 'background',
  border: '1px solid',
  borderColor: 'border',
  borderRadius: 'lg',
  overflow: 'hidden',
  zIndex: 101,
});

const inputStyle = css({
  width: '100%',
  p: '3',
  bg: 'transparent',
  border: 'none',
  borderBottom: '1px solid',
  borderColor: 'border',
  color: 'default',
  textStyle: 'body',
  outline: 'none',
});

const listStyle = css({
  maxHeight: '300px',
  overflow: 'auto',
  p: '2',
  '& [cmdk-group-heading]': {
    textStyle: 'subheading',
    color: 'default',
    opacity: 0.6,
    px: '2',
    py: '1',
    textTransform: 'uppercase',
  },
});

const itemStyle = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
  px: '2',
  py: '2',
  borderRadius: 'md',
  cursor: 'pointer',
  textStyle: 'body',
  color: 'default',
  '&[data-selected=true]': {
    bg: 'backgroundSecondary',
  },
});

const activeItemStyle = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
  px: '2',
  py: '2',
  borderRadius: 'md',
  cursor: 'pointer',
  textStyle: 'body',
  color: 'default',
  fontWeight: 'bold',
  '&[data-selected=true]': {
    bg: 'backgroundSecondary',
  },
});

type CommandPaletteProps = {
  defaultOpen?: boolean;
  showTrigger?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onNavigate?: () => void;
};

export function CommandPalette({
  defaultOpen = false,
  showTrigger = false,
  open: controlledOpen,
  onOpenChange,
  onNavigate,
}: CommandPaletteProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const open = controlledOpen ?? internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;
  const navigate = useNavigate();
  const { setLight, setDark, matchSystem, preference } = useColorMode();
  const { palette, setPalette } = usePalette();
  const { motionPreference, setMotionPreference } = useMotionPreference();
  const location = useLocation();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen(!open);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, setOpen]);

  return (
    <>
      {showTrigger && (
        <button
          className="site-command-trigger"
          type="button"
          aria-label="Open command palette"
          title="Search (Ctrl/Command K)"
          onClick={() => setOpen(true)}
        >
          <DotIcon name="search" size={21} />
        </button>
      )}
      <Command.Dialog open={open} onOpenChange={setOpen} label="Command palette">
        <div
          className={`${overlayStyle} site-command-overlay`}
          cmdk-overlay=""
          role="button"
          tabIndex={-1}
          aria-label="Close command palette"
          onClick={() => setOpen(false)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              setOpen(false);
            }
          }}
        />
        <div className={`${contentStyle} site-command-content`}>
          <Command.Input className={inputStyle} placeholder="Type a command or search..." />
          <Command.List className={listStyle}>
            <Command.Empty className={css({ p: '3', textStyle: 'body', color: 'default', opacity: 0.6 })}>
              No results found.
            </Command.Empty>
            <Command.Group heading="Pages">
              {pages.map((page) => {
                const isActive = !page.external && location.pathname === page.path;
                return (
                  <Command.Item
                    key={page.path}
                    className={isActive ? activeItemStyle : itemStyle}
                    keywords={page.keywords}
                    onSelect={() => {
                      if (page.external) {
                        window.open(page.path, '_blank');
                      } else {
                        onNavigate?.();
                        navigate(page.path);
                      }
                      setOpen(false);
                    }}
                  >
                    <DotIcon name={page.icon} size={ICON_SIZE + 2} />
                    {page.label}
                  </Command.Item>
                );
              })}
            </Command.Group>
            <Command.Group heading="Color Mode">
              {colorModes.map((mode) => {
                const isActive = mode.value === preference;
                return (
                  <Command.Item
                    key={mode.value}
                    className={isActive ? activeItemStyle : itemStyle}
                    keywords={mode.keywords}
                    onSelect={() => {
                      if (mode.value === 'light') setLight();
                      if (mode.value === 'dark') setDark();
                      if (mode.value === 'system') matchSystem();
                      setOpen(false);
                    }}
                  >
                    <DotIcon name={mode.icon} size={ICON_SIZE + 2} />
                    {mode.label}
                  </Command.Item>
                );
              })}
            </Command.Group>
            <Command.Group heading="Color Palette">
              {paletteIds.map((id) => (
                <Command.Item
                  key={id}
                  className={palette === id ? activeItemStyle : itemStyle}
                  keywords={['palette', 'color', 'colour', 'appearance', 'theme']}
                  onSelect={() => {
                    setPalette(id);
                    setOpen(false);
                  }}
                >
                  <span
                    className="command-palette-swatch"
                    style={{ background: palettes[id].swatch }}
                    aria-hidden="true"
                  />
                  {palettes[id].label}
                </Command.Item>
              ))}
            </Command.Group>
            <Command.Group heading="Motion">
              {motionPreferences.map((option) => (
                <Command.Item
                  key={option}
                  className={motionPreference === option ? activeItemStyle : itemStyle}
                  keywords={['motion', 'animation', 'appearance', 'accessibility', 'preferences']}
                  onSelect={() => {
                    setMotionPreference(option);
                    setOpen(false);
                  }}
                >
                  <MotionPreferenceIcon preference={option} />
                  {{ system: 'System motion', reduced: 'Reduced motion', on: 'Motion on' }[option]}
                </Command.Item>
              ))}
            </Command.Group>
            <Command.Group heading="Social">
              {socials.map((social) => (
                <Command.Item
                  key={social.url}
                  className={itemStyle}
                  onSelect={() => {
                    window.open(social.url, '_blank');
                    setOpen(false);
                  }}
                >
                  <social.icon size={ICON_SIZE} />
                  {social.label}
                </Command.Item>
              ))}
            </Command.Group>
          </Command.List>
        </div>
      </Command.Dialog>
    </>
  );
}
