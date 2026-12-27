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
  it('opens the drawer, preserves nested navigation and updates appearance preferences', async () => {
    render(
      <Provider>
        <MemoryRouter>
          <MobileNav />
        </MemoryRouter>
      </Provider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Open navigation menu' }));
    const menu = await screen.findByRole('dialog');
    expect(
      within(menu)
        .getByRole('link', { name: /^Home$/ })
        .getAttribute('href'),
    ).toBe('/');
    expect(within(menu).getByRole('link', { name: 'Living Style Guide Driven Development' }).getAttribute('href')).toBe(
      '/thoughts/living-style-guide-driven-development',
    );
    expect(within(menu).getByRole('link', { name: 'Storybook' })).toBeTruthy();

    fireEvent.click(within(menu).getByRole('button', { name: 'Dark mode' }));
    expect(localStorage.getItem(COLOR_MODE_KEY)).toBe(JSON.stringify('dark'));
    fireEvent.click(within(menu).getByRole('button', { name: 'Sage + Gold palette' }));
    expect(localStorage.getItem(PALETTE_KEY)).toBe(JSON.stringify('sage'));
    expect(within(menu).getByRole('button', { name: 'Sage + Gold palette', pressed: true })).toBeTruthy();

    fireEvent.click(within(menu).getByRole('button', { name: 'Close navigation menu' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });
});
