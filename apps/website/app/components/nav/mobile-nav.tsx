import '../../styles/site-navigation.css';
import { useRef, useState } from 'react';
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
  const pendingHome = useRef(false);
  const pendingPage = useRef<string | null>(null);
  const pendingCategory = useRef<{ page: CategoryPage; id: string; path: string } | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const scrollBeforeOpen = useRef<{ scrollX: number; scrollY: number } | null>(null);

  return (
    <div className={`site-menu ${css(cssProp)}`}>
      <Drawer.Root
        open={open}
        onOpenChange={(nextOpen) => {
          if (nextOpen) {
            scrollBeforeOpen.current = { scrollX: window.scrollX, scrollY: window.scrollY };
          }
          setOpen(nextOpen);
        }}
        onOpenChangeComplete={(nextOpen) => {
          if (nextOpen) return;
          if (pendingHome.current) {
            pendingHome.current = false;
            window.requestAnimationFrame(() => {
              navigate('/');
              if (location.pathname === '/') {
                window.requestAnimationFrame(() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' }));
              }
            });
            return;
          }
          if (pendingPage.current) {
            const path = pendingPage.current;
            pendingPage.current = null;
            window.requestAnimationFrame(() => navigate(path));
            return;
          }
          const destination = pendingCategory.current;
          if (destination) {
            pendingCategory.current = null;
            window.requestAnimationFrame(() => {
              if (location.pathname === destination.path) {
                if (requestCategoryJump(destination.id)) return;
                if (window.location.hash === `#${destination.id}`) {
                  document.getElementById(destination.id)?.scrollIntoView({ block: 'start' });
                } else {
                  window.location.hash = destination.id;
                }
              } else {
                navigate(`${destination.path}#${destination.id}`);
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
          <Drawer.Backdrop className="site-menu-backdrop" />
          <Drawer.Popup className="site-menu-popup">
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
                      pendingHome.current = true;
                      setOpen(false);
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
                              pendingPage.current = page.path;
                              setOpen(false);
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
                                    pendingCategory.current = {
                                      page: categoryLinks[page.path].page,
                                      path: page.path,
                                      id: section.id,
                                    };
                                    setOpen(false);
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
                                    pendingPage.current = child.path;
                                    setOpen(false);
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
