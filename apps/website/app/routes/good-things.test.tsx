import { cleanup, render, screen, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { paletteStylesheet } from '../styles/palette';
import { systemScaleStylesheet } from '../../theme/system-scales';
import { categorySlugs } from '../good-things/categories';
import { things } from '../good-things/good-things';
import { calculateMosaicLayout } from '../components/mosaic/mosaic-layout';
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
            <button type="button">After mosaic</button>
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
  it('packs a bounded rectangle without gaps, overlap, or reordered top-left anchors', () => {
    for (const count of [1, 4, 13, 69, 71, 72, 100, 120]) {
      for (const [ratio, density] of [
        [1.4, 1.2],
        [1.9, 1.6],
        [2.4, 2],
      ]) {
        const layout = calculateMosaicLayout(count, ratio, density);
        expect(layout.rectangles).toHaveLength(count);
        const occupancy = new Uint8Array(layout.rows * layout.columns);
        for (const rectangle of layout.rectangles) {
          for (let y = rectangle.y; y < rectangle.y + rectangle.height; y++) {
            for (let x = rectangle.x; x < rectangle.x + rectangle.width; x++) occupancy[y * layout.columns + x]++;
          }
        }
        expect([...occupancy].every((cell) => cell === 1)).toBe(true);
        expect(layout.areas.includes('.')).toBe(false);
      }
    }
  });

  it.each([
    [320, 11],
    [375, 11],
    [390, 11],
    [430, 11],
    [768, 15],
    [1280, 19],
    [1440, 19],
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
    const router = renderThings('/good-things?tags=everyday');
    expect(screen.getByRole('button', { name: 'Everyday', pressed: true })).toBeTruthy();
    expect(within(screen.getByRole('list')).getAllByRole('button')).toHaveLength(
      things.filter((thing) => thing.tags.includes('everyday')).length,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Food & Drink' }));
    await expect
      .poll(() => within(screen.getByRole('list')).getAllByRole('button').length)
      .toBe(things.filter((thing) => thing.tags.some((tag) => ['everyday', 'food-drink'].includes(tag))).length);
    expect(router.state.location.search).toMatch(/tags=everyday%2Cfood-drink/);
    await userEvent.click(screen.getByRole('button', { name: 'All' }));
    await expect.poll(() => within(screen.getByRole('list')).getAllByRole('button').length).toBe(things.length);
    expect(router.state.location.search).toBe('');
  });

  it('keeps collection IDs unique, categories canonical, and links valid', () => {
    expect(things.length).toBeGreaterThan(0);
    expect(new Set(things.map((thing) => thing.id)).size).toBe(things.length);
    for (const thing of things) {
      expect(thing.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(thing.name.trim()).not.toBe('');
      expect(thing.image).toBeTruthy();
      expect(thing.tags.length).toBeGreaterThan(0);
      expect(thing.tags.every((tag) => categorySlugs.includes(tag))).toBe(true);
      if (thing.link) expect(new URL(thing.link).protocol).toBe('https:');
    }
  });

  it('accepts only the seven canonical categories and ignores unknown filter values', async () => {
    expect([...categorySlugs].sort()).toEqual([
      'books',
      'entertainment',
      'everyday',
      'food-drink',
      'music',
      'places',
      'tech',
    ]);
    expect(things.find((thing) => thing.id === 'obsidian')?.tags).toEqual(['tech']);
    const router = renderThings('/good-things?tags=unknown,tech,tech');
    expect(screen.getByRole('button', { name: 'Everyday', pressed: false })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Tech', pressed: true })).toBeTruthy();
    expect(within(screen.getByRole('list', { name: 'Good Things mosaic' })).getAllByRole('button')).toHaveLength(
      things.filter((thing) => thing.tags.includes('tech')).length,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Food & Drink' }));
    await expect.poll(() => router.state.location.search).toBe('?tags=tech%2Cfood-drink');
    await router.navigate('/good-things?tags=unknown');
    await screen.findByRole('button', { name: 'All', pressed: true });
    expect(within(screen.getByRole('list', { name: 'Good Things mosaic' })).getAllByRole('button')).toHaveLength(
      things.length,
    );
  });

  it('opens picture details and restores focus on keyboard dismissal', async () => {
    await page.viewport(390, 844);
    renderThings();
    const tile = screen.getByRole('button', { name: 'Shigeru Kawai SK-3 Grand Piano' });
    tile.focus();
    await userEvent.keyboard('{Enter}');
    const dialog = await screen.findByRole('dialog', { name: 'Shigeru Kawai SK-3 Grand Piano' });
    expect(within(dialog).getByRole('img', { name: 'Shigeru Kawai SK-3 Grand Piano' })).toBeTruthy();
    expect(within(dialog).getByText('Music')).toBeTruthy();
    expect(within(dialog).getByText('Sounds (and looks) absolutely beautiful.')).toBeTruthy();
    expect(
      within(dialog)
        .getByRole('link', { name: 'Learn more about Shigeru Kawai SK-3 Grand Piano' })
        .getAttribute('href'),
    ).toBe('https://kawaius.com/shigeru/models/sk-3');
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => screen.queryByRole('dialog')).toBeNull();
    await expect.poll(() => document.activeElement).toBe(tile);
  });

  it('describes meaningful imagery without changing the mosaic button name', async () => {
    renderThings('/good-things?tags=places');
    await userEvent.click(screen.getByRole('button', { name: 'Crescent Lake, Wolfeboro, NH' }));
    const dialog = await screen.findByRole('dialog', { name: 'Crescent Lake, Wolfeboro, NH' });
    expect(
      within(dialog).getByRole('img', { name: 'Aerial imagery of Crescent Lake in Wolfeboro, New Hampshire' }),
    ).toBeTruthy();
  });

  it('preserves search and tags through both views and can reset empty results', async () => {
    const router = renderThings('/good-things?tags=everyday&view=list&q=snoopy');
    expect(screen.getByRole('button', { name: 'List', pressed: true })).toBeTruthy();
    expect(within(screen.getByRole('list', { name: 'Good Things list' })).getAllByRole('listitem')).toHaveLength(
      things.filter((thing) => thing.tags.includes('everyday') && thing.name.toLowerCase().includes('snoopy')).length,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Mosaic' }));
    expect(router.state.location.search).toContain('q=snoopy');
    expect(within(screen.getByRole('list', { name: 'Good Things mosaic' })).getAllByRole('button')).toHaveLength(
      things.filter((thing) => thing.tags.includes('everyday') && thing.name.toLowerCase().includes('snoopy')).length,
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
  it('updates search immediately and synchronizes direct URLs and history navigation', async () => {
    const router = renderThings('/good-things?tags=music&view=list&q=bj');
    const search = screen.getByRole('searchbox', { name: 'Search good things' }) as HTMLInputElement;
    expect(search.value).toBe('bj');
    await userEvent.fill(search, 'bjork');
    expect(search.value).toBe('bjork');
    await screen.findByRole('button', { name: 'Björk' });
    await userEvent.fill(search, '');
    expect(search.value).toBe('');
    await expect.poll(() => router.state.location.search).toBe('?tags=music&view=list');
    await router.navigate('/good-things?tags=books&view=list&q=1984');
    await expect.poll(() => search.value).toBe('1984');
    await screen.findByRole('button', { name: '1984' });
    await router.navigate(-1);
    await expect.poll(() => search.value).toBe('');
    expect(screen.getByRole('button', { name: 'Music', pressed: true })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'List', pressed: true })).toBeTruthy();
    await router.navigate(1);
    await expect.poll(() => search.value).toBe('1984');
    expect(screen.getByRole('button', { name: 'Books', pressed: true })).toBeTruthy();
  });
  it('moves spatially by arrow keys with one roving Tab stop and restores the activated picture', async () => {
    await page.viewport(390, 844);
    renderThings();
    const mosaic = screen.getByRole('list', { name: 'Good Things mosaic' });
    const tiles = within(mosaic).getAllByRole('button');
    expect(mosaic.tabIndex).toBe(0);
    expect(tiles.filter((tile) => tile.tabIndex === 0)).toHaveLength(0);
    const bounds = mosaic.getBoundingClientRect();
    const center = tiles.find((tile) => {
      const rect = tile.getBoundingClientRect();
      return (
        rect.left > bounds.left + 24 &&
        rect.right < bounds.right - 24 &&
        rect.top > bounds.top + 24 &&
        rect.bottom < bounds.bottom - 24
      );
    })!;
    expect(center).toBeTruthy();
    center.focus();
    await expect.poll(() => center.getAttribute('data-mosaic-active')).toBe('true');
    expect(mosaic.tabIndex).toBe(-1);
    const before = center.getBoundingClientRect();
    await userEvent.keyboard('{ArrowRight}');
    const active = document.activeElement as HTMLButtonElement;
    expect(active).not.toBe(center);
    expect(active.getBoundingClientRect().left).toBeGreaterThanOrEqual(before.right - 1);
    expect(tiles.filter((tile) => tile.getAttribute('data-mosaic-active') === 'true')).toHaveLength(1);
    await userEvent.keyboard('{End}');
    expect(document.activeElement).toBe(tiles.at(-1));
    await userEvent.keyboard('{Home}');
    expect(document.activeElement).toBe(tiles[0]);
    const label = tiles[0].getAttribute('aria-label')!;
    await userEvent.keyboard('{Enter}');
    await screen.findByRole('dialog', { name: label });
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => document.activeElement).toBe(tiles[0]);
    await userEvent.keyboard('{Tab}');
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'After mosaic' }));
  });
  it('keeps the roving picture by stable ID when filters retain it and resets to the first visible item otherwise', async () => {
    renderThings();
    const mosaic = screen.getByRole('list', { name: 'Good Things mosaic' });
    const retained = within(mosaic).getByRole('button', { name: 'Breitling Superocean' });
    retained.focus();
    await expect.poll(() => retained.getAttribute('data-mosaic-active')).toBe('true');
    await userEvent.click(screen.getByRole('button', { name: /^Everyday$/ }));
    await expect
      .poll(() => within(mosaic).getAllByRole('button').length)
      .toBe(things.filter((thing) => thing.tags.includes('everyday')).length);
    expect(retained.getAttribute('data-mosaic-active')).toBe('true');
    await userEvent.click(screen.getByRole('button', { name: /^All$/ }));
    await expect.poll(() => within(mosaic).getAllByRole('button').length).toBe(things.length);
    expect(retained.getAttribute('data-mosaic-active')).toBe('true');
    await userEvent.click(screen.getByRole('button', { name: /^Books$/ }));
    await expect
      .poll(() => within(mosaic).getAllByRole('button').length)
      .toBe(things.filter((thing) => thing.tags.includes('books')).length);
    const firstVisible = within(mosaic).getAllByRole('button')[0];
    expect(firstVisible.getAttribute('data-mosaic-active')).toBe('true');
    expect(
      within(mosaic)
        .getAllByRole('button')
        .filter((button) => button.getAttribute('data-mosaic-active') === 'true'),
    ).toHaveLength(1);
  });
  it('enters the view selector and composition by sequential Tab and reverses without trapping focus', async () => {
    renderThings();
    await userEvent.click(screen.getByRole('searchbox', { name: 'Search good things' }));
    await userEvent.keyboard('{Tab}');
    await expect.poll(() => document.activeElement).toBe(screen.getByRole('button', { name: /^Mosaic$/ }));
    await userEvent.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(screen.getByRole('button', { name: /^List$/ }));
    await userEvent.keyboard(' ');
    await screen.findByRole('list', { name: 'Good Things list' });
    await userEvent.keyboard('{ArrowLeft}');
    expect(document.activeElement).toBe(screen.getByRole('button', { name: /^Mosaic$/ }));
    await userEvent.keyboard('{Enter}');
    const mosaic = await screen.findByRole('list', { name: 'Good Things mosaic' });
    await userEvent.keyboard('{Tab}');
    await expect.poll(() => mosaic.contains(document.activeElement)).toBe(true);
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
    await expect.poll(() => document.activeElement).toBe(screen.getByRole('button', { name: /^Mosaic$/ }));
  });
});
