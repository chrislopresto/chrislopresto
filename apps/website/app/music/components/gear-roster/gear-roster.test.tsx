import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { gear } from '../../content';
import { GearRoster } from './gear-roster';

afterEach(cleanup);

describe('GearRoster', () => {
  it('keeps all current and past instruments linked with local product thumbnails', async () => {
    const { container } = render(<GearRoster groups={gear} />);
    const roster = container.querySelector('.music-gear-roster')!;
    expect(roster.querySelectorAll('.music-gear-group')).toHaveLength(5);
    expect(roster.querySelectorAll('.music-gear-art[aria-hidden="true"]')).toHaveLength(5);
    const items = gear.flatMap((group) => group.items);
    expect(items).toHaveLength(12);
    for (const item of items) {
      const link = screen.getByRole('link', { name: item.name, exact: true });
      expect(link.getAttribute('href')).toBe(item.url);
      const image = link.querySelector('img')!;
      expect(image.getAttribute('src')).toBe(item.image);
      expect(image.getAttribute('alt')).toBe('');
    }
    const images = Array.from(roster.querySelectorAll('img'));
    // Load actual local assets in the browser without testing frame timings.
    for (const image of images) image.loading = 'eager';
    await Promise.all(images.map((image) => image.decode()));
    expect(
      images.every((image) => image.naturalWidth > 0 && Math.max(image.naturalWidth, image.naturalHeight) <= 420),
    ).toBe(true);
    expect(roster.querySelector('[data-gear-art="past-keyboards"] .music-gear-items')?.children).toHaveLength(6);
    expect(screen.getByText('(no keytars, sadly)')).toBeTruthy();
  });
});
