import '../../styles/site-navigation.css';
import { NavLink } from 'react-router';
import { css } from '../../../styled-system/css';
import type { SystemStyleObject } from '../../../styled-system/types';
import { pages } from '../command-palette/command-palette-items';

type NavProps = {
  css?: SystemStyleObject;
};

const primaryPages = pages.filter((page) => !page.external && page.path !== '/' && page.path.split('/').length === 2);

export function Nav({ css: cssProp = {} }: NavProps) {
  return (
    <nav aria-label="Main navigation" className={`site-desktop-nav ${css(cssProp)}`}>
      {primaryPages.map((page) => (
        <NavLink key={page.path} to={page.path}>
          {page.label}
        </NavLink>
      ))}
    </nav>
  );
}
