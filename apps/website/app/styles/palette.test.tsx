import { act, renderHook } from '@testing-library/react';
import { Provider } from 'jotai';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  DEFAULT_PALETTE,
  PALETTE_KEY,
  paletteDeclaration,
  paletteIds,
  palettes,
  parsePalette,
  usePalette,
} from './palette';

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
  it('allows only exact registered palette IDs for URLs and pickers', () => {
    for (const id of paletteIds) expect(parsePalette(id)).toBe(id);
    for (const invalid of [null, undefined, '', 'INVALID', '../sage', 'javascript:alert(1)']) {
      expect(parsePalette(invalid)).toBeUndefined();
    }
  });

  it('defaults to Turquoise + Mint and persists a palette independently from color mode', () => {
    const { result } = renderHook(() => usePalette(), { wrapper });
    expect(result.current.palette).toBe(DEFAULT_PALETTE);

    act(() => result.current.setPalette('sage'));
    expect(result.current.palette).toBe('sage');
    expect(document.documentElement.dataset.palette).toBe('sage');
    expect(localStorage.getItem(PALETTE_KEY)).toBe(JSON.stringify('sage'));
  });

  it('restores a stored palette', () => {
    localStorage.setItem(PALETTE_KEY, JSON.stringify('turquoise'));
    const { result } = renderHook(() => usePalette(), { wrapper });
    expect(result.current.palette).toBe('turquoise');
  });

  it('gives the wordmark a distinct, contrast-safe disc color in every palette and mode', () => {
    for (const mode of ['light', 'dark'] as const) {
      expect(new Set(paletteIds.map((palette) => palettes[palette][mode].wordmarkDisc)).size).toBe(paletteIds.length);

      for (const palette of paletteIds) {
        const { wordmarkDisc, background, surface } = palettes[palette][mode];
        expect(contrast(wordmarkDisc, background)).toBeGreaterThanOrEqual(3);
        expect(contrast(wordmarkDisc, surface)).toBeGreaterThanOrEqual(3);
        expect(paletteDeclaration(palette, mode)).toContain(`--site-wordmark-disc: ${wordmarkDisc};`);
      }
    }
  });

  it('keeps control borders distinguishable in every palette and color mode', () => {
    for (const palette of paletteIds) {
      for (const mode of ['light', 'dark'] as const) {
        const { controlBorder, background, surface } = palettes[palette][mode];
        expect(contrast(controlBorder, background)).toBeGreaterThanOrEqual(3);
        expect(contrast(controlBorder, surface)).toBeGreaterThanOrEqual(3);
        expect(paletteDeclaration(palette, mode)).toContain(`--site-control-border: ${controlBorder};`);
      }
    }
  });

  it('maintains AA normal-text contrast in all eight palette and color mode combinations', () => {
    for (const palette of paletteIds) {
      for (const mode of ['light', 'dark'] as const) {
        const { ink, muted, link, background, surface, accent, accentInk, highlight, highlightInk } =
          palettes[palette][mode];
        expect(contrast(ink, background)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(ink, surface)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(muted, background)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(link, background)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(muted, surface)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(link, surface)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(accentInk, accent)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(highlightInk, highlight)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});
