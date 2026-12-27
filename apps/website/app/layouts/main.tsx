import { useEffect, useState } from 'react';
import { useColorMode } from '../styles/color-mode';
import { palettes, usePalette } from '../styles/palette';
import type { MetaFunction } from 'react-router';
import { NavLink, Outlet, useLocation } from 'react-router';
import { AppearanceControls } from '../components/appearance-controls';
import { CommandPalette } from '../components/command-palette/command-palette';
import { socials } from '../components/command-palette/command-palette-items';
import { Wordmark } from '../components/wordmark/wordmark';
import { Signature } from '../components/signature/signature';
import { Nav } from '../components/nav/nav';
import { MobileNav } from '../components/nav/mobile-nav';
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
        <AppearanceControls presentation="labeled" />
      </div>
    </footer>
  );
}

export function Main() {
  const home = useLocation().pathname === '/';
  const { colorMode } = useColorMode();
  const { palette } = usePalette();
  const [commandOpen, setCommandOpen] = useState(false);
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
          <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} showTrigger />
          <MobileNav onSearch={() => setCommandOpen(true)} />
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
