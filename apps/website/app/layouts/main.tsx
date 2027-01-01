import { useEffect, useRef, useState } from 'react';
import { useColorMode } from '../styles/color-mode';
import { SiteNavLink as NavLink } from '../styles/page-transition';
import { palettes, usePalette } from '../styles/palette';
import type { MetaFunction } from 'react-router';
import { Outlet, useLocation } from 'react-router';
import { AppearanceDisclosure } from '../components/appearance-controls';
import { CommandPalette } from '../components/command-palette/command-palette';
import { pages, socials } from '../components/command-palette/command-palette-items';
import { Wordmark } from '../components/wordmark/wordmark';
import { Signature } from '../components/signature/signature';
import { DotIcon, type DotIconName } from '../components/dot-icon/dot-icon';
import {
  BreadcrumbNavigation,
  CategoryIndicator,
  type BreadcrumbAncestor,
  homeCategories,
  requestCategoryJump,
  thoughtsCategories,
  type CategoryItem,
  type CategoryPage,
} from '../components/category-navigation/category-navigation';
import { isMusicSectionId, musicCategories, MusicSectionIndicator } from '../music/music-navigation';
import { MobileNav, type MobileNavSearchOrigin } from '../components/nav/mobile-nav';
import '../styles/site-navigation.css';
import '../styles/site-motion.css';

export const meta: MetaFunction = () => {
  return [
    { title: 'Chris LoPresto | Engineering leader. Musician.' },
    { name: 'description', content: 'Chris LoPresto | Engineering leader. Musician.' },
  ];
};

const socialGroups = [
  { id: 'work', label: 'Work' },
  { id: 'conversation', label: 'Conversation' },
] as const;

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
          <div className="footer-social-groups">
            {socialGroups.map((group) => (
              <div key={group.id} className="footer-social-group">
                <h3>{group.label}</h3>
                <ul role="list" aria-label={group.label}>
                  {socials
                    .filter(({ category }) => category === group.id)
                    .map(({ icon: Icon, label, url, handle }) => (
                      <li key={url}>
                        <a href={url} title={`${label}: ${handle}`}>
                          <Icon size={18} aria-hidden="true" />
                          <span>{label}</span>
                        </a>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </nav>
        <AppearanceDisclosure />
      </div>
    </footer>
  );
}

const pageIdentity = (pathname: string): { id: string; label: string; icon: DotIconName } => {
  if (pathname === '/') return { id: 'home', label: 'Home', icon: 'home' };
  if (pathname === '/music') return { id: 'music', label: 'Music', icon: 'keyboard' };
  if (pathname.startsWith('/thoughts')) return { id: 'thoughts', label: 'Thoughts', icon: 'thoughts' };
  if (pathname === '/contact') return { id: 'contact', label: 'Contact', icon: 'envelope' };
  if (pathname === '/press-kit/portrait-tuner') return { id: 'press-kit', label: 'Portrait tuner', icon: 'article' };
  if (pathname === '/press-kit') return { id: 'press-kit', label: 'Press Kit', icon: 'article' };
  if (pathname.startsWith('/good-things')) return { id: 'good-things', label: 'Good Things', icon: 'heart' };
  return { id: 'design-system', label: 'Design system', icon: 'book' };
};

const categorySets: Record<CategoryPage, readonly CategoryItem[]> = {
  home: homeCategories,
  music: musicCategories,
  thoughts: thoughtsCategories,
};
const overviewIcons: Record<CategoryPage, DotIconName> = { home: 'home', music: 'keyboard', thoughts: 'thoughts' };

function detailBreadcrumb(pathname: string): {
  ancestors: BreadcrumbAncestor[];
  label: string;
  compactLabel?: string;
  icon: DotIconName;
} | null {
  if (pathname === '/design-system/studies') {
    return {
      ancestors: [{ label: 'Design system', to: '/design-system', icon: 'book' }],
      label: 'Studies',
      icon: 'book',
    };
  }
  const talk = pages.find(
    (entry) =>
      entry.path.startsWith('/thoughts/') && (pathname === entry.path || pathname === `${entry.path}/transcript`),
  );
  if (!talk) return null;
  const transcript = pathname.endsWith('/transcript');
  const compactTalkLabel = talk.path.includes('hot-swapping') ? 'RailsConf ’18' : 'EmberConf ’16';
  const ancestors: BreadcrumbAncestor[] = [
    { label: 'Thoughts', to: '/thoughts', icon: 'thoughts', compact: 'icon' },
    { label: 'Talks', to: '/thoughts#talks', icon: 'presentation', compact: transcript ? 'icon' : undefined },
  ];
  if (transcript) ancestors.push({ label: talk.label, to: talk.path, icon: 'presentation', compact: compactTalkLabel });
  return {
    ancestors,
    label: transcript ? 'Transcript' : talk.label,
    compactLabel: transcript ? undefined : compactTalkLabel,
    icon: transcript ? 'article' : 'presentation',
  };
}

export function Main() {
  const location = useLocation();
  const home = location.pathname === '/';
  const music = location.pathname === '/music';
  const page = pageIdentity(location.pathname);
  const detail = detailBreadcrumb(location.pathname);
  const categoryPage: CategoryPage | null = home
    ? 'home'
    : music
      ? 'music'
      : location.pathname === '/thoughts'
        ? 'thoughts'
        : null;
  const [currentCategory, setCurrentCategory] = useState<{ page: CategoryPage; id: string } | null>(null);
  const activeCategory = currentCategory && currentCategory.page === categoryPage ? currentCategory.id : 'overview';
  const categoryItem = categoryPage
    ? (categorySets[categoryPage].find((item) => item.id === activeCategory) ?? {
        id: 'overview',
        label: 'Overview',
        icon: overviewIcons[categoryPage],
      })
    : null;

  useEffect(() => {
    if (!categoryPage) return;
    const isValid = (id: unknown): id is string =>
      id === 'overview' || categorySets[categoryPage].some((item) => item.id === id);
    const frame = requestAnimationFrame(() => {
      const id = document.querySelector<HTMLElement>(`[data-category-page="${categoryPage}"]`)?.dataset.activeSection;
      setCurrentCategory((previous) =>
        previous?.page === categoryPage ? previous : { page: categoryPage, id: isValid(id) ? id : 'overview' },
      );
    });
    const onCategoryChange = (event: Event) => {
      const detail = (event as CustomEvent<{ page?: unknown; id?: unknown }>).detail;
      if (detail?.page === categoryPage && isValid(detail.id)) {
        setCurrentCategory({ page: categoryPage, id: detail.id });
      }
    };
    window.addEventListener('site-category-change', onCategoryChange);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('site-category-change', onCategoryChange);
    };
  }, [categoryPage]);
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
    <header className="site-header site-global-header">
      <div className="site-header-identity">
        <NavLink
          to="/"
          aria-label="Chris LoPresto, home"
          className="site-home-link"
          onClick={(event) => {
            if (!home || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            if (requestCategoryJump('overview', event.detail === 0, true)) event.preventDefault();
          }}
        >
          <Wordmark as="span" variant="name-registration" className="site-header-mark" />
        </NavLink>
        <span className={`site-page-title${music ? ' music-page-title' : ''}`} data-page-id={page.id}>
          <DotIcon name={page.icon} size={24} />
          <span>{page.label}</span>
        </span>
      </div>
      <div className="site-global-actions">
        <CommandPalette
          open={commandOpen}
          onOpenChange={setCommandOpen}
          onNavigate={() => {
            commandReturn.current = null;
          }}
          showTrigger={false}
        />
        <MobileNav
          musicSection={music && isMusicSectionId(activeCategory) ? activeCategory : undefined}
          currentCategory={categoryPage ? { page: categoryPage, id: activeCategory } : undefined}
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
      {/* The header and modal keep their identity during every route commit.
          The drawer can reveal the destination instead of unmounting as the
          category/detail breadcrumb changes. */}
      <div className="site-header-stack">
        {header}
        {categoryPage && categoryItem ? (
          <div
            className={`site-category-dock ${categoryPage === 'music' ? 'music-section-dock' : `${categoryPage}-category-dock`}`}
            aria-hidden={activeCategory === 'overview' ? true : undefined}
          >
            {music && isMusicSectionId(activeCategory) ? (
              <MusicSectionIndicator section={activeCategory} />
            ) : (
              <CategoryIndicator page={categoryPage} item={categoryItem} />
            )}
          </div>
        ) : detail ? (
          <div className="site-category-dock site-detail-dock">
            <BreadcrumbNavigation ancestors={detail.ancestors} current="page" currentLabel={detail.label}>
              <span className="site-current-category">
                <DotIcon name={detail.icon} size={25} className="category-dot-art" />
                <span className="site-current-category-label" title={detail.label}>
                  <span className={detail.compactLabel ? 'site-breadcrumb-full-label' : undefined}>{detail.label}</span>
                  {detail.compactLabel && (
                    <span className="site-breadcrumb-compact-label" aria-hidden="true">
                      {detail.compactLabel}
                    </span>
                  )}
                </span>
              </span>
            </BreadcrumbNavigation>
          </div>
        ) : null}
      </div>
      <main id="main-content" className="site-main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default Main;
