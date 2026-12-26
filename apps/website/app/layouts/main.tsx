import type { MetaFunction } from 'react-router';
import { NavLink, Outlet, useLocation } from 'react-router';
import { AppearanceControls } from '../components/appearance-controls';
import { CommandPalette } from '../components/command-palette/command-palette';
import { socials } from '../components/command-palette/command-palette-items';
import { SiteNavigation } from '../components/site-navigation';

export const meta: MetaFunction = () => {
  return [
    { title: 'Chris LoPresto | Engineering leader. Musician.' },
    { name: 'description', content: 'Chris LoPresto | Engineering leader. Musician.' },
  ];
};

function Footer() {
  return (
    <footer className="site-footer">
      <a className="site-footer-name" href="/">
        Chris LoPresto
      </a>
      <nav aria-label="Social profiles" className="site-socials">
        {socials.map(({ icon: Icon, label, url }) => (
          <a key={url} href={url} aria-label={label} title={label}>
            <Icon size={19} aria-hidden="true" />
          </a>
        ))}
      </nav>
    </footer>
  );
}

export function Main() {
  const home = useLocation().pathname === '/';
  return (
    <div className={`site-shell ${home ? 'site-shell--home' : 'site-shell--inner'}`}>
      <header className="site-header">
        {!home && (
          <NavLink to="/" className="site-home-link">
            <span className="site-dot" aria-hidden="true" />
            Chris LoPresto
          </NavLink>
        )}
        {!home && <SiteNavigation />}
        <div className="site-header-tools">
          <CommandPalette showTrigger />
          <AppearanceControls />
        </div>
      </header>
      <main className="site-main">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default Main;
