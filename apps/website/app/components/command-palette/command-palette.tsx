import '../../styles/site-navigation.css';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Command } from 'cmdk';
import { DotIcon } from '../dot-icon/dot-icon';
import { useNavigate, useLocation } from 'react-router';
import { css } from '../../../styled-system/css';
import { pages, sections, socials, colorModes } from './command-palette-items';
import { requestCategoryJump } from '../category-navigation/category-navigation';
import { MotionPreferenceIcon } from '../appearance-controls';
import { motionPreferences, useMotionPreference } from '../../styles/motion-preference';
import { useColorMode } from '../../styles/color-mode';
import { paletteIds, palettes, usePalette } from '../../styles/palette';

const ICON_SIZE = 16;

const overlayStyle = css({
  position: 'fixed',
  inset: 0,
  bg: 'rgba(0, 0, 0, 0.5)',
  zIndex: 'var(--site-layer-overlay)',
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
  zIndex: 'var(--site-layer-panel)',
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

type NavigationTarget = { path: string; sectionId?: string };

function focusDestination(target: HTMLElement | null) {
  if (!target) return;
  const hadTabIndex = target.hasAttribute('tabindex');
  if (!hadTabIndex) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
  if (!hadTabIndex) target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
}

// Keep only the visual layer during a hash landing; the actual Radix
// dialog must release its scroll lock, focus trap and accessibility tree.
function captureCommandHandoff() {
  const overlay = document.querySelector<HTMLElement>('.site-command-overlay');
  const content = document.querySelector<HTMLElement>('.site-command-content');
  if (!overlay || !content) return null;
  const visual = document.createElement('div');
  visual.dataset.commandHandoff = 'waiting';
  visual.setAttribute('aria-hidden', 'true');
  visual.inert = true;
  for (const source of [overlay, content]) {
    const copy = source.cloneNode(true) as HTMLElement;
    copy.style.opacity = getComputedStyle(source).opacity;
    visual.appendChild(copy);
  }
  const copiedList = visual.querySelector<HTMLElement>('[cmdk-list]');
  for (const element of visual.querySelectorAll('*')) {
    for (const attribute of [...element.attributes]) {
      if (['id', 'role', 'tabindex', 'placeholder'].includes(attribute.name)) element.removeAttribute(attribute.name);
    }
  }
  document.body.appendChild(visual);
  const list = content.querySelector<HTMLElement>('[cmdk-list]');
  if (list && copiedList) copiedList.scrollTop = list.scrollTop;
  visual.addEventListener('animationend', (event) => {
    if (event.target === visual) visual.remove();
  });
  window.setTimeout(() => visual.remove(), 1500);
  return visual;
}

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
  const pendingNavigation = useRef<NavigationTarget | null>(null);
  const pendingArrival = useRef<NavigationTarget | null>(null);
  const handoff = useRef<HTMLElement | null>(null);
  const nativeHandoff = useRef(false);
  const selectDestination = (target: NavigationTarget) => {
    onNavigate?.();
    const crossPage = window.location.pathname !== target.path;
    if (crossPage && document.documentElement.dataset.motion === 'on') {
      // Preserve the last palette paint while the real dialog unlocks
      // scrolling. Top-level routes can then use Router's same native
      // transition as body links; hashes need the quick drawer-like reveal
      // because WebKit postpones anchor scrolling during native captures.
      handoff.current?.remove();
      handoff.current = captureCommandHandoff();
      nativeHandoff.current = !target.sectionId && typeof document.startViewTransition === 'function';
    }
    pendingNavigation.current = target;
    setOpen(false);
  };

  useEffect(() => {
    if (open) {
      pendingNavigation.current = null;
      return;
    }
    if (!pendingNavigation.current) return;
    // Radix/cmdk restores focus and releases its scroll lock when the dialog
    // closes. Let that settle before a section jump or a new router commit.
    let secondFrame = 0;
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => {
        const destination = pendingNavigation.current;
        if (!destination) return;
        pendingNavigation.current = null;
        if (window.location.pathname === destination.path) {
          if (requestCategoryJump(destination.sectionId ?? 'overview', true)) return;
          if (!destination.sectionId && !window.location.hash) {
            window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
            focusDestination(document.getElementById('main-content'));
            return;
          }
        }
        pendingArrival.current = destination;
        void navigate(destination.path + (destination.sectionId ? `#${destination.sectionId}` : ''), {
          viewTransition: nativeHandoff.current,
        });
      });
    });
    return () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
    };
  }, [open, navigate]);

  useLayoutEffect(() => {
    const destination = pendingArrival.current;
    if (!destination || open || location.pathname !== destination.path || !nativeHandoff.current) return;
    // Router has captured the opaque old viewport before committing the
    // destination. Remove the visual copy in the commit itself, so the
    // native new viewport never includes a palette.
    handoff.current?.remove();
    handoff.current = null;
    nativeHandoff.current = false;
  }, [open, location.key, location.pathname]);

  useEffect(() => {
    const destination = pendingArrival.current;
    if (open || !destination || location.pathname !== destination.path) return;
    // Router ScrollRestoration handles cross-page hash landings; only move
    // keyboard focus once the target is mounted, without another scroll.
    let secondFrame = 0;
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => {
        if (pendingArrival.current !== destination) return;
        pendingArrival.current = null;
        const visual = handoff.current;
        if (visual) {
          handoff.current = null;
          visual.dataset.commandHandoff = 'revealing';
        }
        focusDestination(
          (destination.sectionId ? document.getElementById(destination.sectionId) : null) ??
            document.getElementById('main-content'),
        );
      });
    });
    return () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
    };
  }, [open, location.key, location.pathname]);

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
                        selectDestination({ path: page.path });
                        return;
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
            <Command.Group heading="Sections">
              {sections.map((section) => {
                const isActive =
                  location.pathname === section.path &&
                  (typeof window !== 'undefined' ? window.location.hash : location.hash) === `#${section.sectionId}`;
                return (
                  <Command.Item
                    key={`${section.path}#${section.sectionId}`}
                    value={`${section.sectionLabel} ${section.parentLabel}`}
                    className={isActive ? activeItemStyle : itemStyle}
                    keywords={section.keywords}
                    onSelect={() => selectDestination(section)}
                  >
                    <DotIcon name={section.icon} size={ICON_SIZE + 2} />
                    <span>
                      <span className={css({ color: 'var(--site-muted)' })}>{section.parentLabel} / </span>
                      {section.sectionLabel}
                    </span>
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
