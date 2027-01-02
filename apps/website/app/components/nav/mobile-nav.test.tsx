import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { Provider } from 'jotai';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { MobileNav } from './mobile-nav';
import { COLOR_MODE_KEY } from '../../styles/color-mode';
import { PALETTE_KEY } from '../../styles/palette';

beforeEach(() => {
  localStorage.removeItem(COLOR_MODE_KEY);
  localStorage.removeItem(PALETTE_KEY);
});

afterEach(() => {
  cleanup();
  document.documentElement.removeAttribute('data-color-mode');
  document.documentElement.removeAttribute('data-palette');
});

describe('MobileNav', () => {
  it('shows the primary pages once, only relevant subsections, and collapsed appearance settings', async () => {
    render(
      <Provider>
        <MemoryRouter>
          <MobileNav />
        </MemoryRouter>
      </Provider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Open navigation menu' }));
    const menu = await screen.findByRole('dialog');
    const nav = within(menu);
    for (const [name, path] of [
      ['Home', '/'],
      ['Music', '/music'],
      ['Good Things', '/good-things'],
      ['Thoughts', '/thoughts'],
      ['Contact', '/contact'],
    ]) {
      expect(nav.getByRole('link', { name }).getAttribute('href')).toBe(path);
    }
    expect(nav.getByRole('link', { name: 'Bio' }).getAttribute('href')).toBe('/#bio');
    expect(nav.queryByRole('link', { name: 'Gear' })).toBeNull();
    expect(nav.queryByRole('link', { name: 'Living Style Guide Driven Development' })).toBeNull();
    expect(nav.queryByRole('link', { name: 'Storybook' })).toBeNull();

    const appearance = nav.getByRole('button', { name: 'Appearance settings' });
    expect(appearance.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(appearance);
    const darkMode = await nav.findByRole('button', { name: 'Dark mode' });
    fireEvent.click(darkMode);
    expect(localStorage.getItem(COLOR_MODE_KEY)).toBe(JSON.stringify('dark'));
    fireEvent.click(nav.getByRole('button', { name: 'Sage + Gold palette' }));
    expect(localStorage.getItem(PALETTE_KEY)).toBe(JSON.stringify('sage'));
    expect(nav.getByRole('button', { name: 'Sage + Gold palette', pressed: true })).toBeTruthy();

    fireEvent.click(nav.getByRole('button', { name: 'Close navigation menu' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it.each([
    ['/music', 'Gear', '/music#gear', 'Talks'],
    ['/thoughts', 'Articles', '/thoughts#articles', 'Gear'],
    ['/thoughts/tap-to-play', 'Articles', '/thoughts#articles', 'Gear'],
    ['/thoughts/hot-swapping-our-rails-front-end-in-secret', 'Talks', '/thoughts#talks', 'Gear'],
  ])('only shows sections for the active page at %s', async (path, label, href, hidden) => {
    render(
      <Provider>
        <MemoryRouter initialEntries={[path]}>
          <MobileNav />
        </MemoryRouter>
      </Provider>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Open navigation menu' }));
    const menu = within(await screen.findByRole('dialog'));
    expect(menu.getByRole('link', { name: label }).getAttribute('href')).toBe(href);
    expect(menu.queryByRole('link', { name: hidden })).toBeNull();
    expect(menu.queryByRole('link', { name: 'Bio' })).toBeNull();
  });
});
