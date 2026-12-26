import { act, renderHook } from '@testing-library/react';
import { Provider } from 'jotai';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_PALETTE, PALETTE_KEY, paletteIds, palettes, usePalette } from './palette';

const wrapper = ({ children }: { children: React.ReactNode }) => <Provider>{children}</Provider>;

function luminance(hex: string) {
  const channels = hex.slice(1).match(/.{2}/g) ?? [];
  const [r, g, b] = channels.map((channel) => {
    const value = parseInt(channel, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

beforeEach(() => {
  localStorage.removeItem(PALETTE_KEY);
});

afterEach(() => {
  document.documentElement.removeAttribute('data-palette');
});

describe('site palettes', () => {
  it('defaults to Midnight and persists a palette independently from color mode', () => {
    const { result } = renderHook(() => usePalette(), { wrapper });
    expect(result.current.palette).toBe(DEFAULT_PALETTE);

    act(() => result.current.setPalette('moss'));
    expect(result.current.palette).toBe('moss');
    expect(document.documentElement.dataset.palette).toBe('moss');
    expect(localStorage.getItem(PALETTE_KEY)).toBe(JSON.stringify('moss'));
  });

  it('restores a stored palette', () => {
    localStorage.setItem(PALETTE_KEY, JSON.stringify('fig'));
    const { result } = renderHook(() => usePalette(), { wrapper });
    expect(result.current.palette).toBe('fig');
  });

  it('maintains AA normal-text contrast in all six palette and color mode combinations', () => {
    for (const palette of paletteIds) {
      for (const mode of ['light', 'dark'] as const) {
        const { ink, muted, link, background, surface, accent, accentInk } = palettes[palette][mode];
        expect(contrast(ink, background)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(ink, surface)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(muted, background)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(link, background)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(accentInk, accent)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});
