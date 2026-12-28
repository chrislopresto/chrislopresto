import { cleanup, render, screen, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { paletteStylesheet } from '../styles/palette';
import { systemScaleStylesheet } from '../../theme/system-scales';
import { things } from '../good-things/good-things';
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

describe('Good Things mosaic and text index', () => {
  it.each([
    [320, 10],
    [375, 10],
    [390, 10],
    [430, 10],
    [768, 12],
    [1280, 14],
    [1440, 14],
  ])('fits %ipx with %i mosaic tracks without horizontal scrolling', async (width, columns) => {
    await page.viewport(width, 900);
    renderThings();
    const list = screen.getByRole('list', { name: 'Good Things mosaic' });
    const tiles = within(list).getAllByRole('button');
    expect(tiles).toHaveLength(things.length);
    expect(getComputedStyle(list).gridTemplateColumns.split(' ')).toHaveLength(columns);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(width + 1);
    const hero = list.getBoundingClientRect();
    expect(hero.height).toBeLessThanOrEqual(480);
    expect(
      tiles.every((tile) => {
        const rect = tile.getBoundingClientRect();
        return rect.width >= 24 && rect.height >= 24;
      }),
    ).toBe(true);
    const filterGroup = screen.getByRole('group', { name: 'Filter good things' });
    expect(
      within(filterGroup)
        .getAllByRole('button')
        .every((filter) => filter.getBoundingClientRect().height >= 44),
    ).toBe(true);
  });

  it('keeps category controls synchronized with the URL and supports multiple selections', async () => {
    await page.viewport(390, 844);
    const router = renderThings('/good-things?tags=watches');
    expect(screen.getByRole('button', { name: 'watches', pressed: true })).toBeTruthy();
    expect(within(screen.getByRole('list')).getAllByRole('button')).toHaveLength(
      things.filter((thing) => thing.tags.includes('watches')).length,
    );
    await userEvent.click(screen.getByRole('button', { name: 'food' }));
    await expect
      .poll(() => within(screen.getByRole('list')).getAllByRole('button').length)
      .toBe(things.filter((thing) => thing.tags.some((tag) => ['watches', 'food'].includes(tag))).length);
    expect(router.state.location.search).toMatch(/tags=watches%2Cfood/);
    await userEvent.click(screen.getByRole('button', { name: 'all' }));
    await expect.poll(() => within(screen.getByRole('list')).getAllByRole('button').length).toBe(things.length);
    expect(router.state.location.search).toBe('');
  });

  it('opens picture details and restores focus on keyboard dismissal', async () => {
    await page.viewport(390, 844);
    renderThings();
    const tile = screen.getByRole('button', { name: 'Shigeru Kawai SK-3 Grand Piano' });
    tile.focus();
    await userEvent.keyboard('{Enter}');
    const dialog = await screen.findByRole('dialog', { name: 'Shigeru Kawai SK-3 Grand Piano' });
    expect(within(dialog).getByRole('img', { name: 'Shigeru Kawai SK-3 Grand Piano' })).toBeTruthy();
    expect(within(dialog).getByText('music')).toBeTruthy();
    expect(within(dialog).getByText('Sounds (and looks) absolutely beautiful.')).toBeTruthy();
    expect(within(dialog).getByRole('link', { name: 'Learn more about Shigeru Kawai SK-3 Grand Piano' })).toBeTruthy();
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => screen.queryByRole('dialog')).toBeNull();
    await expect.poll(() => document.activeElement).toBe(tile);
  });

  it('preserves search and tags through both views and can reset empty results', async () => {
    const router = renderThings('/good-things?tags=watches&view=list&q=snoopy');
    expect(screen.getByRole('button', { name: 'List', pressed: true })).toBeTruthy();
    expect(within(screen.getByRole('list', { name: 'Good Things list' })).getAllByRole('listitem')).toHaveLength(
      things.filter((thing) => thing.tags.includes('watches') && thing.name.toLowerCase().includes('snoopy')).length,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Mosaic' }));
    expect(router.state.location.search).toContain('q=snoopy');
    expect(within(screen.getByRole('list', { name: 'Good Things mosaic' })).getAllByRole('button')).toHaveLength(
      things.filter((thing) => thing.tags.includes('watches') && thing.name.toLowerCase().includes('snoopy')).length,
    );
    const search = screen.getByRole('searchbox', { name: 'Search good things' });
    await userEvent.fill(search, 'nothing matches this');
    await screen.findByText('No matching things.');
    await userEvent.click(screen.getByRole('button', { name: 'Show all' }));
    await expect.poll(() => within(screen.getByRole('list')).getAllByRole('button').length).toBe(things.length);
    expect(router.state.location.search).toBe('');
  });
  it('searches the approved recipe ingredients and shows the recipe and source', async () => {
    renderThings('/good-things?q=Botanist');
    expect(things).toHaveLength(69);
    expect(new Set(things.map((thing) => thing.id)).size).toBe(things.length);
    await userEvent.click(screen.getByRole('button', { name: 'Negroni' }));
    const dialog = await screen.findByRole('dialog', { name: 'Negroni' });
    expect(within(dialog).getByText('1½ oz The Botanist gin')).toBeTruthy();
    expect(within(dialog).getByRole('link', { name: 'Anders Erickson — Negroni' }).getAttribute('href')).toBe(
      'https://youtu.be/lgy6vEX_hQg?t=92&is=4rx8PTNCY3JKyjeg',
    );
  });
  it('matches artists without requiring accent marks', async () => {
    renderThings('/good-things?q=bjork');
    expect(screen.getByRole('button', { name: 'Björk' })).toBeTruthy();
    await userEvent.fill(screen.getByRole('searchbox', { name: 'Search good things' }), 'bela fleck');
    await screen.findByRole('button', { name: 'Béla Fleck & the Flecktones' });
  });
});
