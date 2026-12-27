import { cleanup, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { paletteStylesheet } from '../styles/palette';
import { systemScaleStylesheet } from '../../theme/system-scales';
import Things from './good-things';
import '../app.css';

let tokens: HTMLStyleElement;

beforeEach(() => {
  tokens = document.createElement('style');
  tokens.textContent = `${paletteStylesheet}\n${systemScaleStylesheet}\n*, *::before, *::after { box-sizing: border-box; }`;
  document.head.appendChild(tokens);
});

afterEach(() => {
  cleanup();
  tokens.remove();
});

function renderThings(path = '/good-things') {
  const router = createMemoryRouter(
    [
      {
        path: '/good-things',
        element: (
          <div className="site-shell site-shell--inner">
            <main className="site-main">
              <Things />
            </main>
          </div>
        ),
      },
    ],
    { initialEntries: [path] },
  );
  render(<RouterProvider router={router} />);
  return router;
}

describe('Good Things gallery', () => {
  it.each([
    [320, 2],
    [375, 2],
    [390, 2],
    [430, 2],
    [768, 3],
    [1280, 4],
  ])('fits %ipx with %i columns without horizontal scrolling', async (width, columns) => {
    await page.viewport(width, 900);
    renderThings();
    const list = screen.getByRole('list');
    expect(screen.getAllByRole('listitem')).toHaveLength(17);
    expect(getComputedStyle(list).gridTemplateColumns.split(' ')).toHaveLength(columns);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(width + 1);
    const filters = screen.getAllByRole('button');
    expect(filters.every((filter) => filter.getBoundingClientRect().height >= 44)).toBe(true);
  });

  it('keeps the category controls synchronized with the URL and supports multiple selections', async () => {
    await page.viewport(390, 844);
    const router = renderThings('/good-things?tags=watches');
    expect(screen.getByRole('button', { name: 'watches', pressed: true })).toBeTruthy();
    expect(screen.getAllByRole('listitem')).toHaveLength(5);
    await userEvent.click(screen.getByRole('button', { name: 'food' }));
    await expect.poll(() => screen.getAllByRole('listitem').length).toBe(6);
    expect(router.state.location.search).toMatch(/tags=watches%2Cfood/);
    await userEvent.click(screen.getByRole('button', { name: 'all' }));
    await expect.poll(() => screen.getAllByRole('listitem').length).toBe(17);
    expect(router.state.location.search).toBe('');
  });
});
