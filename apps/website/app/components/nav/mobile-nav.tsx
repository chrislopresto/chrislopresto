import '../../styles/site-navigation.css';
import { useState } from 'react';
import { NavLink } from 'react-router';
import { Drawer } from '@base-ui/react/drawer';
import { RiMenuLine, RiCloseLine, RiSearchLine } from '@remixicon/react';
import { css } from '../../../styled-system/css';
import type { SystemStyleObject } from '../../../styled-system/types';
import { pages, socials } from '../command-palette/command-palette-items';
import { Wordmark } from '../wordmark/wordmark';
import { AppearanceControls } from '../appearance-controls';

const ICON_SIZE = 18;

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

type MobileNavProps = {
  css?: SystemStyleObject;
  defaultOpen?: boolean;
  onSearch?: () => void;
};

export function MobileNav({ css: cssProp = {}, defaultOpen = false, onSearch }: MobileNavProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className={`site-menu ${css(cssProp)}`}>
      <Drawer.Root open={open} onOpenChange={setOpen} swipeDirection="right">
        <Drawer.Trigger className="site-menu-icon" aria-label="Open navigation menu">
          <RiMenuLine size={24} aria-hidden="true" />
        </Drawer.Trigger>
        <Drawer.Portal>
          <Drawer.Backdrop className="site-menu-backdrop" />
          <Drawer.Popup className="site-menu-popup">
            <div className="site-menu-header">
              <Drawer.Title className="site-menu-title">
                <Wordmark variant="name-registration" className="site-header-mark" />
              </Drawer.Title>
              <Drawer.Close className="site-menu-icon" aria-label="Close navigation menu">
                <RiCloseLine size={24} aria-hidden="true" />
              </Drawer.Close>
            </div>
            <nav className="site-menu-sections" aria-label="Navigation menu">
              {onSearch && (
                <button
                  type="button"
                  className="site-menu-search"
                  onClick={() => {
                    setOpen(false);
                    window.setTimeout(onSearch, 0);
                  }}
                >
                  <RiSearchLine size={ICON_SIZE} aria-hidden="true" />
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
                        <page.icon size={ICON_SIZE} aria-hidden="true" />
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
                            onClick={() => setOpen(false)}
                          >
                            {link}
                          </NavLink>
                        )}
                        {children && (
                          <ul className="site-menu-nested">
                            {children.map((child) => (
                              <li key={child.path}>
                                <NavLink to={child.path} className="site-menu-link" onClick={() => setOpen(false)}>
                                  <child.icon size={ICON_SIZE} aria-hidden="true" />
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
