import { useEffect, useRef, useState } from 'react';
import { useColorMode } from '../styles/color-mode';
import { palettes, usePalette } from '../styles/palette';
import type { MetaFunction } from 'react-router';
import { NavLink, Outlet, useLocation } from 'react-router';
import { AppearanceDisclosure } from '../components/appearance-controls';
import { CommandPalette } from '../components/command-palette/command-palette';
import { socials } from '../components/command-palette/command-palette-items';
import { Wordmark } from '../components/wordmark/wordmark';
import { Signature } from '../components/signature/signature';
import { Nav } from '../components/nav/nav';
import {
  isMusicSectionId,
  musicSectionFromHash,
  MusicSectionIndicator,
  MusicPageTitle,
  type MusicSectionId,
} from '../music/music-navigation';
import { MobileNav, type MobileNavSearchOrigin } from '../components/nav/mobile-nav';
import '../styles/site-navigation.css';

export const meta: MetaFunction = () => {
  return [
    { title: 'Chris LoPresto | Engineering leader. Musician.' },
    { name: 'description', content: 'Chris LoPresto | Engineering leader. Musician.' },
  ];
};

const socialHandles = ['@chrislopresto', '@chrislopresto', 'chrislopresto', '@chrislopresto.bsky.social'];

function Footer() {
  return (
    <footer className="site-bottom">
      <div className="site-footer-content">
        <div className="site-signoff">
          <p>Thanks for swinging by.</p>
          <Signature description="Chris LoPresto's signature" />
        </div>
        <nav aria-label="Social profiles" className="footer-socials">
          <h2>Social</h2>
          {socials.map(({ icon: Icon, label, url }, index) => (
            <a key={url} href={url} aria-label={label} title={`${label}: ${socialHandles[index]}`}>
              <Icon size={18} aria-hidden="true" />
              <span>{label}</span>
            </a>
          ))}
        </nav>
        <AppearanceDisclosure />
      </div>
    </footer>
  );
}

export function Main() {
  const location = useLocation();
  const home = location.pathname === '/';
  const music = location.pathname === '/music';
  const [musicSection, setMusicSection] = useState<MusicSectionId>('overview');

  useEffect(() => {
    if (!music) return;
    const frame = requestAnimationFrame(() => {
      const initialSection = document.querySelector<HTMLElement>('.music-page')?.dataset.activeSection;
      setMusicSection(
        musicSectionFromHash(location.hash) ?? (isMusicSectionId(initialSection) ? initialSection : 'overview'),
      );
    });
    const onMusicSectionChange = (event: Event) => {
      const detail = (event as CustomEvent<{ id: unknown }>).detail;
      if (isMusicSectionId(detail?.id)) setMusicSection(detail.id);
    };
    window.addEventListener('music-section-change', onMusicSectionChange);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('music-section-change', onMusicSectionChange);
    };
  }, [music, location.hash]);
  const { colorMode } = useColorMode();
  const { palette } = usePalette();
  const [commandOpen, setCommandOpen] = useState(false);
  const commandReturn = useRef<(MobileNavSearchOrigin & { locationKey: string }) | null>(null);

  useEffect(() => {
    if (commandOpen || !commandReturn.current) return;
    const origin = commandReturn.current;
    if (origin.locationKey !== location.key) {
      commandReturn.current = null;
      return;
    }
    let secondFrame = 0;
    const firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        if (commandReturn.current !== origin) return;
        commandReturn.current = null;
        if (origin.trigger.isConnected) origin.trigger.focus({ preventScroll: true });
        window.scrollTo({ left: origin.scrollX, top: origin.scrollY, behavior: 'instant' });
      });
    });
    return () => {
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
    };
  }, [commandOpen, location.key]);

  useEffect(() => {
    if (!colorMode) return;
    const meta = document.createElement('meta');
    meta.name = 'theme-color';
    meta.content = palettes[palette][colorMode].background;
    document.head.appendChild(meta);
    return () => {
      meta.remove();
    };
  }, [colorMode, palette]);

  const header = (
    <header className={`site-header site-global-header${music ? ' site-global-header--music' : ''}`}>
      {music ? (
        <div className="site-header-identity">
          <NavLink to="/" aria-label="Chris LoPresto, home" className="site-home-link">
            <Wordmark variant="name-registration" className="site-header-mark" />
          </NavLink>
          <MusicPageTitle />
        </div>
      ) : home ? (
        <Wordmark as="h1" variant="name-registration" className="site-header-mark" />
      ) : (
        <NavLink to="/" aria-label="Chris LoPresto, home" className="site-home-link">
          <Wordmark variant="name-registration" className="site-header-mark" />
        </NavLink>
      )}
      <div className="site-global-actions">
        {!music && <Nav />}
        <CommandPalette
          open={commandOpen}
          onOpenChange={setCommandOpen}
          onNavigate={() => {
            commandReturn.current = null;
          }}
          showTrigger={!music}
        />
        <MobileNav
          musicSection={music ? musicSection : undefined}
          onSearch={(origin) => {
            commandReturn.current = { ...origin, locationKey: location.key };
            setCommandOpen(true);
          }}
        />
      </div>
    </header>
  );

  return (
    <div className={`site-shell ${home ? 'site-shell--home' : 'site-shell--inner'}`}>
      <a className="site-skip-link" href="#main-content">
        Skip to main content
      </a>
      {music ? (
        <div className="site-header-stack">
          {header}
          <div className="music-section-dock">
            <MusicSectionIndicator section={musicSection} />
          </div>
        </div>
      ) : (
        header
      )}
      <main id="main-content" className="site-main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default Main;
