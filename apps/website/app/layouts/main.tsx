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

  return (
    <div className={`site-shell ${home ? 'site-shell--home' : 'site-shell--inner'}`}>
      <a className="site-skip-link" href="#main-content">
        Skip to main content
      </a>
      <header className="site-header site-global-header">
        {home ? (
          <Wordmark as="h1" variant="name-registration" className="site-header-mark" />
        ) : (
          <NavLink to="/" aria-label="Chris LoPresto, home" className="site-home-link">
            <Wordmark variant="name-registration" className="site-header-mark" />
          </NavLink>
        )}
        <div className="site-global-actions">
          <Nav />
          <CommandPalette
            open={commandOpen}
            onOpenChange={setCommandOpen}
            onNavigate={() => {
              commandReturn.current = null;
            }}
            showTrigger
          />
          <MobileNav
            onSearch={(origin) => {
              commandReturn.current = { ...origin, locationKey: location.key };
              setCommandOpen(true);
            }}
          />
        </div>
      </header>
      <main id="main-content" className="site-main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default Main;
