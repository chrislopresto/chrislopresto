import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { gear } from '../../content';
import { GearRoster } from './gear-roster';

afterEach(cleanup);

describe('GearRoster', () => {
  it('keeps all current and past instruments linked with local product thumbnails', async () => {
    const { container } = render(<GearRoster groups={gear} />);
    const roster = container.querySelector('.music-gear-roster')!;
    expect(roster.querySelectorAll('.music-gear-group')).toHaveLength(gear.length);
    expect(roster.querySelectorAll('.music-gear-art[aria-hidden="true"]')).toHaveLength(gear.length);
    const items = gear.flatMap((group) => group.items);
    expect(items.length).toBeGreaterThan(0);
    expect(roster.querySelectorAll('.music-gear-instrument')).toHaveLength(items.length);
    for (const item of items) {
      const link = screen.getByRole('link', { name: item.name });
      expect(link.getAttribute('href')).toBe(item.url);
      const image = link.querySelector('img')!;
      expect(image.getAttribute('src')).toBe(item.image);
      expect(image.getAttribute('alt')).toBe('');
      expect(image.parentElement?.style.getPropertyValue('--gear-silhouette')).toContain(item.image);
    }
    const images = Array.from(roster.querySelectorAll('img'));
    // Load actual local assets in the browser without testing frame timings.
    for (const image of images) image.loading = 'eager';
    await Promise.all(images.map((image) => image.decode()));
    expect(
      images.every((image) => image.naturalWidth > 0 && Math.max(image.naturalWidth, image.naturalHeight) <= 420),
    ).toBe(true);
    for (const image of images) {
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext('2d')!;
      context.drawImage(image, 0, 0);
      const alpha = context.getImageData(0, 0, canvas.width, canvas.height).data;
      let transparent = 0;
      for (let pixel = 3; pixel < alpha.length; pixel += 4) {
        if (alpha[pixel] === 0) transparent++;
      }
      // Actual transparent, model-shaped images, not a white rectangle.
      expect(transparent / (canvas.width * canvas.height)).toBeGreaterThan(0.03);
    }
    const pastKeyboards = gear.find((group) => group.art === 'past-keyboards');
    expect(pastKeyboards).toBeTruthy();
    expect(roster.querySelector('[data-gear-art="past-keyboards"] .music-gear-items')?.children).toHaveLength(
      pastKeyboards!.items.length,
    );
    expect(screen.getByText('(no keytars, sadly)')).toBeTruthy();
  });
});
