import '../../styles/site-navigation.css';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router';
import { Drawer } from '@base-ui/react/drawer';
import { DotIcon } from '../dot-icon/dot-icon';
import { musicCategories, type MusicSectionId } from '../../music/music-navigation';
import {
  CategoryMark,
  homeCategories,
  requestCategoryJump,
  thoughtsCategories,
  type CategoryItem,
  type CategoryPage,
} from '../category-navigation/category-navigation';
import { css } from '../../../styled-system/css';
import type { SystemStyleObject } from '../../../styled-system/types';
import { pages, socials } from '../command-palette/command-palette-items';
import { Wordmark } from '../wordmark/wordmark';
import { AppearanceControls } from '../appearance-controls';

const ICON_SIZE = 20;
const categoryLinks: Record<string, { page: CategoryPage; items: readonly CategoryItem[] }> = {
  '/': { page: 'home', items: homeCategories },
  '/music': { page: 'music', items: musicCategories },
  '/thoughts': { page: 'thoughts', items: thoughtsCategories },
};

function pathDepth(path: string) {
  return path.replace(/\/$/, '').split('/').length - 1;
}

const topLevelPages = pages.filter((p) => pathDepth(p.path) <= 1);
const nestedPagesByParent = new Map<string, typeof pages>();
for (const page of pages) {
  if (pathDepth(page.path) > 1) {
    const parentPath = '/' + page.path.split('/')[1];
    const siblings = nestedPagesByParent.get(parentPath) ?? [];
    siblings.push(page);
    nestedPagesByParent.set(parentPath, siblings);
  }
}

export type MobileNavSearchOrigin = { trigger: HTMLButtonElement; scrollX: number; scrollY: number };

type MobileNavProps = {
  css?: SystemStyleObject;
  defaultOpen?: boolean;
  onSearch?: (origin: MobileNavSearchOrigin) => void;
  musicSection?: MusicSectionId;
  currentCategory?: { page: CategoryPage; id: string };
};

export function MobileNav({
  css: cssProp = {},
  defaultOpen = false,
  onSearch,
  musicSection,
  currentCategory,
}: MobileNavProps) {
  const [open, setOpen] = useState(defaultOpen);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const pendingSearch = useRef(false);
  const pendingPage = useRef<{ path: string; focus: boolean } | null>(null);
  const pendingCategory = useRef<{ id: string; focus: boolean } | null>(null);
  const [navigationClose, setNavigationClose] = useState(false);
  const [handoff, setHandoff] = useState<{
    fromKey: string;
    pathname: string;
    hash: string;
    focus: boolean;
  } | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const scrollBeforeOpen = useRef<{ scrollX: number; scrollY: number } | null>(null);
  const routeReady =
    handoff !== null && location.key !== handoff.fromKey && location.pathname === handoff.pathname;

  const selectPage = (pathname: string, hash = '', focus = false) => {
    if (pathname === location.pathname) {
      // Same-page section jumps start only after the modal focus/scroll lock
      // is gone. They keep the existing deliberate, eased anchor motion.
      if (hash) pendingCategory.current = { id: hash.slice(1), focus };
      else pendingPage.current = { path: pathname, focus };
      setNavigationClose(true);
      setOpen(false);
      return;
    }

    // Keep the drawer covering the old route while React Router loads and
    // commits the new one. The reveal itself is the only entrance transition.
    document.documentElement.dataset.drawerRouteHandoff = 'true';
    setNavigationClose(true);
    setHandoff({ fromKey: location.key, pathname, hash, focus });
    void navigate(`${pathname}${hash}`);
  };

  useEffect(() => {
    if (!routeReady || !handoff) return;
    // The new route is mounted. A temporary trap-focus modal releases body
    // scroll locking while keeping keyboard focus inside the still-solid
    // drawer. Give the lock cleanup and header measurement a paint before
    // aligning the destination, then reveal it with the short close.
    let secondFrame = 0;
    const firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        const target = document.getElementById(handoff.hash.slice(1));
        if (target) target.scrollIntoView({ block: 'start', behavior: 'instant' });
        else window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        setOpen(false);
      });
    });
    return () => {
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
    };
  }, [routeReady, handoff]);

  useEffect(
    () => () => {
      delete document.documentElement.dataset.drawerRouteHandoff;
    },
    [],
  );

  return (
    <div className={`site-menu ${css(cssProp)}`}>
      <Drawer.Root
        open={open}
        modal={routeReady ? 'trap-focus' : true}
        onOpenChange={(nextOpen) => {
          if (nextOpen) {
            scrollBeforeOpen.current = { scrollX: window.scrollX, scrollY: window.scrollY };
          }
          // Explicit dismissal is not navigation. Preserve its ordinary exit.
          setNavigationClose(false);
          setHandoff(null);
          delete document.documentElement.dataset.drawerRouteHandoff;
          setOpen(nextOpen);
        }}
        onOpenChangeComplete={(nextOpen) => {
          if (nextOpen) return;
          setNavigationClose(false);
          const destination = handoff;
          setHandoff(null);
          delete document.documentElement.dataset.drawerRouteHandoff;
          if (destination) {
            // Router commits while covered, then restores position before the
            // reveal. Keyboard-initiated route navigation can now enter content.
            if (destination.focus) {
              window.requestAnimationFrame(() => {
                const target =
                  document.getElementById(destination.hash.slice(1)) ?? document.getElementById('main-content');
                if (!target) return;
                const hadTabIndex = target.hasAttribute('tabindex');
                if (!hadTabIndex) target.setAttribute('tabindex', '-1');
                target.focus({ preventScroll: true });
                if (!hadTabIndex)
                  target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
              });
            }
            return;
          }
          if (pendingPage.current) {
            const { path, focus } = pendingPage.current;
            pendingPage.current = null;
            window.requestAnimationFrame(() => {
              if (categoryLinks[path] && requestCategoryJump('overview', focus)) return;
              if (window.location.hash) void navigate(path);
              else window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
            });
            return;
          }
          const category = pendingCategory.current;
          if (category) {
            pendingCategory.current = null;
            window.requestAnimationFrame(() => {
              if (requestCategoryJump(category.id, category.focus)) return;
              if (window.location.hash === `#${category.id}`) {
                document.getElementById(category.id)?.scrollIntoView({ block: 'start', behavior: 'instant' });
              } else {
                window.location.hash = category.id;
              }
            });
            return;
          }
          if (!pendingSearch.current) return;
          pendingSearch.current = false;
          // Let the drawer's modal focus trap and body scroll lock finish before
          // presenting a second modal. The hamburger is the return-focus target.
          window.requestAnimationFrame(() => {
            const trigger = triggerRef.current;
            if (!trigger || !onSearch) return;
            const { scrollX, scrollY } = scrollBeforeOpen.current ?? {
              scrollX: window.scrollX,
              scrollY: window.scrollY,
            };
            trigger.focus({ preventScroll: true });
            window.scrollTo({ left: scrollX, top: scrollY, behavior: 'instant' });
            onSearch({ trigger, scrollX, scrollY });
          });
        }}
        swipeDirection="right"
      >
        <Drawer.Trigger ref={triggerRef} className="site-menu-icon" aria-label="Open navigation menu">
          <DotIcon name="menu" size={24} />
        </Drawer.Trigger>
        <Drawer.Portal>
          <Drawer.Backdrop className="site-menu-backdrop" data-navigation-close={navigationClose ? '' : undefined} />
          <Drawer.Popup className="site-menu-popup" data-navigation-close={navigationClose ? '' : undefined}>
            <div className="site-menu-header">
              <div className="site-header-identity">
                <Drawer.Title className="site-menu-title">
                  <Link
                    to="/"
                    aria-label="Chris LoPresto, home"
                    className="site-home-link"
                    onClick={(event) => {
                      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                      event.preventDefault();
                      selectPage('/', '', event.detail === 0);
                    }}
                  >
                    <Wordmark variant="name-registration" className="site-header-mark" />
                  </Link>
                </Drawer.Title>
              </div>
              <Drawer.Close className="site-menu-icon" aria-label="Close navigation menu">
                <DotIcon name="close" size={24} />
              </Drawer.Close>
            </div>
            <nav className="site-menu-sections" aria-label="Navigation menu">
              {onSearch && (
                <button
                  type="button"
                  className="site-menu-search"
                  onClick={() => {
                    pendingSearch.current = true;
                    setOpen(false);
                  }}
                >
                  <DotIcon name="search" size={ICON_SIZE} />
                  Search or run a command
                </button>
              )}
              <section className="site-menu-group site-menu-group--pages" aria-labelledby="menu-pages">
                <h2 id="menu-pages">Pages</h2>
                <ul>
                  {topLevelPages.map((page) => {
                    const children = nestedPagesByParent.get(page.path);
                    const link = (
                      <>
                        <DotIcon name={page.icon} size={ICON_SIZE} />
                        <span>{page.label}</span>
                      </>
                    );
                    return (
                      <li key={page.path}>
                        {page.external ? (
                          <a href={page.path} target="_blank" rel="noopener noreferrer" className="site-menu-link">
                            {link}
                          </a>
                        ) : (
                          <NavLink
                            to={page.path}
                            end={page.path === '/'}
                            className="site-menu-link"
                            onClick={(event) => {
                              if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
                                return;
                              event.preventDefault();
                              selectPage(page.path, '', event.detail === 0);
                            }}
                          >
                            {link}
                          </NavLink>
                        )}
                        {categoryLinks[page.path] && (
                          <ul className="site-menu-nested site-menu-category-sections">
                            {categoryLinks[page.path].items.map((section) => (
                              <li key={section.id}>
                                <Link
                                  to={`${page.path}#${section.id}`}
                                  className="site-menu-link"
                                  aria-current={
                                    (currentCategory?.page === categoryLinks[page.path].page &&
                                      currentCategory.id === section.id) ||
                                    (page.path === '/music' && !currentCategory && musicSection === section.id)
                                      ? 'location'
                                      : undefined
                                  }
                                  onClick={(event) => {
                                    if (
                                      event.button ||
                                      event.metaKey ||
                                      event.ctrlKey ||
                                      event.shiftKey ||
                                      event.altKey
                                    )
                                      return;
                                    event.preventDefault();
                                    selectPage(page.path, `#${section.id}`, event.detail === 0);
                                  }}
                                >
                                  <span className="site-menu-category-art">
                                    <CategoryMark item={section} size={22} />
                                  </span>
                                  <span>{section.label}</span>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        )}
                        {children && (
                          <ul className="site-menu-nested">
                            {children.map((child) => (
                              <li key={child.path}>
                                <NavLink
                                  to={child.path}
                                  className="site-menu-link"
                                  onClick={(event) => {
                                    if (
                                      event.button ||
                                      event.metaKey ||
                                      event.ctrlKey ||
                                      event.shiftKey ||
                                      event.altKey
                                    )
                                      return;
                                    event.preventDefault();
                                    selectPage(child.path, '', event.detail === 0);
                                  }}
                                >
                                  <DotIcon name={child.icon} size={ICON_SIZE} />
                                  <span>{child.label}</span>
                                </NavLink>
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
              <AppearanceControls presentation="labeled" />
              <section className="site-menu-group site-menu-group--social" aria-labelledby="menu-social">
                <h2 id="menu-social">Social</h2>
                <ul>
                  {socials.map((social) => (
                    <li key={social.url}>
                      <a href={social.url} target="_blank" rel="noopener noreferrer" className="site-menu-link">
                        <social.icon size={ICON_SIZE} aria-hidden="true" />
                        <span>{social.label}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            </nav>
          </Drawer.Popup>
        </Drawer.Portal>
      </Drawer.Root>
    </div>
  );
}
